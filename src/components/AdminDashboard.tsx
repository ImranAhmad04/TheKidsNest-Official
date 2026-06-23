/**
 * @file /src/components/AdminDashboard.tsx
 * @purpose Renders the secure comprehensive store catalog management console for administrators.
 * @why Enables direct order processing, diaper stock toggling, and customer testimonial moderation with live Firestore bindings.
 * @interaction Accessed when the window location matches '/admin' or '#admin'.
 * 
 * MAJOR ARCHITECTURE DECISIONS:
 * Decision: Unified live query loading on login completion.
 * Why: Keeps admin states constantly refreshable, eliminating manual cache clears and ensuring reliable diaper shipping statuses.
 * Benefits: Secure privilege filtering, full mobile responsiveness, rich summaries.
 * Potential Drawbacks: None inside a secure operational scope.
 * Future Scalability: Ready to bind automated shipping APIs or CSV export handlers.
 */

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, AlertCircle, ShoppingBag, CheckCircle, Clock, 
  Truck, XCircle, LogOut, Loader2, ArrowLeft, RefreshCw, 
  MessageSquare, Star, Sparkles, Check, Database, HelpCircle,
  Upload, Image, Trash
} from "lucide-react";
import { auth, db, googleProvider } from "../services/firebase";
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { collection, getDocs, doc, updateDoc, deleteDoc, getDoc, setDoc } from "firebase/firestore";
import { Order, Product, Review } from "../types";
import { BRAND_LOGOS } from "../services/productService";

export default function AdminDashboard() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);

  // Loaded database states
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);

  // UI state managers
  const [activeTab, setActiveTab] = useState<"orders" | "products" | "reviews">("orders");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [stockUpdatingId, setStockUpdatingId] = useState<string | null>(null);
  const [reviewUpdatingId, setReviewUpdatingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Product CRUD states
  const [productCrudLoading, setProductCrudLoading] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states matching spec
  const [prodBrand, setProdBrand] = useState("");
  const [prodCustomBrand, setProdCustomBrand] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodSystem, setProdSystem] = useState("Pant Style");
  const [prodCustomSystem, setProdCustomSystem] = useState("");
  const [prodSize, setProdSize] = useState("L");
  const [prodWeightRange, setProdWeightRange] = useState("");
  const [prodPackQty, setProdPackQty] = useState(0);
  const [prodPrice, setProdPrice] = useState(0); // MRP
  const [prodWholesalePrice, setProdWholesalePrice] = useState(0);
  const [prodImage, setProdImage] = useState("");
  const [prodVerificationStatus, setProdVerificationStatus] = useState("Verified Original");

  // File upload drag-and-drop & progress handlers
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // 1. Listen to Authentication States and Query Permissions
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        const CONSTANT_ADMINS = ["thekidsnestbd@gmail.com", "admin@thekidsnest.com"];
        const isEmailAdmin = CONSTANT_ADMINS.includes(currentUser.email?.toLowerCase() || "");

        // Fast path: if their email is in the admin list, grant entry immediately
        if (isEmailAdmin) {
          setIsAdmin(true);
        }

        try {
          const userDocRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userDocRef);

          if (userSnap.exists()) {
            const data = userSnap.data();
            const hasAdminRole = data.role === "admin";
            
            if (isEmailAdmin || hasAdminRole) {
              setIsAdmin(true);
              // Proactively ensure role is set to 'admin' in user doc if needed
              if (!hasAdminRole) {
                await setDoc(userDocRef, { ...data, role: "admin" }, { merge: true });
              }
            } else {
              setIsAdmin(false);
            }
          } else {
            // Document doesn't exist yet, check list
            if (isEmailAdmin) {
              await setDoc(userDocRef, {
                uid: currentUser.uid,
                name: currentUser.displayName || "Store Admin",
                email: currentUser.email || "",
                role: "admin"
              });
              setIsAdmin(true);
            } else {
              await setDoc(userDocRef, {
                uid: currentUser.uid,
                name: currentUser.displayName || "Customer",
                email: currentUser.email || "",
                role: "customer"
              });
              setIsAdmin(false);
            }
          }
        } catch (error) {
          console.error("Failed to verify user privileges:", error);
          // If we had fast path admin true, keep it true, otherwise default to false
          if (!isEmailAdmin) {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(null);
      }
      setIsAuthenticating(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Fetch administration datasets when admin rights are approved
  useEffect(() => {
    if (isAdmin === true) {
      fetchAdminData();
    }
  }, [isAdmin]);

  const fetchAdminData = async () => {
    setIsRefreshing(true);
    try {
      // A. Pull Active Orders
      const ordersSnapshot = await getDocs(collection(db, "orders"));
      const loadedOrders: any[] = [];
      ordersSnapshot.forEach((d) => {
        const raw = d.data();
        // Fallback for timestamps to remain clean
        let formattedDate = new Date().toISOString();
        if (raw.createdAt) {
          if (typeof raw.createdAt.toDate === "function") {
            formattedDate = raw.createdAt.toDate().toISOString();
          } else if (raw.createdAt.seconds) {
            formattedDate = new Date(raw.createdAt.seconds * 1000).toISOString();
          } else if (typeof raw.createdAt === "string") {
            formattedDate = raw.createdAt;
          }
        }

        loadedOrders.push({
          id: d.id,
          ...raw,
          createdAt: formattedDate
        });
      });
      // Sort orders descending by created date
      loadedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(loadedOrders);

      // B. Pull Active Products
      const productsSnapshot = await getDocs(collection(db, "products"));
      const loadedProducts: Product[] = [];
      productsSnapshot.forEach((d) => {
        const data = d.data();
        const brandImage = BRAND_LOGOS[data.brand] || data.imageUrl || data.image || "";
        loadedProducts.push({
          id: d.id,
          brand: data.brand || "",
          name: data.productName || data.name || "",
          size: data.size || "",
          weightRange: data.weightRange || "",
          packQty: Number(data.packQty || 0),
          price: Number(data.mrp || data.price || 0),
          image: brandImage,
          imageUrl: brandImage,
          verificationStatus: data.verificationStatus || "Verified Original",
          inStock: data.inStock !== false,
          badgeLabel: data.badgeLabel || undefined,
          rating: Number(data.rating || 4.5),
          reviewCount: Number(data.reviewCount || 10),
          description: data.description || "",
          system: data.system || "Pant Style",
          wholesalePrice: Number(data.wholesalePrice || 0)
        });
      });
      setProducts(loadedProducts);

      // C. Pull Active Reviews
      const reviewsSnapshot = await getDocs(collection(db, "reviews"));
      const loadedReviews: any[] = [];
      reviewsSnapshot.forEach((d) => {
        loadedReviews.push({
          id: d.id,
          ...d.data()
        });
      });
      setReviews(loadedReviews);

    } catch (err) {
      console.error("Failed to refresh manager registry details:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Admin sign-in process aborted:", error);
    }
  };

  const handleSignout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign-out process aborted:", error);
    }
  };

  // 3. Status Transition Operators
  const changeOrderStatus = async (orderId: string, nextStatus: string) => {
    setStatusUpdatingId(orderId);
    try {
      const docRef = doc(db, "orders", orderId);
      await updateDoc(docRef, { status: nextStatus });
      
      // Sync local ui context immediately
      setOrders(prev => 
        prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o)
      );
    } catch (err) {
      console.error(`Failed to assign state to document ${orderId}:`, err);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // 4. Product Stock Status Operators
  const toggleProductStock = async (productId: string, currentStock: boolean) => {
    setStockUpdatingId(productId);
    try {
      const docRef = doc(db, "products", productId);
      await updateDoc(docRef, { inStock: !currentStock });
      
      // Update local catalog listings
      setProducts(prev => 
        prev.map(p => p.id === productId ? { ...p, inStock: !currentStock } : p)
      );
    } catch (err) {
      console.error(`Stock status modification on product ${productId} failed:`, err);
    } finally {
      setStockUpdatingId(null);
    }
  };

  // 5. Testimonial Approval Operators
  const approveReviewItem = async (reviewId: string) => {
    setReviewUpdatingId(reviewId);
    try {
      const docRef = doc(db, "reviews", reviewId);
      await updateDoc(docRef, { approved: true });
      
      // Synchronize dashboard states
      setReviews(prev => 
        prev.map(r => r.id === reviewId ? { ...r, approved: true } : r)
      );
    } catch (err) {
      console.error(`Approval toggling failed on review ${reviewId}:`, err);
    } finally {
      setReviewUpdatingId(null);
    }
  };

  const deleteReviewItem = async (reviewId: string) => {
    if (!window.confirm("Are you sure you want to completely erase this customer review from Firestore?")) {
      return;
    }
    setReviewUpdatingId(reviewId);
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
      setReviews(prev => prev.filter(r => r.id !== reviewId));
    } catch (err) {
      console.error(`Unable to delete review ${reviewId}:`, err);
    } finally {
      setReviewUpdatingId(null);
    }
  };

  // --- PRODUCT CRUD REVISION WORKFLOWS (STEP 4.3 SPEC) ---
  const deleteProductItem = async (productId: string) => {
    if (!window.confirm("Are you sure you want to completely delete this product from Firestore? This removes it permanently.")) {
      return;
    }
    try {
      await deleteDoc(doc(db, "products", productId));
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch (err) {
      console.error(`Unable to delete product ${productId}:`, err);
      alert("Failed to delete product doc from database.");
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Resolve Brand
    const finalBrand = prodBrand === "Other" ? prodCustomBrand.trim() : prodBrand.trim();
    if (!finalBrand) {
      alert("Please provide a custom brand name.");
      return;
    }

    // Resolve System
    const finalSystem = prodSystem === "Other" ? prodCustomSystem.trim() : prodSystem.trim();
    if (!finalSystem) {
      alert("Please provide a custom diaper system style/category.");
      return;
    }

    if (!prodName.trim() || !prodWeightRange.trim() || !prodImage.trim()) {
      alert("Please fill all required diaper configuration details.");
      return;
    }
    setProductCrudLoading(true);
    try {
      const pId = editingProduct ? editingProduct.id : `prod-${Date.now()}`;
      const docRef = doc(db, "products", pId);
      
      const val: any = {
        brand: finalBrand,
        productName: prodName.trim(),
        name: prodName.trim(),
        system: finalSystem,
        size: prodSize,
        weightRange: prodWeightRange.trim(),
        packQty: Number(prodPackQty),
        mrp: Number(prodPrice),
        price: Number(prodPrice),
        wholesalePrice: Number(prodWholesalePrice),
        imageUrl: prodImage.trim(),
        image: prodImage.trim(),
        verificationStatus: prodVerificationStatus,
        inStock: editingProduct ? editingProduct.inStock : true,
        rating: editingProduct ? editingProduct.rating : 4.5,
        reviewCount: editingProduct ? editingProduct.reviewCount : 10,
        description: editingProduct ? editingProduct.description : `${finalBrand} diaper model pack`
      };

      await setDoc(docRef, val, { merge: true });

      const savedProduct: Product = {
        id: pId,
        ...val
      };

      if (editingProduct) {
        setProducts(prev => prev.map(p => p.id === pId ? savedProduct : p));
      } else {
        setProducts(prev => [savedProduct, ...prev]);
      }

      setShowProductModal(false);
      setEditingProduct(null);
    } catch (err) {
      console.error("Save product failed:", err);
      alert("Failed to write diaper product context to database.");
    } finally {
      setProductCrudLoading(false);
    }
  };

  const handlePromptAdd = () => {
    setEditingProduct(null);
    setProdBrand("NeoCare");
    setProdCustomBrand("");
    setProdName("Gold Pant Diaper");
    setProdSystem("Pant Style");
    setProdCustomSystem("");
    setProdSize("XL");
    setProdWeightRange("12 - 17 kg");
    setProdPackQty(48);
    setProdPrice(1250);
    setProdWholesalePrice(920);
    setProdImage("https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=240&auto=format&fit=crop");
    setProdVerificationStatus("Verified Original");
    setShowProductModal(true);
  };

  const handlePromptEdit = (p: Product) => {
    setEditingProduct(p);
    
    const standardBrands = ["NeoCare", "Supermagic", "Chu Chu", "Huggies", "Pampers", "MamyPoko", "Avigo", "BabySec", "Twinkle", "Kidz", "Nipnap", "Basundhara", "Smarty"];
    if (standardBrands.includes(p.brand)) {
      setProdBrand(p.brand);
      setProdCustomBrand("");
    } else {
      setProdBrand("Other");
      setProdCustomBrand(p.brand);
    }

    setProdName(p.name);

    const standardSystems = ["Pant Style", "Belt Style"];
    const currentSystem = p.system || "Pant Style";
    if (standardSystems.includes(currentSystem)) {
      setProdSystem(currentSystem);
      setProdCustomSystem("");
    } else {
      setProdSystem("Other");
      setProdCustomSystem(currentSystem);
    }

    setProdSize(p.size);
    setProdWeightRange(p.weightRange);
    setProdPackQty(p.packQty);
    setProdPrice(p.price);
    setProdWholesalePrice(p.wholesalePrice || 0);
    setProdImage(p.image);
    setProdVerificationStatus(p.verificationStatus);
    setShowProductModal(true);
  };

  /**
   * Reads, validates, and downsamples product files locally using canvas stream buffers.
   * Compresses input files to lightweight, low-footprint JPEGs to respect firestore doc sizes.
   */
  const handleImageFileChange = async (file: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("The chosen file type is not a valid format. Please upload standard JPEG, PNG or WEBP images.");
      return;
    }

    setUploadError(null);
    setUploadProgress(15);

    const reader = new FileReader();
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 45);
        setUploadProgress(15 + percent);
      }
    };

    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setUploadProgress(65);

      // Downsample and compress to fit in standard Firestore docs cleanly
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 400; // Optimal width for diaper catalog thumbnails
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Convert to highly compressed JPEG data url
          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);
          setProdImage(compressedDataUrl);
        } else {
          setProdImage(dataUrl);
        }
        
        setUploadProgress(100);
        setTimeout(() => setUploadProgress(null), 1200);
      };

      img.onerror = () => {
        setUploadError("Unable to build canvas buffer stream for image scaling.");
        setUploadProgress(null);
      };

      img.src = dataUrl;
    };

    reader.onerror = () => {
      setUploadError("Failed to initiate standard reader buffering.");
      setUploadProgress(null);
    };

    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFileChange(e.dataTransfer.files[0]);
    }
  };

  // --- RENDERING HANDLERS ---

  if (isAuthenticating) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white font-sans p-6">
        <Loader2 className="h-10 w-10 text-indigo-505 animate-spin text-indigo-400 mb-4" />
        <p className="text-xs font-bold tracking-widest text-slate-400 font-mono uppercase">Syncing store credentials...</p>
      </div>
    );
  }

  // A. USER IS NOT LOGGED IN / ACCESS LEVEL UNKNOWN
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800/80 rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <div className="mx-auto h-16 w-16 bg-slate-850 rounded-2xl flex items-center justify-center border border-indigo-500/20 shadow-inner">
            <ShieldCheck className="h-8 w-8 text-indigo-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-white font-sans tracking-tight">TheKidsNest</h1>
            <p className="text-[11px] font-bold tracking-widest text-indigo-400 uppercase">Admin Hub Gateway</p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
              Welcome to the inventory and fulfillment dashboard. To review packing orders and approve testimonials, sign in with your administrator email.
            </p>
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-3.5 bg-indigo-600 hover:bg-indigo-500 font-bold text-xs text-white rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            {/* Inline Google vector icon */}
            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>Authenticate via Google Link</span>
          </button>
          
          <a href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-300 transition">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to storefront catalog</span>
          </a>
        </div>
      </div>
    );
  }

  // B. USER IS AUTHENTICATED BUT DOES NOT HOLD PRIVILEGE ROLES
  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-red-500/20 rounded-3xl p-8 shadow-2xl text-center space-y-6">
          <div className="mx-auto h-16 w-16 bg-red-950/40 rounded-2xl flex items-center justify-center border border-red-500/30">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-white font-sans tracking-tight">Access Restricted</h1>
            <p className="text-[10px] font-bold tracking-widest text-red-400 uppercase">Parent Profile Blocked</p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
              Your Google login (<strong>{user.email}</strong>) has been verified, but is not currently registered in our Sylhet administration group. Please request access from store support to view these logs.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSignout}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-850 hover:bg-slate-800 text-xs text-slate-200 font-bold border border-slate-750 rounded-xl transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Log out profile</span>
            </button>
            <a
              href="/"
              className="flex-1 flex items-center justify-center py-3 bg-indigo-600 hover:bg-indigo-500 text-xs text-white font-bold rounded-xl shadow-xs transition"
            >
              Back to Catalog
            </a>
          </div>
        </div>
      </div>
    );
  }

  // C. SECURELY APPROVED ADMINISTRATOR (FULL PANEL LOGIC RENDERING)

  // Compute stats counters on existing state maps
  const stats = {
    totalRevenue: orders.filter(o => o.status?.toLowerCase() === "delivered").reduce((sum, o) => sum + (o.total || 0), 0),
    pendingCount: orders.filter(o => o.status === "Pending" || o.status?.toLowerCase() === "pending").length,
    confirmedCount: orders.filter(o => o.status === "Confirmed" || o.status?.toLowerCase() === "confirmed").length,
    activeCount: orders.filter(o => ["confirmed", "shipped", "Confirmed", "Shipped"].includes(o.status)).length,
    totalCount: orders.length,
    unapprovedReviews: reviews.filter(r => !r.approved).length
  };

  const filteredOrders = orders.filter(o => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      o.id?.toLowerCase().includes(query) ||
      o.customerName?.toLowerCase().includes(query) ||
      o.whatsapp?.toLowerCase().includes(query) ||
      o.whatsappNumber?.toLowerCase().includes(query) ||
      o.address?.toLowerCase().includes(query)
    );
  });

  const filteredProducts = products.filter(p => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      
      {/* NAVIGATION BANNER BAR */}
      <header className="border-b border-slate-850 bg-slate-900/40 backdrop-blur-md sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-extrabold">K</span>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="text-sm font-black tracking-tight text-white leading-none">TheKidsNest</span>
                <span className="text-[9px] font-black uppercase text-indigo-400 border border-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded">Admin</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-none mt-1">Sylhet E-Commerce Sourcing Console</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={fetchAdminData}
              disabled={isRefreshing}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-850 transition-colors cursor-pointer"
              title="Sync Collections"
            >
              <RefreshCw className={`h-4.5 w-4.5 ${isRefreshing ? "animate-spin text-indigo-400" : ""}`} />
            </button>
            <div className="hidden sm:flex items-center gap-2 border-r border-slate-800 pr-3 mr-1 text-right">
              <span className="text-xs font-bold text-slate-205">{user.displayName || "Admin Console"}</span>
              <span className="text-[9px] text-slate-450 font-mono block leading-none">{user.email}</span>
            </div>
            <button
              onClick={handleSignout}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-red-900/30 hover:border-red-500/40 bg-red-950/20 hover:bg-red-950/45 text-red-400 text-xs font-bold leading-none cursor-pointer transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE FRAME */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* STATS DECK */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 flex items-center space-x-3.5 shadow-xs">
            <div className="h-10 w-10 bg-indigo-950 text-indigo-400 border border-indigo-500/20 rounded-xl flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider leading-none">Total Booked</span>
              <p className="text-xl font-extrabold font-mono mt-0.5">{stats.totalCount}</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-855 border-slate-850 rounded-2xl p-4 flex items-center space-x-3.5 shadow-xs">
            <div className="h-10 w-10 bg-amber-950 text-amber-400 border border-amber-500/20 rounded-xl flex items-center justify-center">
              <Clock className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] text-slate-455 text-slate-400 uppercase font-bold tracking-wider leading-none">Pending / Fresh</span>
              <p className="text-xl font-extrabold font-mono text-amber-400 mt-0.5">{stats.pendingCount}</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 flex items-center space-x-3.5 shadow-xs">
            <div className="h-10 w-10 bg-teal-950 text-teal-400 border border-teal-500/20 rounded-xl flex items-center justify-center">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider leading-none">Confirmed COD</span>
              <p className="text-xl font-extrabold font-mono text-teal-400 mt-0.5">{stats.confirmedCount}</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-4 flex items-center space-x-3.5 shadow-xs">
            <div className="h-10 w-10 bg-emerald-950 text-emerald-405 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider leading-none">Net Revenue</span>
              <p className="text-xl font-extrabold font-mono text-emerald-450 text-emerald-400 mt-0.5">৳{stats.totalRevenue}</p>
            </div>
          </div>
        </div>

        {/* WORKVIEW CONTROLLERS PANEL */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
          {/* TABS DECK */}
          <div className="flex bg-slate-900 p-1 border border-slate-850 rounded-2xl">
            <button
              onClick={() => { setActiveTab("orders"); setSearchQuery(""); }}
              className={`px-4.5 py-2 rounded-xl text-xs font-bold leading-none select-none transition-all cursor-pointer ${activeTab === "orders" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              Order Registry ({orders.length})
            </button>
            <button
              onClick={() => { setActiveTab("products"); setSearchQuery(""); }}
              className={`px-4.5 py-2 rounded-xl text-xs font-bold leading-none select-none transition-all cursor-pointer ${activeTab === "products" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              Sourcing Catalog ({products.length})
            </button>
            <button
              onClick={() => { setActiveTab("reviews"); setSearchQuery(""); }}
              className={`relative px-4.5 py-2 rounded-xl text-xs font-bold leading-none select-none transition-all cursor-pointer ${activeTab === "reviews" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-white"}`}
            >
              Moderation Deck
              {stats.unapprovedReviews > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-indigo-500 text-[9px] font-extrabold text-white">
                  {stats.unapprovedReviews}
                </span>
              )}
            </button>
          </div>

          {/* SEARCH BAR DECK */}
          {activeTab !== "reviews" && (
            <div className="w-full sm:max-w-xs relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === "orders" ? "Search customer name or ID..." : "Search diaper specifications..."}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-indigo-200 placeholder-slate-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
            </div>
          )}
        </div>

        {/* DATA SCREEN SWITCHBOARD */}

        {/* TAB A: ORDER FULFILLMENT LIST */}
        {activeTab === "orders" && (
          <div className="space-y-5" id="admin-orders-deck">
            {filteredOrders.length === 0 ? (
              <div className="p-12 border border-slate-850 rounded-3xl bg-slate-900/20 text-center font-sans space-y-2">
                <HelpCircle className="h-10 w-10 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-400">No Orders cataloged matches your criteria.</p>
                <p className="text-xs text-slate-500">Wait for client COD bookings to hit the database!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {filteredOrders.map((order) => {
                  const itemsList = order.products || [];
                  const orderDateString = new Date(order.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                  });

                  // Status specific color badges
                  const getStatusBadge = (status: string) => {
                    const clean = (status || "").toLowerCase();
                    if (clean === "delivered") return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                    if (clean === "shipped") return "bg-sky-500/10 text-sky-400 border border-sky-500/20";
                    if (clean === "confirmed") return "bg-indigo-500/10 text-indigo-400 border border-indigo-501/20";
                    if (clean === "cancelled") return "bg-red-500/10 text-red-400 border border-red-500/20";
                    return "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse";
                  };

                  return (
                    <div 
                      key={order.id} 
                      className="rounded-2xl border border-slate-850 bg-slate-900 p-5 sm:p-6 space-y-5 focus-within:ring-1 focus-within:ring-indigo-500/40 transition"
                    >
                      {/* Sub header block */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-black text-indigo-400 uppercase tracking-tight">{order.id}</span>
                            <span className={`inline-flex text-[9px] font-black tracking-wide uppercase px-2 py-0.5 rounded-md ${getStatusBadge(order.status)}`}>
                              {order.status || "Pending"}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium">Logged on: {orderDateString} (Platform date)</p>
                        </div>

                        {/* Order status modification select */}
                        <div className="flex items-center space-x-2">
                          <label className="text-[10px] uppercase font-extrabold text-slate-450 tracking-wider">Modify COD state:</label>
                          <select
                            value={order.status || "Pending"}
                            disabled={statusUpdatingId === order.id}
                            onChange={(e) => changeOrderStatus(order.id, e.target.value)}
                            className="bg-slate-950 border border-slate-800 rounded-lg text-xs font-bold p-1.5 focus:ring-1 focus:ring-indigo-500 transition p-0 sm:pr-4 cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      {/* Middle breakdown info grids */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                        
                        {/* Parent Client metadata */}
                        <div className="space-y-2 border-b border-slate-800 md:border-b-0 pb-4 md:pb-0 md:border-r md:border-slate-800 pr-4 text-left">
                          <h4 className="text-[9px] font-extrabold uppercase tracking-widest text-[#a5b4fc]">1. Billing Credentials</h4>
                          <div className="space-y-1.5 leading-relaxed text-slate-300">
                            <p><span className="text-slate-450 text-slate-400">Name:</span> <strong className="text-white">{order.customerName}</strong></p>
                            <p><span className="text-slate-455 text-slate-400">WhatsApp:</span> <a href={`https://wa.me/880${order.whatsapp || order.whatsappNumber}`} target="_blank" className="font-semibold text-teal-400 hover:underline">+880{order.whatsapp || order.whatsappNumber}</a></p>
                            {order.phone && <p><span className="text-slate-400">Backup Phone:</span> {order.phone}</p>}
                            {order.email && <p><span className="text-slate-400">Email:</span> {order.email}</p>}
                          </div>
                        </div>

                        {/* Location address information */}
                        <div className="space-y-2 border-b border-slate-800 md:border-b-0 pb-4 md:pb-0 md:border-r md:border-slate-800 pr-4 text-left">
                          <h4 className="text-[9px] font-extrabold uppercase tracking-widest text-[#a5b4fc]">2. Delivery address Specs</h4>
                          <div className="space-y-1.5 leading-relaxed text-slate-300">
                            {order.area && <p><span className="text-slate-400">Area/Region Landmark:</span> <span className="font-semibold text-indigo-300">{order.area}</span></p>}
                            <p><span className="text-slate-400">Home Address:</span> <span className="text-slate-205">{order.address}</span></p>
                            {order.babyWeight ? (
                              <p><span className="text-slate-400">Baby's Weight:</span> <span className="font-semibold text-teal-300">{order.babyWeight}</span></p>
                            ) : order.age ? (
                              <p><span className="text-slate-400">Baby's Age:</span> {order.age} months</p>
                            ) : null}
                          </div>
                        </div>

                        {/* Sourced cart list */}
                        <div className="space-y-2 text-left">
                          <h4 className="text-[9px] font-extrabold uppercase tracking-widest text-[#a5b4fc]">3. Selected Diaper specs</h4>
                          <div className="space-y-2">
                            <table className="w-full text-[11px] text-slate-300">
                              <tbody>
                                {itemsList.map((item: any, idx: number) => (
                                  <tr key={idx} className="border-b border-slate-850 last:border-b-0">
                                    <td className="py-1 select-all pr-1 font-semibold text-slate-200">
                                      {item.brand} - {item.productName || item.name}
                                    </td>
                                    <td className="py-1 text-center font-mono w-10 text-slate-400">Size: {item.size}</td>
                                    <td className="py-1 text-right font-semibold text-indigo-300 w-12">x{item.quantity}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                      </div>

                      {/* Accounting breakdown metrics footer block */}
                      <div className="p-3 bg-slate-950 rounded-xl flex flex-wrap items-center justify-between text-xs font-semibold gap-3">
                        <div className="flex gap-4">
                          <p><span className="text-slate-450 text-slate-400">Items Subtotal:</span> <span className="font-mono text-slate-250">৳{order.subtotal}</span></p>
                          <p><span className="text-slate-450 text-slate-400">SCC Sourcing Delivery:</span> <span className="font-mono text-slate-250">৳{order.deliveryCharge}</span></p>
                        </div>
                        <p className="text-indigo-400 text-sm font-black">
                          Total COD Due: <span className="font-mono text-white text-base font-extrabold">৳{order.total} BDT</span>
                        </p>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB B: DIAPER CATALOG STOCK CONTROL VIEW */}
        {activeTab === "products" && (
          <div className="space-y-5" id="admin-products-deck">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <div className="space-y-1">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider">Operational Inventory Lists</h3>
                <p className="text-[11px] text-slate-450 font-mono">Mapped catalog quantity: {filteredProducts.length}</p>
              </div>
              <button
                onClick={handlePromptAdd}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 font-bold text-[10px] text-white uppercase tracking-wider rounded-xl shadow-md transition cursor-pointer"
              >
                + Add New Product
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
              {filteredProducts.map((p) => (
                <div 
                  key={p.id}
                  className="rounded-2xl border border-slate-850 bg-slate-900 p-4.5 flex gap-4 transition-all duration-300 hover:border-slate-800 relative overflow-hidden"
                >
                  <div className="w-16 h-16 rounded-xl bg-slate-950 overflow-hidden shrink-0 flex items-center justify-center p-1.5 border border-slate-850">
                    <img 
                      src={p.image} 
                      alt={p.name} 
                      className="w-full h-full object-contain filter brightness-95" 
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5 leading-none">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#a5b4fc]">{p.brand}</span>
                    <h4 className="text-xs font-extrabold text-white truncate pr-14 leading-none">{p.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">Style: {p.system || "Pant Style"} • Size {p.size} ({p.weightRange})</p>
                    <div className="flex flex-col gap-1 py-0.5">
                      <p className="text-[11px] text-slate-400">Retail MRP: <span className="font-mono text-white font-bold">৳{p.price} BDT</span></p>
                      <p className="text-[11px] text-slate-400">Wholesale: <span className="font-mono text-indigo-300 font-bold">৳{p.wholesalePrice || 0} BDT</span></p>
                    </div>

                    {/* Stock switch & Edit/Delete actions */}
                    <div className="pt-2 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className={`inline-flex items-center text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm ${p.inStock ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                          {p.inStock ? "In Stock" : "Out of Stock"}
                        </span>
                        <button
                          onClick={() => toggleProductStock(p.id, p.inStock)}
                          disabled={stockUpdatingId === p.id}
                          className={`px-2 py-1 text-[9px] font-extrabold rounded-md leading-none border transition cursor-pointer ${p.inStock ? "border-amber-900/40 bg-amber-950/20 hover:bg-amber-950/40 text-amber-400" : "border-emerald-900/40 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-400"}`}
                        >
                          {stockUpdatingId === p.id ? "Changing..." : p.inStock ? "Set Out Of Stock" : "Set In Stock"}
                        </button>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 border-t border-slate-850/60 pt-2">
                        <button
                          onClick={() => handlePromptEdit(p)}
                          className="px-2.5 py-1 text-[10px] font-bold text-slate-350 bg-slate-800 hover:bg-slate-750 rounded-md transition cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteProductItem(p.id)}
                          className="px-2.5 py-1 text-[10px] font-bold text-red-450 hover:bg-red-950/20 rounded-md text-red-400 transition cursor-pointer"
                        >
                          Erase
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Absolute item specifications labels */}
                  <div className="absolute top-4.5 right-4.5 text-[9px] uppercase tracking-wider font-extrabold text-slate-500">
                    {p.packQty} packs
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB C: CUSTOMER TESTIMONIAL MODERATION DECK */}
        {activeTab === "reviews" && (
          <div className="space-y-5" id="admin-reviews-deck">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider font-sans">Approved Testimonials Feed moderations</h3>
              <p className="text-[11px] text-slate-450 font-mono">Discovered parent reviews: {reviews.length}</p>
            </div>

            {reviews.length === 0 ? (
              <div className="p-12 border border-slate-850 rounded-3xl bg-slate-900/20 text-center font-sans space-y-2">
                <HelpCircle className="h-10 w-10 text-slate-605 text-slate-500 mx-auto" />
                <p className="text-sm font-bold text-slate-400">Your moderation registry is empty.</p>
                <p className="text-xs text-slate-500 font-sans">Seed testimonies on storefront load or let visitors write reviews.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 text-left">
                {reviews.map((r) => (
                  <div 
                    key={r.id}
                    className="p-5 border border-slate-850 bg-slate-900 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition hover:border-slate-800"
                  >
                    <div className="space-y-2.5 flex-1 text-left">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 bg-sky-950 text-sky-400 rounded-full flex items-center justify-center font-bold font-sans text-xs uppercase text-slate-200">
                          {r.name?.slice(0, 2) || "PA"}
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-white leading-none">{r.name || "Verified Parent"}</p>
                          <p className="text-[10px] text-slate-450 mt-1 leading-none">Located: {r.location || "Sylhet"} • Sourced: {r.purchasedBrand || "NeoCare"}</p>
                        </div>
                        <div className="flex bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-850 items-center gap-1">
                          {Array.from({ length: r.rating || 5 }).map((_, i) => (
                            <Star key={i} className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs italic text-slate-350 text-slate-300 leading-relaxed font-sans font-medium">
                        "{r.comment || r.review || "No review content"}"
                      </p>
                    </div>

                    {/* Operational action toggles */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] tracking-wide uppercase font-black ${r.approved ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"}`}>
                        {r.approved ? "Approved" : "Pending moderation"}
                      </span>

                      {!r.approved && (
                        <button
                          onClick={() => approveReviewItem(r.id)}
                          disabled={reviewUpdatingId === r.id}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[10px] font-bold text-white transition cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve testimony</span>
                        </button>
                      )}

                      <button
                        onClick={() => deleteReviewItem(r.id)}
                        disabled={reviewUpdatingId === r.id}
                        className="px-3 py-1.5 rounded-xl bg-slate-850 hover:bg-red-950/40 text-slate-400 hover:text-red-400 text-[10px] font-bold transition cursor-pointer"
                      >
                        Erase
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* --- ADD/EDIT PRODUCT MODAL (STEP 4.3 SPECIFICATION) --- */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs font-sans overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl my-8 text-left">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-slate-850 flex items-center justify-between bg-slate-950/40">
              <h3 className="text-sm font-black uppercase text-white tracking-wider flex items-center gap-2">
                <Database className="h-4 w-4 text-indigo-400" />
                <span>{editingProduct ? "Edit Diaper Model Specifications" : "Register New Diaper Inventory"}</span>
              </h3>
              <button 
                onClick={() => setShowProductModal(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer text-xs uppercase font-bold"
              >
                ✕ Close
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 text-xs font-sans">
              
              {/* Row 1: Brand & Name */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-450 text-slate-400">Diaper Brand</label>
                  <select 
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="NeoCare">NeoCare</option>
                    <option value="Supermagic">Supermagic</option>
                    <option value="Chu Chu">Chu Chu</option>
                    <option value="Huggies">Huggies</option>
                    <option value="Pampers">Pampers</option>
                    <option value="MamyPoko">MamyPoko</option>
                    <option value="Avigo">Avigo</option>
                    <option value="BabySec">BabySec</option>
                    <option value="Twinkle">Twinkle</option>
                    <option value="Kidz">Kidz</option>
                    <option value="Nipnap">Nipnap</option>
                    <option value="Basundhara">Basundhara</option>
                    <option value="Smarty">Smarty</option>
                    <option value="Other">Other (Custom Brand Name...)</option>
                  </select>
                  {prodBrand === "Other" && (
                    <input 
                      type="text" 
                      value={prodCustomBrand}
                      onChange={(e) => setProdCustomBrand(e.target.value)}
                      placeholder="Type custom brand name..." 
                      className="w-full mt-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                      required
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Product Name</label>
                  <input 
                    type="text" 
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. Gold Pant Diaper" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Row 2: System Style (Tape/Pant) & Size selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Diaper System / Style</label>
                  <select 
                    value={prodSystem}
                    onChange={(e) => setProdSystem(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                  >
                    <option value="Pant Style">Pant Style (Pants)</option>
                    <option value="Belt Style">Belt Style (Tape)</option>
                    <option value="Other">Other (Custom Style/Type...)</option>
                  </select>
                  {prodSystem === "Other" && (
                    <input 
                      type="text" 
                      value={prodCustomSystem}
                      onChange={(e) => setProdCustomSystem(e.target.value)}
                      placeholder="Type custom style category..." 
                      className="w-full mt-1.5 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
                      required
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Diaper Size</label>
                  <select 
                    value={prodSize}
                    onChange={(e) => setProdSize(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                  >
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                    <option value="XXXL">XXXL</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Weight range & Pack piece qty */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Weight range (e.g. 7 - 12 kg)</label>
                  <input 
                    type="text" 
                    value={prodWeightRange}
                    onChange={(e) => setProdWeightRange(e.target.value)}
                    placeholder="e.g. 7 - 12 kg" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Packs Pieces Qty (e.g. 48)</label>
                  <input 
                    type="number" 
                    value={prodPackQty}
                    onChange={(e) => setProdPackQty(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                    min={1}
                    required
                  />
                </div>
              </div>

              {/* Row 4: Retail MRP Price & Wholesale Purchase Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Retail MRP Price (৳ BDT)</label>
                  <input 
                    type="number" 
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                    min={0}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase text-slate-400">Wholesale Purchase Price (৳ BDT)</label>
                  <input 
                    type="number" 
                    value={prodWholesalePrice}
                    onChange={(e) => setProdWholesalePrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                    min={0}
                    required
                  />
                </div>
              </div>

              {/* Row 5: Image Sourcing URL with Dual-Upload Area */}
              <div className="space-y-2">
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Product Image System</label>
                
                {/* Drag-and-drop file container */}
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border border-dashed rounded-2xl p-4 text-center transition-all duration-200 flex flex-col items-center justify-center relative cursor-pointer ${
                    isDragging 
                      ? "border-indigo-500 bg-indigo-950/20 shadow-lg shadow-indigo-500/15" 
                      : "border-slate-800 bg-slate-950/50 hover:border-slate-700 hover:bg-slate-950/85"
                  }`}
                  onClick={() => document.getElementById("admin-image-file-input")?.click()}
                >
                  <input 
                    id="admin-image-file-input"
                    type="file" 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleImageFileChange(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />

                  {prodImage ? (
                    <div className="flex flex-col items-center space-y-2">
                      <div className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950 p-1">
                        <img 
                          src={prodImage} 
                          alt="Diaper spec preview" 
                          referrerPolicy="no-referrer"
                          className="h-24 w-24 object-contain rounded-lg bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setProdImage("");
                          }}
                          className="absolute -top-1 -right-1 bg-red-650 hover:bg-red-600 bg-red-500 text-white rounded-full p-1 shadow-lg cursor-pointer transition transform hover:scale-110"
                          title="Remove image"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 break-all select-all font-semibold max-w-[280px] truncate px-2">
                        {prodImage.startsWith("data:") ? "✓ Compressed Base64 Image Encoded" : `URL: ${prodImage}`}
                      </p>
                    </div>
                  ) : (
                    <div className="py-2 flex flex-col items-center space-y-1.5">
                      <div className="p-2.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400">
                        <Upload className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200">Drag & drop product picture here</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">or click to browse from local files</p>
                      </div>
                    </div>
                  )}

                  {/* Progress Line */}
                  {uploadProgress !== null && (
                    <div className="absolute inset-x-4 bottom-2 space-y-1 bg-slate-950/80 p-1 rounded-lg">
                      <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="text-[9px] font-bold text-indigo-400 font-mono tracking-widest uppercase">
                        Encoding Image: {uploadProgress}%
                      </p>
                    </div>
                  )}
                </div>

                {uploadError && (
                  <p className="text-[10px] text-red-400 font-bold flex items-center gap-1 leading-none mt-1">
                    <AlertCircle className="h-3 w-3" />
                    <span>{uploadError}</span>
                  </p>
                )}

                {/* Manual override input support */}
                <div className="space-y-1">
                  <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Or Enter Image Sourcing URL link manually
                  </span>
                  <input 
                    type="text" 
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..." 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono break-all focus:ring-2 focus:ring-indigo-500/25 transition"
                    required
                  />
                </div>
              </div>

              {/* Row 6: Verification Status */}
              <div className="space-y-1">
                <label className="block text-[10px] font-extrabold uppercase text-slate-400">Verification Status Badge text</label>
                <select 
                  value={prodVerificationStatus}
                  onChange={(e) => setProdVerificationStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                >
                  <option value="Verified Original">Verified Original</option>
                  <option value="Authorized Import">Authorized Import</option>
                  <option value="Direct Distributor Sourced">Direct Distributor Sourced</option>
                </select>
              </div>

              {/* Form Bottom Recaps */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-850 bg-slate-950/20 px-6 py-4 -mx-6 -mb-6">
                <button 
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-350 hover:text-white transition font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={productCrudLoading}
                  className="px-5 py-2 rounded-xl bg-indigo-650 hover:bg-indigo-600 bg-indigo-600 text-white font-black uppercase tracking-wider transition cursor-pointer flex items-center gap-2"
                >
                  {productCrudLoading ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Diaper Specs</span>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
