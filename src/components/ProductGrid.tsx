/**
 * @file /src/components/ProductGrid.tsx
 * @purpose Renders the interactive catalog browsing block, including search indices, size filters, and brand matching tags.
 * @why Enables busy parents to isolate products by baby weight range, brand names, or specific packages within seconds.
 * @interaction Standard product grids call `addToCart` from `useCart()` and dynamically query `ProductService.getProducts()`.
 * 
 * DESIGN DECISIONS:
 * - Fluid grid adapts from 1 column on mobile up to 4 columns on desktop.
 * - Dynamic pill counters: Brand filter buttons display the exact number of matching diapers currently stocked.
 * - Integrated visual trust accents include certified security icons and "Verified Original" ribbons on every package.
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Star, ShoppingBag, ShieldCheck, HelpCircle, Eye, Smile } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { Product, DiaperSize } from "../types";
import { ProductService } from "../services/productService";

function DiaperPackVisual({ prod }: { prod: Product }) {
  // Determine if it is pants or tape
  const isTape = prod.name.toLowerCase().includes("belt") || 
                 prod.name.toLowerCase().includes("tape") || 
                 prod.system?.toLowerCase().includes("belt") || 
                 prod.system?.toLowerCase().includes("tape");
  
  const systemLabel = isTape ? "BELT / TAPE" : "PANT STYLE";
  
  // Custom brand styling configs
  const b = prod.brand.toLowerCase();
  let themeColorHex = "#4f46e5";
  let dotColor = "bg-indigo-300";
  let bagSubText = "Smart Dry Comfort";

  if (b.includes("supermom")) {
    themeColorHex = "#06b6d4";
    dotColor = "bg-sky-300";
    bagSubText = "Magic Airflow Ventilation";
  } else if (b.includes("avonee")) {
    themeColorHex = "#d97706";
    dotColor = "bg-amber-300";
    bagSubText = "Premium Organic Cotton Softness";
  } else if (b.includes("comfort care")) {
    themeColorHex = "#8b5cf6";
    dotColor = "bg-purple-300";
    bagSubText = "Double Leak Security";
  } else if (b.includes("twinkle")) {
    themeColorHex = "#f97316";
    dotColor = "bg-orange-300";
    bagSubText = "Flexible Freedom Stretch";
  } else if (b.includes("mina")) {
    themeColorHex = "#db2777";
    dotColor = "bg-rose-300";
    bagSubText = "Gentle Tummy Comfort";
  } else if (b.includes("chuchu") || b.includes("chu chu")) {
    themeColorHex = "#10b981";
    dotColor = "bg-emerald-300";
    bagSubText = "Japanese Active Tech Core";
  } else if (b.includes("neocare") || b.includes("neo care")) {
    themeColorHex = "#3b82f6";
    dotColor = "bg-blue-300";
    bagSubText = "Smart Liquid Absorption System";
  } else if (b.includes("huggies")) {
    themeColorHex = "#ef4444";
    dotColor = "bg-red-300";
    bagSubText = "Ultra Soft Protective Gathers";
  }

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-3 sm:p-4 rounded-xl text-white shadow-md overflow-hidden select-none group-hover:scale-[1.03] transition-transform duration-300" style={{ background: `linear-gradient(135deg, ${themeColorHex}dd, #111827)` }}>
      {/* Gloss reflection overlay sweep */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/10 pointer-events-none" />
      <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle,rgba(255,255,255,0.05)_0%,transparent_60%)] pointer-events-none" />

      {/* Package Header with brand logo and premium seal */}
      <div className="flex items-center justify-between w-full z-10">
        <div className="flex flex-col">
          <span className="text-[12px] font-black tracking-wider uppercase font-sans leading-none">
            {prod.brand}
          </span>
          <span className="text-[7px] font-extrabold text-white/70 tracking-widest uppercase font-mono mt-0.5">
            {systemLabel}
          </span>
        </div>
        {/* Brand Logo Stamp Image */}
        <div className="h-5.5 w-10 rounded-md bg-white p-0.5 flex items-center justify-center shadow-xs border border-white/25">
          <img 
            src={prod.image} 
            alt={prod.brand} 
            className="h-full w-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      {/* Package Center Artwork (A glowing white diaper vector illustration) */}
      <div className="relative flex-1 flex items-center justify-center my-0.5 z-10">
        {/* Soft radial glow behind diaper */}
        <div className="absolute h-16 w-16 rounded-full bg-white/5 blur-lg" />
        
        <svg 
          viewBox="0 0 100 100" 
          className="w-14 h-14 text-white/90 drop-shadow-md transform group-hover:-translate-y-0.5 transition-transform duration-300"
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Diaper vector contours */}
          <path d="M20,30 Q25,80 50,85 Q75,80 80,30 L72,32 Q65,65 50,68 Q35,65 28,32 Z" fill="white" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20,30 L28,32 Q35,18 50,18 Q65,18 72,32 L80,30 Q65,22 50,22 Q35,22 20,30 Z" fill="white" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          {/* Elastic gathers side markers */}
          <path d="M20,33 C15,48 23,65 35,76" stroke="white" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.6" />
          <path d="M80,33 C85,48 77,65 65,76" stroke="white" strokeWidth="1.5" strokeDasharray="2 3" opacity="0.6" />
          {/* Absorbing channel indicators */}
          <path d="M43,30 C43,45 42,60 48,65" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
          <path d="M57,30 C57,45 58,60 52,65" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
          {/* Sweet golden lock center badge */}
          <circle cx="50" cy="45" r="7" fill="#FBBF24" fillOpacity="0.9" />
          <path d="M48,46 L50,42 L52,46 Z" fill="white" />
        </svg>

        {/* Display Giant size letter in bottom-right of artwork */}
        <div className="absolute right-1 bottom-1 h-8 w-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 border-2 border-white flex items-center justify-center text-slate-950 font-black text-xs shadow-md shadow-amber-950/25 transform hover:scale-105 transition-transform">
          {prod.size}
        </div>
      </div>

      {/* Package Specs Footer */}
      <div className="border-t border-white/15 pt-1.5 z-10 flex flex-col space-y-0.5 mt-0.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase font-sans flex items-center space-x-1 tracking-wide">
            <span>{prod.packQty}</span>
            <span className="text-white/80 text-[8px] font-bold">PIECES</span>
          </span>
          <span className="text-[8.5px] font-extrabold px-1.5 py-0.2 rounded bg-white/10 tracking-tight text-white/95">
            {prod.weightRange}
          </span>
        </div>
        <div className="flex items-center space-x-1.5">
          <div className={`h-1.2 w-1.2 rounded-full ${dotColor}`} />
          <span className="text-[7px] font-semibold text-white/75 uppercase tracking-wider font-sans line-clamp-1">
            {bagSubText}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ProductGrid() {
  const { addToCart } = useCart();

  // Filter state indicators
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  
  // Storage matrices for active products list
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [brandsList, setBrandsList] = useState<{ name: string; count: number }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Hydrate all available options and products from mock services
  useEffect(() => {
    const fetchCatalog = async () => {
      setIsLoading(true);
      try {
        const rawProducts = await ProductService.getProducts({
          search: searchQuery,
          brand: selectedBrand,
          size: selectedSize
        });
        setProductsList(rawProducts);

        // Compute brand quantity stats dynamically from original collection
        const totalProducts = await ProductService.getProducts();
        const brandStats = totalProducts.reduce((acc: { [key: string]: number }, prod) => {
          acc[prod.brand] = (acc[prod.brand] || 0) + 1;
          return acc;
        }, {});

        const compiledBrands = Object.entries(brandStats).map(([name, count]) => ({
          name,
          count: count as number
        }));
        setBrandsList(compiledBrands);
      } catch (e) {
        console.error("Failed to load catalog data", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCatalog();
  }, [searchQuery, selectedBrand, selectedSize]);

  /**
   * Resets all filters back to store-wide defaults.
   */
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedBrand("");
    setSelectedSize("");
  };

  return (
    <section id="products" className="py-20 bg-slate-50/50 dark:bg-slate-900/10 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER BLOCK */}
        <div className="mb-12 text-center max-w-2xl mx-auto space-y-3">
          <span className="font-sans text-xs font-extrabold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Care Begins Here
          </span>
          <h2 className="font-sans text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl dark:text-white" id="productGrid-title">
            Explore Diaper <span className="text-indigo-600 dark:text-indigo-400">Collections</span>
          </h2>
          <p className="font-sans text-sm text-slate-500 dark:text-slate-450 leading-relaxed">
            Choose from 13 premium Bangladesh diaper brands. Filter by size or check the exact newborn weight range to match your baby's needs.
          </p>
        </div>

        {/* INTEGRATED INTERACTIVE FILTER PANEL */}
        <div id="filter-controls-panel" className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs mb-10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* 1. Real-time Search Box */}
            <div className="relative col-span-1 md:col-span-2">
              <label htmlFor="search-input" className="sr-only">Search diapers</label>
              <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
                <Search className="h-4 w-4" />
              </div>
              <input
                id="search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by diaper name, brand, features (e.g. tape, aloe, pants)..."
                className="w-full pl-10 pr-4 py-3 text-xs sm:text-sm border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition"
              />
            </div>

            {/* 2. Diaper Size Select Bubble */}
            <div className="relative">
              <label htmlFor="size-select" className="sr-only">Filter by size</label>
              <select
                id="size-select"
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="w-full px-4 py-3 text-xs sm:text-sm border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition cursor-pointer appearance-none"
              >
                <option value="">All Sizes (Newborn to Adult Packs)</option>
                <option value={DiaperSize.S}>Size S (Newborn - 5kg)</option>
                <option value={DiaperSize.M}>Size M (4 - 9kg)</option>
                <option value={DiaperSize.L}>Size L (7 - 12kg)</option>
                <option value={DiaperSize.XL}>Size XL (9 - 14kg)</option>
                <option value={DiaperSize.XXL}>Size XXL (12 - 17kg)</option>
                <option value={DiaperSize.XXXL}>Size XXXL (15kg+ Packs)</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <HelpCircle className="h-3.5 w-3.5" />
              </div>
            </div>

          </div>

          {/* 3. Horizontal Brands Bubble Slider */}
          <div className="space-y-2.5">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans block">
              Filter by Diaper Manufacturer ({brandsList.length} Brands Stocked)
            </span>
            <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 max-h-24 scrollbar-thin scrollbar-thumb-slate-205">
              <button
                onClick={() => setSelectedBrand("")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  selectedBrand === ""
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                All Brands
              </button>
              {brandsList.map((brand) => (
                <button
                  key={brand.name}
                  onClick={() => setSelectedBrand(brand.name)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer flex items-center space-x-1 ${
                    selectedBrand === brand.name
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                  }`}
                >
                  <span>{brand.name}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                    selectedBrand === brand.name ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-350"
                  }`}>
                    {brand.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Reset Filters Option indicators */}
          {(searchQuery || selectedBrand || selectedSize) && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Sorted and filtered down to <strong>{productsList.length}</strong> matching diaper pack configurations
              </span>
              <button
                onClick={handleResetFilters}
                className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* LOADING INDICATOR / GRID CONTROLLER */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-10 w-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
            <span className="text-xs text-slate-500 mt-3">Hydrating store products list...</span>
          </div>
        ) : productsList.length === 0 ? (
          /* Empty Search results views */
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-850 rounded-3xl max-w-lg mx-auto p-8 space-y-4">
            <div className="h-12 w-12 bg-indigo-50 dark:bg-indigo-950/20 rounded-full flex items-center justify-center mx-auto text-indigo-500">
              <Smile className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-850 dark:text-white">
              No matching diapers found
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              We couldn't locate any packs for "{searchQuery || selectedBrand || selectedSize}". Please verify sizing parameters or adjust your manufacturer filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition"
            >
              Show all diapers
            </button>
          </div>
        ) : (
          /* THE PRODUCT CATALOG GRID */
          <div 
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" 
            id="products-grid-container"
          >
            <AnimatePresence mode="popLayout">
              {productsList.map((prod) => (
                <motion.div
                  layout
                  key={prod.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:bg-slate-900 p-4 shadow-2xs hover:shadow-lg dark:hover:shadow-indigo-950/5 hover:border-slate-350 dark:border-slate-800 transition-all duration-300"
                >
                  
                  {/* Image container & Badges */}
                  <div className="relative aspect-square w-full rounded-xl bg-slate-50 dark:bg-slate-950/50 flex items-center justify-center overflow-hidden mb-4 border border-slate-100/50 dark:border-slate-850">
                    
                    {/* Visual state badges (e.g. Best Seller) */}
                    {prod.badgeLabel && (
                      <span className="absolute top-2.5 left-2.5 z-10 rounded-lg bg-indigo-600 px-2.5 py-1 font-sans text-[9px] font-bold text-white uppercase tracking-wider shadow-xs">
                        {prod.badgeLabel}
                      </span>
                    )}

                    {/* Highly trustworthy authenticity label */}
                    <span className="absolute bottom-2.5 left-2.5 z-10 rounded-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border border-slate-100 dark:border-slate-800 px-2 py-0.5 font-sans text-[8px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center space-x-1 shadow-2xs">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      <span>{prod.verificationStatus}</span>
                    </span>

                    {/* Stock Warning badge */}
                    {!prod.inStock && (
                      <span className="absolute top-2.5 right-2.5 z-10 rounded-lg bg-rose-500 px-2.5 py-1 font-sans text-[9px] font-bold text-white uppercase tracking-wider shadow-sm">
                        Sold Out
                      </span>
                    )}

                    {/* PRODUCT ARTWORK */}
                    <div className="w-[96%] h-[96%] flex items-center justify-center relative">
                      <DiaperPackVisual prod={prod} />
                    </div>

                    {/* Quick check hover highlight screen */}
                    <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                      <span className="rounded-xl bg-white/90 dark:bg-slate-905 dark:bg-slate-900 backdrop-blur-xs border dark:border-slate-800 px-3.5 py-1.5 font-sans text-[10px] font-bold text-slate-850 dark:text-white shadow-md transform translate-y-1 group-hover:translate-y-0 transition-transform flex items-center space-x-1">
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect Pack</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Metadata */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      
                      {/* Brand Title and Rating Column */}
                      <div className="flex items-center justify-between">
                        <span className="font-sans text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest leading-none">
                          {prod.brand}
                        </span>
                        <div className="flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/30 px-1.5 py-0.5">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                          <span className="font-mono text-[10px] font-bold text-amber-800 dark:text-amber-400">
                            {prod.rating}
                          </span>
                        </div>
                      </div>

                      {/* Display Product Name */}
                      <h3 className="font-sans text-[14px] font-bold text-slate-900 line-clamp-1 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {prod.name}
                      </h3>
                      
                      <p className="font-sans text-xs inline-block text-slate-500 line-clamp-2 dark:text-slate-400">
                        {prod.description}
                      </p>
                    </div>

                    {/* Diaper Sizes pills as per specification */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        Baby Weight: {prod.weightRange}
                      </span>
                      <span className="inline-flex items-center rounded-lg bg-indigo-50 dark:bg-indigo-950/20 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                        {prod.packQty} Pcs ({prod.size})
                      </span>
                    </div>

                    {/* Pricing index & Buy Call-to-action button */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100/60 dark:border-slate-800/40 mt-1">
                      <div className="flex flex-col">
                        <span className="font-sans text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">
                          Price (COD)
                        </span>
                        <span className="font-sans text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                          ৳{prod.price} <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">BDT</span>
                        </span>
                      </div>

                      <button
                        onClick={() => addToCart(prod)}
                        disabled={!prod.inStock}
                        className={`flex items-center justify-center space-x-1.5 rounded-xl py-2 px-4 font-sans text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                          prod.inStock
                            ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
                        }`}
                        id={`btn-cart-prod-${prod.id}`}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{prod.inStock ? "Add to Bag" : "Sold Out"}</span>
                      </button>
                    </div>
                  </div>

                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

      </div>
    </section>
  );
}
