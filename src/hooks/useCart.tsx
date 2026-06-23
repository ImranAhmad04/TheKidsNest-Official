/**
 * @file /src/hooks/useCart.tsx
 * @purpose Implements global state management, local database syncing, and checkout selectors for the shopping cart.
 * @why Employs standard React Context patterns to guarantee that Navbar notifications, sliding folders, and active catalog buttons reflect identical cart values in real time.
 * @interaction Accessed by adding <CartProvider> in `App.tsx` and querying `useCart()` inside active items, Navbar, and Drawers.
 * 
 * ARCHITECTURE DECISION:
 * Decision: Global Context provider coupled to the HTML5 LocalStorage interface.
 * Why: State changes instantly persist, ensuring busy parents never suffer data loss when answering notifications or phone calls during checkout.
 * Benefits: Instant reactivity across remote child branches, zero installation footprint (no Redux chunk weights), and absolute state fidelity.
 * Potential Drawbacks: Context triggers renders on consumers when the list state is updated; alleviated by keeping individual cart logic slim.
 * Future Scalability Impact: Ready to synchronize with Firestore User collections in upcoming phases.
 * 
 * DESIGN DECISIONS:
 * - Direct quantity updates limits bounds between 1 and 10 packs per diaper model.
 * - Auto-opens the right-hand sliding drawer when a product is clicked to optimize sales funnel conversions.
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { CartItem, Product, DeliveryRegion } from "../types";
import { OrderService } from "../services/orderService";

/**
 * Cart actions and metrics exposed to client views.
 */
interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  region: DeliveryRegion;
  setRegion: (region: DeliveryRegion) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [region, setRegion] = useState<DeliveryRegion>(DeliveryRegion.SYLHET_SCC);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // 1. Initial hydration from standard Client Storage
  useEffect(() => {
    try {
      const persistedCart = localStorage.getItem("thekidsnest_cart");
      if (persistedCart) {
        setItems(JSON.parse(persistedCart));
      }
    } catch (e) {
      console.error("Failed to restore parenting cart from local storage logs", e);
    }

    try {
      const persistedRegion = localStorage.getItem("thekidsnest_region") as DeliveryRegion;
      if (persistedRegion && Object.values(DeliveryRegion).includes(persistedRegion)) {
        setRegion(persistedRegion);
      }
    } catch {
      // Keep inside Sylhet SCC default
    }
  }, []);

  // 2. Persist active cart items to localStorage on state alteration
  const saveCartToStorage = (newItems: CartItem[]) => {
    try {
      localStorage.setItem("thekidsnest_cart", JSON.stringify(newItems));
    } catch (e) {
      console.error("Failed to write diaper updates to local storage records", e);
    }
  };

  /**
   * Appends diaper model payload to shopping bag list.
   * Auto-prompts sliding panel to display latest additions immediately.
   */
  const addToCart = (product: Product, quantity: number = 1) => {
    setItems((previousItems) => {
      const targetIndex = previousItems.findIndex((item) => item.product.id === product.id);
      let updatedItems: CartItem[];

      if (targetIndex >= 0) {
        // Increment quantity of existing diaper product pack
        const updatedItem = {
          ...previousItems[targetIndex],
          quantity: previousItems[targetIndex].quantity + quantity
        };
        updatedItems = [...previousItems];
        updatedItems[targetIndex] = updatedItem;
      } else {
        // Enlist brand new product configuration
        updatedItems = [...previousItems, { product, quantity }];
      }

      saveCartToStorage(updatedItems);
      return updatedItems;
    });

    // UX Decision: Slide the cart drawer open on click to visually confirm diaper choice
    setIsCartOpen(true);
  };

  /**
   * Clears a particular diaper brand model out of the parent basket.
   */
  const removeFromCart = (productId: string) => {
    setItems((previousItems) => {
      const updatedItems = previousItems.filter((item) => item.product.id !== productId);
      saveCartToStorage(updatedItems);
      return updatedItems;
    });
  };

  /**
   * Modifies quantities directly inside input panels (Caps at 1-10 packs to protect inventory limits).
   */
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((previousItems) => {
      const updatedItems = previousItems.map((item) => {
        if (item.product.id === productId) {
          return { ...item, quantity: Math.min(10, quantity) }; // Guard excessive ordering sizes
        }
        return item;
      });
      saveCartToStorage(updatedItems);
      return updatedItems;
    });
  };

  /**
   * Discards all current items to start fresh checkouts.
   */
  const clearCart = () => {
    setItems([]);
    saveCartToStorage([]);
  };

  // Sync selected region choice with local cache
  const updateRegionChoice = (newRegion: DeliveryRegion) => {
    setRegion(newRegion);
    try {
      localStorage.setItem("thekidsnest_region", newRegion);
    } catch {}
  };

  // Compute total pieces and value aggregates in real-time
  const cartCount = items.reduce((accum, item) => accum + item.quantity, 0);
  const subtotal = items.reduce((accum, item) => accum + item.product.price * item.quantity, 0);
  const shippingFee = items.length > 0 ? OrderService.calculateShippingFee(region) : 0;
  const total = subtotal + shippingFee;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal,
        shippingFee,
        total,
        region,
        setRegion: updateRegionChoice,
        isCartOpen,
        setIsCartOpen
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be executed strictly within a matching <CartProvider> subtree.");
  }
  return context;
};
