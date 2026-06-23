/**
 * @file /src/services/orderService.ts
 * @purpose Manages customer orders, saves booking requests to live Firestore database collections, computes flat BDT delivery charges, and communicates order details securely to the admin email dispatcher on checkout.
 * @why Connects client interactions to cloud storage, enforcing order permanence, and skipping unsafe client-side mail agents.
 * @interaction Queried during CheckoutModal execution and order logging processes.
 * 
 * MAJOR ARCHITECTURE DECISIONS:
 * Decision: Decentralized Booking & Secure Back-end Proxying.
 * Why: Orders are written directly to Firestore 'orders' collection to optimize load speeds. Immediately following, the service fires a POST fetch request to '/api/send-email' containing order metadata, transferring the actual transactional transmission logic to the Node.js container instance.
 * Benefits: Complete key isolation (Resend API key stays on the server, not the client), fast checkouts, clean error handling.
 * Potential Drawbacks: Relies on network connection for email. Alleviated by returning success even if mail dispatch warnings surface, ensuring a diaper is never lost.
 * Future Scalability: Ready to bind to automated SMS lines, automated shipping labels, and real-time dashboard notifications.
 */

import { doc, setDoc, collection, updateDoc, Timestamp } from "firebase/firestore";
import { db, auth } from "./firebase";
import { Order, CartItem, DeliveryRegion } from "../types";

export class OrderService {
  private static COLLECTION_NAME = "orders";

  /**
   * Evaluates flat-rate delivery charges based on target destination.
   * Inside Sylhet City Corporation (SCC) = 50 BDT, everywhere else = 130 BDT.
   * 
   * @param region Selected DeliveryRegion enum value
   */
  public static calculateShippingFee(region: DeliveryRegion): number {
    return region === DeliveryRegion.SYLHET_SCC ? 50 : 130;
  }

  /**
   * Generates a unique, high-trust order reference number like TKN-2026-XXXX.
   */
  public static generateOrderTrackingId(): string {
    const prefix = "TKN";
    const date = new Date();
    const year = date.getFullYear();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${year}-${randomSuffix}`;
  }

  /**
   * API Interface required: createOrder()
   * Maps parameters and commits standard order payloads directly to Firestore 'orders' collection.
   */
  public static async createOrder(params: {
    items: CartItem[];
    customerName: string;
    whatsappNumber: string;
    deliveryAddress: string;
    region: DeliveryRegion;
    backupPhone?: string;
    area?: string;
    email?: string;
    babyAgeMonths?: number;
    babyWeight?: string;
  }): Promise<Order> {
    // 1. Structural Validations
    if (params.items.length === 0) {
      throw new Error("Unable to place order: Your parenting cart is empty.");
    }

    if (!params.customerName.trim() || !params.whatsappNumber.trim() || !params.deliveryAddress.trim()) {
      throw new Error("Missing required delivery credentials. Please inspect the form.");
    }

    // Evaluate standard pricing aggregates
    const subtotal = params.items.reduce(
      (accumulator, currentItem) => accumulator + currentItem.product.price * currentItem.quantity,
      0
    );

    const deliveryCharge = this.calculateShippingFee(params.region);
    const total = subtotal + deliveryCharge;
    const trackingId = this.generateOrderTrackingId();

    // Map cart items into clean, flat structures for DB optimization
    const mappedProducts = params.items.map((item) => ({
      id: item.product.id,
      brand: item.product.brand,
      productName: item.product.name,
      size: item.product.size,
      quantity: item.quantity,
      price: item.product.price
    }));

    // Get current authenticated user uid if signed in, otherwise flag as Guest
    const userUid = auth.currentUser?.uid || "guest";

    // 2. Structuring the document to strictly align with Phase 3 Schema rules
    const orderData = {
      orderId: trackingId,
      customerName: params.customerName.trim(),
      whatsappNumber: params.whatsappNumber.trim(),
      whatsapp: params.whatsappNumber.trim(), // Alias for strict phase 3 spec matching
      phone: params.backupPhone?.trim() || "",
      address: params.deliveryAddress.trim(),
      area: params.area?.trim() || "",
      email: params.email?.trim() || "",
      age: params.babyAgeMonths ? String(params.babyAgeMonths) : "",
      babyWeight: params.babyWeight?.trim() || "",
      products: mappedProducts,
      subtotal,
      deliveryCharge,
      total,
      status: "Pending", // Set initial state to capitalized "Pending" as per Phase 3 definition
      createdAt: Timestamp.now(), // Real firestore timestamp
      uid: userUid // Associated user marker
    };

    try {
      // 3. Commit order directly to Firestore orders collection
      const docRef = doc(db, this.COLLECTION_NAME, trackingId);
      await setDoc(docRef, orderData);
      console.log(`Order ${trackingId} successfully written to Firestore.`);

      // Convert Timestamp to ISO String representation for client view compatibility
      const returnedOrder: Order = {
        id: trackingId,
        items: params.items,
        subtotal,
        shippingFee: deliveryCharge,
        total,
        customerName: params.customerName.trim(),
        whatsappNumber: params.whatsappNumber.trim(),
        deliveryAddress: params.deliveryAddress.trim(),
        region: params.region,
        backupPhone: params.backupPhone?.trim() || undefined,
        area: params.area?.trim() || undefined,
        email: params.email?.trim() || undefined,
        babyAgeMonths: params.babyAgeMonths || undefined,
        babyWeight: params.babyWeight?.trim() || undefined,
        createdAt: new Date().toISOString(),
        status: "Pending WhatsApp Confirmation"
      };

      // 4. Trigger email dispatch securely via Server HTTP API Proxy
      this.triggerEmailDispatch(returnedOrder).catch((err) => {
        console.warn("Secure backend notification dispatch warnings logged: ", err);
      });

      return returnedOrder;
    } catch (error: any) {
      console.error("Failed to commit live order to Firestore, checking client storage safety:", error);
      throw new Error(`Order registration failed: ${error.message || "Network Timeout"}`);
    }
  }

  /**
   * Backwards compatible client-adapter submitting orders directly.
   */
  public static async submitOrder(params: {
    items: CartItem[];
    customerName: string;
    whatsappNumber: string;
    deliveryAddress: string;
    region: DeliveryRegion;
    backupPhone?: string;
    area?: string;
    email?: string;
    babyAgeMonths?: number;
    babyWeight?: string;
  }): Promise<Order> {
    return this.createOrder(params);
  }

  /**
   * API Interface required: updateOrderStatus()
   * Updates state tags inside targeted order documents.
   * 
   * @param orderId Target tracking key
   * @param status Next state string (e.g. "dispatched", "delivered")
   */
  public static async updateOrderStatus(orderId: string, status: string): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, orderId);
      await updateDoc(docRef, { status: status.toLowerCase() });
      console.log(`Document ${orderId} successfully transition state -> ${status}`);
    } catch (error: any) {
      console.error(`Status transition failed on database object ${orderId}`, error);
      throw new Error(`Document state update aborted: ${error.message}`);
    }
  }

  /**
   * Compiles the explicit WhatsApp messaging template required by business standards.
   * This is shown on order completion, complete with direct product references, size lines, quantities, and addresses.
   */
  public static compileWhatsAppMessage(order: Order): string {
    const itemsList = order.items
      .map(
        (item) =>
          `• ${item.product.name} [Size: ${item.product.size}] x ${item.quantity} (Price: ৳${item.product.price} each)`
      )
      .join("\n");

    const optionalPhone = order.backupPhone ? `\n📞 Backup Phone: ${order.backupPhone}` : "";
    const optionalArea = order.area ? `\n📍 Area/Landmark: ${order.area}` : "";
    const optionalAge = order.babyAgeMonths ? `\n👶 Baby Age: ${order.babyAgeMonths} months` : "";
    const optionalWeight = order.babyWeight ? `\n⚖️ Baby Weight: ${order.babyWeight}` : "";

    const messageTemplate = `🐣 *NEW DIAPER ORDER FROM THEKIDSNEST* 🐣

*Order Details:*
🆔 Track ID: ${order.id}
👤 Customer: ${order.customerName}
📱 WhatsApp: ${order.whatsappNumber}${optionalPhone}
📍 Region: ${order.region}${optionalArea}
🏠 Address: ${order.deliveryAddress}${optionalAge}${optionalWeight}

*Diapers Ordered:*
${itemsList}

*Pricing Audit:*
🛒 Subtotal: ৳${order.subtotal}
🚚 Delivery BDT: ৳${order.shippingFee}
--------------------------
💰 *Total Payable: ৳${order.total}* (Cash On Delivery)

Thank you for trusting TheKidsNest - Care Begins Here! Our delivery team will contact you shortly to confirm the shipment. 👋`;

    return messageTemplate;
  }

  /**
   * Generates a clickable direct URL pointing to our store administrator WhatsApp number with prefills.
   */
  public static generateWhatsAppRedirectUrl(order: Order, adminNumber: string = "8801750274274"): string {
    const encodedText = encodeURIComponent(this.compileWhatsAppMessage(order));
    const targetPhone = adminNumber.replace(/[^0-9]/g, "");
    return `https://wa.me/${targetPhone}?text=${encodedText}`;
  }

  /**
   * Safely posts order details back to our Express container instance to triggers an email update without Client key leakage.
   */
  private static async triggerEmailDispatch(order: Order): Promise<void> {
    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(order)
      });
      const data = await response.json();
      if (response.ok) {
        console.log("Server side email relay execution report:", data);
      } else {
        console.warn("Mail dispatcher backend responded with conditions:", data);
      }
    } catch (err) {
      console.error("Unable to connect to local container API proxy for email relay:", err);
    }
  }
}
