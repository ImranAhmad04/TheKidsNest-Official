/**
 * @file /src/types/index.ts
 * @purpose Defines strict TypeScript contracts, models, and enumerations for the e-commerce engine.
 * @why Centrality of models guarantees seamless validation patterns during our future transition to Google Sheets API and Firebase Firestore.
 * @interaction Standard models are consumed by hooks (`useCart`), services (`productService`, `orderService`), and all UI components.
 * 
 * DESIGN DECISION:
 * Decoupled data contracts enable painless third-party integrations (e.g. Sheets & Auth SDKs) in upcoming phases.
 * Why: Unified types keep downstream widgets insulated against database structure updates.
 * Benefits: Extreme type safety, structured documentation, and swift validation routines.
 * Potential Drawbacks: Minor structural conversions required if the Sheets API defines raw arrays rather than JSON maps.
 * Future Scalability Impact: Ready to integrate directly into Firestore document transformers.
 */

/**
 * Standard diaper sizes mapped to user-friendly baby weight metrics.
 */
export enum DiaperSize {
  NB = "NB",
  S = "S",
  M = "M",
  L = "L",
  XL = "XL",
  XXL = "XXL",
  XXXL = "XXXL"
}

/**
 * Brand representation matching exactly the 13 supported manufacturers.
 */
export interface Brand {
  /** Uniquely mapped name key (e.g., "Chu Chu", "Huggies") */
  name: string;
  /** Relative URL path or placeholder SVG token pointing to the brand's logo image */
  logoUrl: string;
  /** Core brand tagline for marketing alignments */
  tagline: string;
  /** Product depth counts */
  productCount: number;
}

/**
 * Fully loaded diaper product entity as per Phase 2 specific requirements.
 */
export interface Product {
  /** Unique ID used to trace items in active carts and databases */
  id: string;
  /** Diaper brand matching one of our 13 registered manufacturers */
  brand: string;
  /** Full, title-case catalog product name */
  name: string;
  /** Simple size class */
  size: DiaperSize | string;
  /** Explicit baby weight range (e.g., "5 - 10 kg") */
  weightRange: string;
  /** Total piece count inside package (e.g., 54, 48) */
  packQty: number;
  /** Item cost mapped in Bangladesh Taka (BDT) */
  price: number;
  /** Image asset directory link inside the public directory */
  image: string;
  /** Compatibility alias to ensure seamless transition with Phase 1 components */
  imageUrl?: string;
  /** Status representing certified imports */
  verificationStatus: "Verified Original" | "Authorized Import" | "Direct Distributor Sourced" | string;
  /** Flag representing active product supply */
  inStock: boolean;
  /** High conversion visual badge label (e.g. "Best Seller") */
  badgeLabel?: string;
  /** Multi-star consumer rating (out of 5) */
  rating: number;
  /** Number of individual parent feedback reviews */
  reviewCount: number;
  /** Item descriptive bullet points and properties */
  description: string;
  /** Product Type System: e.g. Belt style diaper, pant style diaper */
  system?: string;
  /** Wholesale cost per model */
  wholesalePrice?: number;
}

/**
 * Represents a single product added to the parent's active shopping cart.
 */
export interface CartItem {
  /** Reference to original Product schema */
  product: Product;
  /** Active checkout count of this bundle package */
  quantity: number;
}

/**
 * Delivery destinations with associated Flat Rate shipping costs.
 */
export enum DeliveryRegion {
  SYLHET_SCC = "Inside Sylhet SCC",
  OUTSIDE_SYLHET = "Outside Sylhet"
}

/**
 * Complete Order checkout details capturing parenting, delivery, and WhatsApp contact profiles.
 */
export interface Order {
  /** Unique checkout tracking ID */
  id: string;
  /** Shopping basket details */
  items: CartItem[];
  /** Subtotal of all diaper packages inside the basket (BDT) */
  subtotal: number;
  /** Delivery charge (50 BDT inside SCC, 130 BDT outside) */
  shippingFee: number;
  /** Total cost of the transaction (BDT) */
  total: number;
  /** Customer Name (Required) */
  customerName: string;
  /** WhatsApp contact number for dispatcher approval (Required) */
  whatsappNumber: string;
  /** Direct physical delivery address (Required) */
  deliveryAddress: string;
  /** Region chosen (Inside Sylhet SCC / Outside Sylhet) */
  region: DeliveryRegion;
  /** Secondary backup phone number if any (Optional) */
  backupPhone?: string;
  /** Specific neighborhood area or landmark indicators (Optional) */
  area?: string;
  /** Parent Email for digital invoices (Optional) */
  email?: string;
  /** Age of baby in months for catalog optimization surveys (Optional) */
  babyAgeMonths?: number;
  /** Baby weight information (Optional) */
  babyWeight?: string;
  /** Time of cart submission for order tracking */
  createdAt: string;
  /** Current status of delivery coordination */
  status: "Pending WhatsApp Confirmation" | "Dispatched" | "Delivered" | string;
}

/**
 * Testimonial feedback from real-world moms & dads.
 */
export interface Review {
  id: string;
  parentName: string;
  location: string;
  rating: number;
  reviewText: string;
  avatarUrl: string;
  verifiedPurchase: boolean;
  purchasedBrand: string;
}

/**
 * General support query model.
 */
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}
