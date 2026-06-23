/**
 * @file /src/components/CheckoutModal.tsx
 * @purpose Renders the checkout details form, validates fields, logs order details, and displays the high-conversion success feedback screen.
 * @why Collects delivery details cleanly, respects Cash-on-Delivery guidelines, and enables swift mobile WhatsApp coordination.
 * @interaction Activated by the checkout button in `CartDrawer` and uses the global shopping cart state in `useCart()`.
 * 
 * ARCHITECTURE DECISIONS:
 * - Direct Verification Button: Generates and executes the exact WhatsApp API redirect string containing full order logs.
 * - Minimum Mandatory Fields: Only asks for Name, WhatsApp Number, and Address to maximize mobile checkout completions. Useful baby fields are fully optional.
 * - Real-time state synchronizations: Modifying the SCC selector in the form recalculates shipping fees and totals instantly.
 * 
 * DOCUMENTATION STANDARDS:
 * - Security Considerations: Eliminates client-side card handling. Direct WhatsApp chats keep user logistics safe and verified.
 * - UX Reasoning: Tab loops and autofocus attributes make mobile-keyboard entry smooth.
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, ArrowRight, MessageSquare, ShieldCheck, Heart, Sparkles, Copy, Printer } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { OrderService } from "../services/orderService";
import { DeliveryRegion, Order } from "../types";
import { auth } from "../services/firebase";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
  const { items, subtotal, shippingFee, total, region, setRegion, clearCart } = useCart();

  // Active form values state
  const [customerName, setCustomerName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [backupPhone, setBackupPhone] = useState("");
  const [email, setEmail] = useState("");
  const [babyWeight, setBabyWeight] = useState("");

  // Sync Google login metrics with inputs proactively to streamline checkouts
  useEffect(() => {
    if (isOpen && auth.currentUser) {
      if (!customerName) {
        setCustomerName(auth.currentUser.displayName || "");
      }
      if (!email) {
        setEmail(auth.currentUser.email || "");
      }
    }
  }, [isOpen]);

  // Control flow coordinates
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  if (!isOpen) return null;

  /**
   * Performs client validation checks, and fires `OrderService.submitOrder()` to store orders to localStorage.
   */
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    // Mandatories Validation
    if (!customerName.trim()) {
      setErrorText("Name is required so we know how to address you.");
      return;
    }
    if (!whatsappNumber.trim()) {
      setErrorText("A valid WhatsApp number is required for dispatch confirmations.");
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorText("Complete delivery address is required for our delivery agent.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Execute local e-commerce logging via OrderService
      const newOrder = await OrderService.submitOrder({
        items,
        customerName,
        whatsappNumber,
        deliveryAddress,
        region,
        backupPhone: backupPhone || undefined,
        email: email || undefined,
        babyWeight: babyWeight || undefined
      });

      // Track created order inside modal context, then empty out shopping cart
      setCreatedOrder(newOrder);
      clearCart();
    } catch (err: any) {
      setErrorText(err.message || "An unexpected error occurred. Please contact care.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Helper utility mimicking custom clipboard copies.
   */
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  /**
   * Triggers direct redirect API triggers to client's active WhatsApp browser session.
   */
  const handleWhatsAppRedirect = (order: Order) => {
    // Standard Sylhet admin contact phone. Custom placeholders can be swapped by store manager
    const adminPhone = "+8801750274274"; 
    const url = OrderService.generateWhatsAppRedirectUrl(order, adminPhone);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      <div id="checkout-modal-container" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
        {/* Darkened blur backdrop context */}
        <motion.div
          id="checkout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!createdOrder) onClose();
          }}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Window Container */}
        <motion.div
          id="checkout-box"
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ type: "spring", duration: 0.4 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full z-10 overflow-hidden border border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh]"
        >
          {/* Header Panel */}
          <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 sticky top-0 z-10">
            <div className="flex items-center space-x-2.5">
              <div className="h-9 w-9 bg-indigo-50 dark:bg-indigo-950/40 rounded-full flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 font-sans">
                  {createdOrder ? "Order Confirmed!" : "Secure Cash On Delivery"}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {createdOrder ? `Reference ID: ${createdOrder.id}` : "No pre-payment or cards needed"}
                </p>
              </div>
            </div>
            {!createdOrder && (
              <button
                id="checkout-close"
                onClick={onClose}
                className="p-1.5 rounded-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="overflow-y-auto p-6 flex-1">
            <AnimatePresence mode="wait">
              {!createdOrder ? (
                /* --- FORM STEP (UNCOMPLETED OUTCOMES) --- */
                <form id="checkout-main-form" onSubmit={handleCheckoutSubmit} className="space-y-6">
                  {errorText && (
                    <div id="checkout-error" className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-600 dark:text-red-400 font-medium">
                      ❌ {errorText}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Column 1: Mandatories Billing parameters */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1.5 flex items-center space-x-1.5">
                        <span>1. Delivery Information</span>
                      </h3>

                      {/* Display name input */}
                      <div className="space-y-1">
                        <label htmlFor="customerName" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Your Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="customerName"
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Syeda Rahman"
                          className="w-full px-3.5 py-2 text-sm border border-slate-250 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                        />
                      </div>

                      {/* WhatsApp contact */}
                      <div className="space-y-1">
                        <label htmlFor="whatsappNumber" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          WhatsApp Number <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                            +880
                          </span>
                          <input
                            id="whatsappNumber"
                            type="tel"
                            required
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                            placeholder="17XXXXXXXX"
                            className="w-full pl-14 pr-3.5 py-2 text-sm border border-slate-250 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                          />
                        </div>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          We will send your diaper shipment receipt via this WhatsApp number shortly.
                        </p>
                      </div>

                      {/* Explicit address description */}
                      <div className="space-y-1">
                        <label htmlFor="deliveryAddress" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Home Delivery Address <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          id="deliveryAddress"
                          required
                          rows={3}
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="House No, Road Name, Area/Sector, landmark details..."
                          className="w-full px-3.5 py-2 text-sm border border-slate-250 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition resize-none"
                        />
                      </div>
                    </div>

                    {/* Column 2: Optional surveys and parameters */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800 pb-1.5">
                        2. Extra Details (Optional)
                      </h3>

                      {/* Backup Phone Number */}
                      <div className="space-y-1">
                        <label htmlFor="backupPhone" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Backup Phone Number
                        </label>
                        <input
                          id="backupPhone"
                          type="tel"
                          value={backupPhone}
                          onChange={(e) => setBackupPhone(e.target.value)}
                          placeholder="e.g. 018XXXXXXXX"
                          className="w-full px-3.5 py-2 text-sm border border-slate-250 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                        />
                      </div>

                      {/* Email for Invoicing */}
                      <div className="space-y-1">
                        <label htmlFor="email" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Parent Email Address
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="e.g. mom@example.com"
                          className="w-full px-3.5 py-2 text-sm border border-slate-250 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                        />
                      </div>

                      {/* Baby Weight survey details */}
                      <div className="space-y-1">
                        <label htmlFor="babyWeight" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Baby's Weight
                        </label>
                        <input
                          id="babyWeight"
                          type="text"
                          value={babyWeight}
                          onChange={(e) => setBabyWeight(e.target.value)}
                          placeholder="e.g. 8 kg or 10-12 kg"
                          className="w-full px-3.5 py-2 text-sm border border-slate-250 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                        />
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          Helps us verify if your size selection perfectly fits your baby.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Accounting and Shipping recap */}
                  <div className="p-4 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-indigo-750 dark:text-indigo-300">
                        Shipping Target Region (Flat Rate)
                      </span>
                      <div className="flex items-center space-x-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-indigo-100/50 dark:border-slate-700 shadow-2xs">
                        <select
                          id="checkout-region-select"
                          value={region}
                          onChange={(e) => setRegion(e.target.value as DeliveryRegion)}
                          className="bg-transparent border-0 outline-hidden font-bold text-xs text-indigo-800 dark:text-indigo-300 cursor-pointer p-0"
                        >
                          <option value={DeliveryRegion.SYLHET_SCC}>{DeliveryRegion.SYLHET_SCC}</option>
                          <option value={DeliveryRegion.OUTSIDE_SYLHET}>{DeliveryRegion.OUTSIDE_SYLHET}</option>
                        </select>
                      </div>
                    </div>

                    <div className="h-px bg-indigo-100/40 dark:bg-indigo-950/40" />

                    <div className="space-y-1 font-sans">
                      <div className="flex justify-between text-xs text-slate-605">
                        <span className="text-slate-600 dark:text-slate-400">Items ({items.length}) Subtotal:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">৳{subtotal} BDT</span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-605">
                        <span className="text-slate-600 dark:text-slate-400">Shipping charge:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">৳{shippingFee} BDT</span>
                      </div>
                      <div className="flex justify-between text-sm pt-2">
                        <span className="font-bold text-slate-950 dark:text-white">Amount Due at Doorstep:</span>
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400 font-mono text-base">৳{total} BDT</span>
                      </div>
                    </div>
                  </div>

                  {/* Submission triggers */}
                  <div className="flex items-center justify-end space-x-3 pt-2">
                    <button
                      id="checkout-cancel-btn"
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-xs text-slate-500 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 dark:text-slate-300 transition"
                    >
                      Cancel
                    </button>
                    <button
                      id="checkout-submit-btn"
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs shadow-md shadow-indigo-600/10 transition"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Ordering Now...</span>
                        </>
                      ) : (
                        <>
                          <span>Order Now</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* --- SUCCESS STEP (COMPLETED OUTCOMES) --- */
                <motion.div
                  id="checkout-success"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 text-center py-6"
                >
                  {/* Glowing Animated Success Check rings */}
                  <div className="mx-auto h-20 w-20 bg-emerald-50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center relative">
                    <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full animate-ping opacity-75" />
                    <div className="h-14 w-14 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                      <Check className="h-8 w-8 stroke-[3]" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center justify-center space-x-1.5">
                      <span>Diaper Order Placed Successfully!</span>
                      <Sparkles className="h-5 w-5 text-indigo-500" />
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
                      Assalamu Alaikum, <strong>{createdOrder.customerName}</strong>! Your packaging request has been logged successfully at our Sylhet office.
                    </p>
                  </div>

                  {/* Immediate WhatsApp Coordination notification alert block */}
                  <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-2xl max-w-lg mx-auto text-left space-y-2.5">
                    <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-400">
                      <MessageSquare className="h-4 w-4 flex-shrink-0" />
                      <span className="text-xs font-bold uppercase tracking-wider">Next Step: Check Order Status on WhatsApp</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                      Our dispatch administrators coordinate all orders locally. To expedite rapid shipping, please click the <strong>"Check Order Status On WhatsApp"</strong> button. This forwards your diaper catalog specs directly to our hotline, skipping all queues!
                    </p>
                  </div>

                  {/* The Copyable Message Preview Textbox */}
                  <div className="max-w-lg mx-auto text-left border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950/30">
                    <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-100 dark:bg-slate-900">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-mono">
                        Copyable Booking payload
                      </span>
                      <button
                        onClick={() => handleCopyText(OrderService.compileWhatsAppMessage(createdOrder))}
                        className="flex items-center space-x-1 p-1 px-2 text-[10px] font-bold rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-650 hover:bg-slate-100 text-slate-600 dark:text-slate-400 hover:text-slate-800 transition"
                      >
                        <Copy className="h-2.5 w-2.5" />
                        <span>{copiedText ? "Copied!" : "Copy Text"}</span>
                      </button>
                    </div>
                    <pre className="p-4 text-[11px] text-slate-700 dark:text-slate-300 overflow-x-auto font-mono max-h-40 whitespace-pre-wrap leading-relaxed">
                      {OrderService.compileWhatsAppMessage(createdOrder)}
                    </pre>
                  </div>

                  {/* Dynamic CTAs */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto pt-2">
                    <button
                      onClick={() => handleWhatsAppRedirect(createdOrder)}
                      className="w-full sm:w-auto flex items-center justify-center space-x-2.5 py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/10 cursor-pointer transition"
                    >
                      <MessageSquare className="h-4.5 w-4.5 fill-white" />
                      <span>Check Order Status On WhatsApp</span>
                    </button>
                    <button
                      onClick={() => {
                        onClose();
                        // Reset successes context to prevent visual flashing on next clicks
                        setCreatedOrder(null);
                      }}
                      className="w-full sm:w-auto text-xs py-3.5 px-6 font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl transition"
                    >
                      Done, Return to Catalog
                    </button>
                  </div>

                  <div className="flex items-center justify-center space-x-1.5 text-[11px] text-slate-450 text-slate-500 font-sans">
                    <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
                    <span>Care Begins Here! Thank you for ordering from TheKidsNest.</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
