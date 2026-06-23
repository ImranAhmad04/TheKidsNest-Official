/**
 * @file /src/components/Navbar.tsx
 * @purpose Renders the responsive sticky header navigation bar with real-time Firebase Auth states.
 * @why Provides immediate brand recognition, core navigation hubs, real-time cart counts, and real Google Login profile states.
 * @interaction Accessed by components in App.tsx, coordinates with Dark Mode, and triggers Google Login popups directly.
 * 
 * MAJOR ARCHITECTURE DECISIONS:
 * Decision: Integration of live Firebase Authentication (onAuthStateChanged listener) linked to Firestore User entity updates.
 * Why: Seamlessly replaces Phase 2 alert placeholders with true Google Authentication loops, writing customer profiles natively on their first logins.
 * Benefits: Real authentication security, seamless guest-to-member conversions, high visual polish.
 * Potential Drawbacks: Relies on popups for auth which may trigger browser warning frames if not triggered by click actions.
 * Future Scalability: Ready to configure admin routing limits on incoming page loads.
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ShoppingBag, Search, User, Sun, Moon, LogIn, LogOut, ShieldAlert } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { auth, googleProvider, db } from "../services/firebase";
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

interface NavbarProps {
  /** Callback to trigger app-level Dark Mode transitions */
  theme: "light" | "dark";
  /** Trigger theme swap */
  toggleTheme: () => void;
}

export default function Navbar({ theme, toggleTheme }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePopup, setActivePopup] = useState<"login" | null>(null);
  
  // Real working authentication state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isSyncingUser, setIsSyncingUser] = useState(false);
  const [userRole, setUserRole] = useState<string>("customer");

  // Real-time globally hydrated cart variables
  const { cartCount, setIsCartOpen } = useCart();

  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Brands", href: "#brands" },
    { name: "Products", href: "#products" },
    { name: "Reviews", href: "#reviews" },
    { name: "FAQ", href: "#faq" }
  ];

  // 1. Setup Firebase Auth listener on component load
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        setIsSyncingUser(true);
        try {
          // Synchronize user profile context with Firestore 'users' collection
          const userDocRef = doc(db, "users", currentUser.uid);
          const userSnapshot = await getDoc(userDocRef);
          
          const ADMIN_EMAILS = ["thekidsnestbd@gmail.com", "admin@thekidsnest.com"];
          const isEmailAdmin = ADMIN_EMAILS.includes(currentUser.email?.toLowerCase() || "");
          const determinedRole = isEmailAdmin ? "admin" : "customer";
          
          if (!userSnapshot.exists()) {
            console.log(`Writing initial Firestore record for new user: ${currentUser.uid}`);
            const defaultProfile = {
              uid: currentUser.uid,
              name: currentUser.displayName || "Parent Customer",
              email: currentUser.email || "",
              role: determinedRole // Set correct role depending on email
            };
            await setDoc(userDocRef, defaultProfile);
            setUserRole(determinedRole);
          } else {
            const registryData = userSnapshot.data();
            let currentRole = registryData.role || "customer";
            
            // Auto upgrade to admin if on list but not set in db
            if (isEmailAdmin && currentRole !== "admin") {
              await setDoc(userDocRef, { ...registryData, role: "admin" }, { merge: true });
              currentRole = "admin";
            }
            
            setUserRole(currentRole);
            console.log(`User mapped successfully. Privilege Role: ${currentRole}`);
          }
        } catch (err) {
          console.error("Warning: Syncing user document failed: ", err);
        } finally {
          setIsSyncingUser(false);
        }
      } else {
        setUserRole("customer");
      }
    });

    return () => unsubscribe();
  }, []);

  // Securely trigger user Google popups
  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setActivePopup(null);
    } catch (error) {
      console.error("Google authentication process aborted:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActivePopup(null);
    } catch (error) {
      console.error("Logout execution aborted:", error);
    }
  };

  // Helper to handle smooth scroll offsets elegantly
  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(id.replace("#", ""));
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({
        top: topOffset,
        behavior: "smooth"
      });

      // Special action: if scrolling to products and the input element is ready, focus it
      if (id === "#products") {
        setTimeout(() => {
          const input = document.getElementById("search-input");
          if (input) input.focus();
        }, 500);
      }
    }
  };

  /**
   * Fast actions: Scrolls customer down to search inputs and flashes focus.
   */
  const handleTriggerSearchFocus = () => {
    const element = document.getElementById("products");
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: topOffset, behavior: "smooth" });
      setTimeout(() => {
        const input = document.getElementById("search-input");
        if (input) input.focus();
      }, 400);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 border-slate-250/20 bg-white/80 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* BRAND EMBLEM / LOGO */}
        <a 
          href="#home"
          onClick={(e) => handleScroll(e, "#home")}
          className="flex items-center gap-2.5 focus:outline-none"
          id="nav-logo"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs transition-all hover:scale-105 active:scale-95 dark:bg-indigo-500">
            <span className="font-sans text-xl font-extrabold tracking-tighter">K</span>
          </div>
          <div className="flex flex-col">
            <span className="font-sans text-base font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">
              TheKids<span className="text-indigo-600 dark:text-indigo-400">Nest</span>
            </span>
            <span className="font-sans text-[9px] font-bold tracking-wider text-indigo-700 uppercase dark:text-indigo-400">
              Care Begins Here
            </span>
          </div>
        </a>

        {/* DESKTOP NAVIGATION RANGE */}
        <nav className="hidden md:flex items-center gap-8" id="desktop-nav">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleScroll(e, link.href)}
              className="font-sans text-sm font-semibold text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* CONTROL DECK & PLACEHOLDERS */}
        <div className="flex items-center gap-1 sm:gap-2.5" id="nav-actions">
          
          {/* SEARCH TRIGGER */}
          <button
            onClick={handleTriggerSearchFocus}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900 transition-all active:scale-95"
            aria-label="Search Catalog"
            id="btn-search-trigger"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* ACTIVE CART INTERACTIVE TRIGGER */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900 transition-all active:scale-95 cursor-pointer"
            aria-label="Cart Overview"
            id="btn-cart-trigger"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-extrabold text-white animate-scale-in">
                {cartCount}
              </span>
            )}
          </button>

          {/* EXPLICIT FIREBASE AUTH PROFILE PORTAL */}
          <button
            onClick={() => setActivePopup("login")}
            className="p-1 rounded-xl text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900 transition-all active:scale-95 flex items-center justify-center w-9 h-9 relative"
            aria-label="User Account"
            id="btn-login-trigger"
          >
            {user ? (
              user.photoURL ? (
                <img
                  src={user.photoURL}
                  referrerPolicy="no-referrer"
                  alt={user.displayName || "Parent"}
                  className="w-7 h-7 rounded-full border border-indigo-500 shadow-xs"
                />
              ) : (
                <div className="w-7 h-7 bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center rounded-full uppercase">
                  {(user.displayName || user.email || "P")[0]}
                </div>
              )
            ) : (
              <User className="h-5 w-5" />
            )}
            {user && (
              <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-emerald-505 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-950" />
            )}
          </button>

          {/* WORKING DARK MODE TOGGLE */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-900 transition-all active:scale-95 focus:outline-none"
            aria-label="Toggle Dark Mode"
            id="btn-theme-toggle"
          >
            {theme === "light" ? (
              <Moon className="h-5 w-5 text-slate-700 hover:text-indigo-600" />
            ) : (
              <Sun className="h-5 w-5 text-amber-400 hover:text-amber-500" />
            )}
          </button>

          {/* HAMBURGER TOGGLE */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-900 transition-all active:scale-95"
            aria-label="Toggle Mobile Menu"
            id="btn-mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE EXPANDABLE DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="border-t border-slate-100 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95"
            id="mobile-drawer"
          >
            <div className="space-y-1 px-4 py-4 sm:px-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    handleScroll(e, link.href);
                  }}
                  className="block rounded-xl px-4 py-3 font-sans text-base font-bold text-slate-700 transition-all hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-900"
                >
                  {link.name}
                </a>
              ))}
            </div>

            {/* Mobile Actions with theme transition toggle & portal entry */}
            <div className="p-4 sm:p-5 space-y-3 bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-3xs">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Appearance</span>
                <button
                  onClick={() => {
                    toggleTheme();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-extrabold text-xs flex items-center gap-1.5 transition active:scale-95"
                  id="mobile-theme-toggle"
                >
                  {theme === "light" ? (
                    <>
                      <Moon className="h-4 w-4 text-indigo-600" />
                      <span>Dark Theme</span>
                    </>
                  ) : (
                    <>
                      <Sun className="h-4 w-4 text-amber-500" />
                      <span>Light Theme</span>
                    </>
                  )}
                </button>
              </div>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setActivePopup("login");
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition active:scale-95 cursor-pointer"
              >
                <User className="h-4.5 w-4.5" />
                <span>{user ? "Manage Portal Profile" : "Parent Google Login"}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* POPUP ALERT MODIFIED: WORKING FIREBASE GOOGLE AUTH PORTAL */}
      <AnimatePresence>
        {activePopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-3xl border border-slate-150 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 text-slate-900 dark:text-white"
              id="firebase-auth-portal"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 bg-indigo-50 dark:bg-indigo-950/40 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-sans text-base font-extrabold">
                      {user ? "Your Parent Account" : "Parent Sign In"}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                      {user ? "Authenticated Profile" : "Connect with Google"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActivePopup(null)}
                  className="p-1.5 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-450 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {user ? (
                /* USER IS SIGNED IN (DISPLAY PROFILE DETAILS) */
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-850">
                    {user.photoURL && (
                      <img
                        src={user.photoURL}
                        referrerPolicy="no-referrer"
                        alt={user.displayName || "Avatar"}
                        className="w-11 h-11 rounded-full border border-indigo-200"
                      />
                    )}
                    <div className="overflow-hidden flex-1">
                      <p className="text-sm font-bold truncate text-slate-850 dark:text-slate-100">
                        {user.displayName || "Parent Customer"}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate leading-none">
                        {user.email || ""}
                      </p>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="inline-flex text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          {userRole}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans text-center">
                    You can check out faster and track your diaper booking requests seamlessly on our Sylhet storefront!
                  </p>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 hover:bg-red-100 text-red-650 dark:bg-red-950/20 dark:hover:bg-red-950/45 text-red-600 dark:text-red-405 font-bold text-xs rounded-xl transition cursor-pointer"
                    id="btn-signout"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out of Account</span>
                  </button>
                </div>
              ) : (
                /* USER IS SIGNED OUT (PROMPT SIGN IN) */
                <div className="space-y-4 font-sans text-center">
                  <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed">
                    Sign in to associate orders with your permanent parent catalog, submit approved diaper reviews, and receive local updates.
                  </p>

                  {/* HIGH CONTRAST GOOGLE AUTHENTICATION CTA */}
                  <button
                    onClick={handleGoogleLogin}
                    className="w-full flex items-center justify-center gap-2.5 py-3 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl shadow-xs text-slate-700 dark:text-slate-205 text-xs font-bold leading-none cursor-pointer transition"
                    id="btn-google-login"
                  >
                    {/* Inline vector logo of Google */}
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Sign In with Google</span>
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                    <ShieldAlert className="h-3 w-3" />
                    <span>Safe and verified auth. Guest checkouts are fully allowed.</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
