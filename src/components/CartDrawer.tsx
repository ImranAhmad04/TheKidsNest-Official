/**
 * @file /src/components/CartDrawer.tsx
 * @purpose Renders the interactive, right-hand sliding shopping basket panel, complete with real-time billing audits.
 * @why Provides convenient mobile-friendly adjustments to baby items without forcing parents to leave their current viewing context.
 * @interaction Controlled by states in `useCart()` and triggers the presentation of the `CheckoutModal` upon item validation.
 * 
 * DESIGN DECISIONS:
 * - Backdrop blur effect (`backdrop-blur-sm` paired with `bg-black/50`) emphasizes the interactive focus shift.
 * - Flat-rate BDT shipping options clearly explain Sylhet limits directly inside the picker, enhancing parent clarity and eliminating checkout surprises.
 * - Integrated item volume controllers restrict adjustments safely between 1 and 10 bundles.
 */

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Truck } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { DeliveryRegion } from "../types";

interface CartDrawerProps {
  onOpenCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onOpenCheckout }) => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    shippingFee,
    total,
    region,
    setRegion
  } = useCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div id="cart-drawer-overlay" className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop blur overlay */}
          <motion.div
            id="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            {/* Sliding Drawer Body */}
            <motion.div
              id="cart-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-screen max-w-md bg-white dark:bg-slate-900 shadow-2xl flex flex-col"
            >
              {/* Header Container */}
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="h-5 w-5 text-indigo-600 dark:text-indigo-400 font-medium" />
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-sans">
                    Your Diaper Bag ({items.reduce((acc, item) => acc + item.quantity, 0)})
                  </h2>
                </div>
                <button
                  id="cart-dismiss-btn"
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 h-8 w-8 rounded-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition"
                  aria-label="Close cart"
                >
                  <X className="h-4 w-4 mx-auto" />
                </button>
              </div>

              {/* Items List Scroll View */}
              <div id="cart-items-scroll" className="flex-1 overflow-y-auto py-6 px-6 space-y-6">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="h-16 w-16 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                      <ShoppingBag className="h-7 w-7 text-slate-400" />
                    </div>
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                      Empty Shopping Bag
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-xs leading-relaxed">
                      Your parenting bag contains no diapers. Head back to our grid to find the perfect fit for your baby!
                    </p>
                    <button
                      id="cart-continue-shopping-btn"
                      onClick={() => setIsCartOpen(false)}
                      className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
                    >
                      Start Shopping
                    </button>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-start justify-between space-x-4 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100/50 dark:border-slate-800/50"
                    >
                      {/* Product Thumbnail with verification badge */}
                      <div className="h-16 w-16 bg-white dark:bg-slate-800 rounded-lg overflow-hidden flex-shrink-0 border border-slate-100 dark:border-slate-700 flex items-center justify-center p-1.5 relative">
                        {/* Soft visual representation of brand text inside mock thumbnail since assets are remote client-loaded */}
                        <div className="absolute inset-0 bg-indigo-50/10 dark:bg-indigo-950/10 flex items-center justify-center">
                          <span className="text-[9px] font-bold text-slate-400/80 uppercase tracking-widest">
                            {item.product.brand}
                          </span>
                        </div>
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-contain relative z-10"
                          onError={(e) => {
                            // High compatibility fallback placeholder
                            (e.currentTarget as HTMLImageElement).src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 24 24' fill='none' stroke='%236366f1' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='10'/><path d='M8 14s1.5 2 4 2 4-2 4-2'/><line x1='9' y1='9' x2='9.01' y2='9'/><line x1='15' y1='9' x2='15.01' y2='9'/></svg>";
                          }}
                        />
                      </div>

                      {/* Product Metadata & Adjusters */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate pr-2 font-sans">
                              {item.product.name}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                              Size: {item.product.size} ({item.product.weightRange}) • {item.product.packQty} Pcs
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 p-1.5 transition rounded-full hover:bg-red-50 dark:hover:bg-red-950/30"
                            title="Remove from bag"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Interactive count adjustments */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg shadow-xs overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                              className="px-2.5 py-1 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-750 transition"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 font-mono">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                              className="px-2.5 py-1 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-750 transition"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-slate-900 dark:text-slate-100 font-sans">
                            ৳{item.product.price * item.quantity}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Account summary panel and Region selectors */}
              {items.length > 0 && (
                <div id="cart-summary-block" className="px-6 py-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/20 space-y-4">
                  {/* Flat Rate Delivery Picker */}
                  <div className="p-3 bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-750 rounded-xl shadow-xs space-y-2">
                    <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-300">
                      <Truck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                        Choose Delivery Target
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <button
                        onClick={() => setRegion(DeliveryRegion.SYLHET_SCC)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition ${
                          region === DeliveryRegion.SYLHET_SCC
                            ? "bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-600 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300"
                            : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <span className="text-xs font-bold">Inside Sylhet SCC</span>
                        <span className="text-[10px] font-mono mt-0.5 opacity-80">৳50 BDT</span>
                      </button>
                      <button
                        onClick={() => setRegion(DeliveryRegion.OUTSIDE_SYLHET)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-lg border text-center transition ${
                          region === DeliveryRegion.OUTSIDE_SYLHET
                            ? "bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-600 dark:border-indigo-400 text-indigo-700 dark:text-indigo-300"
                            : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <span className="text-xs font-bold">Outside Sylhet</span>
                        <span className="text-[10px] font-mono mt-0.5 opacity-80">৳130 BDT</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center pt-1 italic">
                      {region === DeliveryRegion.SYLHET_SCC
                        ? "🚀 High speed dispatch: Orders delivered inside City boundaries within 24 hours BDT flat rate."
                        : "📦 Trusted divisions courier: Delivery completed across Bangladesh within 24-48 hours."}
                    </p>
                  </div>

                  {/* Calculations breakdown list */}
                  <div className="space-y-2 pt-1 font-sans">
                    <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>Subtotal of diaper packages</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">৳{subtotal}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>Flat rate delivery fee</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">৳{shippingFee}</span>
                    </div>
                    <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Total Payable</span>
                      <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">
                        ৳{total} BDT
                      </span>
                    </div>
                  </div>

                  {/* Propose checkouts button */}
                  <button
                    id="checkout-trigger-btn"
                    onClick={() => {
                      setIsCartOpen(false);
                      onOpenCheckout();
                    }}
                    className="w-full flex items-center justify-center space-x-2 py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/15 group transition"
                  >
                    <span>Proceed To Checkout</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </button>

                  <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center leading-relaxed font-sans">
                      🔒 No pre-payment required. Pay with <strong>Cash on Delivery (COD)</strong> only after inspecting products at your doorstep.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
