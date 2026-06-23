/**
 * @file /src/App.tsx
 * @purpose Main application component aggregating the e-commerce views, states, and action drawers.
 * @why Mounts global providers and aggregates widgets to provide an immersive, high-converting single-screen catalog experience.
 * @interaction Coordinates Navbar indicators, sliding checkouts, and custom color overlays in a unified interface.
 * 
 * ARCHITECTURE DECISION:
 * Decision: Global CartProvider nesting inside home layouts.
 * Why: Unified wrapper lets all widgets access current shopping bag metrics concurrently.
 * Benefits: Rapid loading speeds, robust state syncing, and flawless React rendering.
 * Potential Drawbacks: None inside a single-page MVP construct.
 * Future Scalability: Ready to wrap React Router or similar route layers in later iterations.
 */

import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TrustBar from "./components/TrustBar";
import BrandGrid from "./components/BrandGrid";
import ProductGrid from "./components/ProductGrid";
import WhyChooseUs from "./components/WhyChooseUs";
import Testimonials from "./components/Testimonials";
import FAQAccordion from "./components/FAQAccordion";
import Footer from "./components/Footer";

// Phase 2 Cart & Checkout Hooks and components
import { CartProvider } from "./hooks/useCart";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import AdminDashboard from "./components/AdminDashboard";

/**
 * Global Parenting E-Commerce entry node.
 */
export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(false);

  // Sync theme configurations with Tailwind classes
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  // Set up simple routing listener for admin endpoint fallbacks
  useEffect(() => {
    const checkRoute = () => {
      const isWindowAdmin = 
        window.location.pathname.toLowerCase().startsWith("/admin") || 
        window.location.hash.toLowerCase().startsWith("#admin");
      setIsAdminRoute(isWindowAdmin);
    };

    checkRoute();

    window.addEventListener("popstate", checkRoute);
    window.addEventListener("hashchange", checkRoute);

    return () => {
      window.removeEventListener("popstate", checkRoute);
      window.removeEventListener("hashchange", checkRoute);
    };
  }, []);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  // If visiting admin view, skip storefront elements and render administration workspace directly
  if (isAdminRoute) {
    return (
      <div id="admin-workspace-container" className="min-h-screen bg-slate-950 text-slate-100 transition-colors duration-300">
        <AdminDashboard />
      </div>
    );
  }

  return (
    <CartProvider>
      <div id="app-root-container" className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-500/20 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
        
        {/* STICKY TOP HEADER */}
        <Navbar theme={theme} toggleTheme={toggleTheme} />

        <main className="flex-1">
          
          {/* INTRODUCTORY SECTION */}
          <Hero />

          {/* CORE BUYER REASSURANCE PILLARS */}
          <TrustBar />

          {/* MANUFACTURERS GRID */}
          <BrandGrid />

          {/* SPECIFICATION PRODUCTS SHOWN WITH INTEGRATED FILTERS */}
          <ProductGrid />

          {/* ADVANTAGES VALUE CHECKS */}
          <WhyChooseUs />

          {/* TESTIMONIAL FEEDBACK PORTALS */}
          <Testimonials />

          {/* EXPANDABLE SUPPORT KNOWLEDGE CENTER */}
          <FAQAccordion />

        </main>

        {/* COMPREHENSIVE ADDRESS FOOTER */}
        <Footer />

        {/* --- PHASE 2 OVERLAYS --- */}
        {/* Sliding Right Shopping Drawer */}
        <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

        {/* Secure Checkout Form & Success Screens Modal */}
        <CheckoutModal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} />

      </div>
    </CartProvider>
  );
}
