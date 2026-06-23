/**
 * @file /src/components/BrandGrid.tsx
 * @purpose Renders the grid block of 13 certified diaper manufacturers in Bangladesh.
 * @why Lets parents filter or browse products directly associated with their trusted household brand.
 * @interaction Display-only in Phase 1, ready to coordinate with active catalog searches in Phase 2.
 */

import { motion } from "motion/react";
import { useState } from "react";
import { MOCK_BRANDS } from "../data/mockData";
import { Shield, Sparkles } from "lucide-react";

/**
 * UX Reasoning:
 * Interactive scaling cards with elegant background transitions provide reassuring feedback.
 * Soft pastel coloring invokes safe baby care associations.
 */
export default function BrandGrid() {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  
  // Custom colors for brand fallback illustrations to keep them gorgeous
  const colors = [
    { bg: "bg-sky-50 dark:bg-sky-500/10", border: "border-sky-100 dark:border-sky-500/20", text: "text-sky-600 dark:text-sky-400" },
    { bg: "bg-teal-50 dark:bg-teal-500/10", border: "border-teal-100 dark:border-teal-500/20", text: "text-teal-600 dark:text-teal-400" },
    { bg: "bg-amber-50 dark:bg-amber-500/10", border: "border-amber-100 dark:border-amber-500/20", text: "text-amber-600 dark:text-amber-400" },
    { bg: "bg-rose-50 dark:bg-rose-500/10", border: "border-rose-100 dark:border-rose-500/20", text: "text-rose-600 dark:text-rose-450" },
    { bg: "bg-violet-50 dark:bg-violet-500/10", border: "border-violet-100 dark:border-violet-500/20", text: "text-violet-600 dark:text-violet-400" },
    { bg: "bg-emerald-50 dark:bg-emerald-500/10", border: "border-emerald-100 dark:border-emerald-500/20", text: "text-emerald-600 dark:text-emerald-400" }
  ];

  return (
    <section id="brands" className="py-20 bg-white dark:bg-slate-950 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* HEADER SECTION */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-55/10 text-teal-600 text-xs font-semibold uppercase tracking-wider dark:bg-teal-500/10 dark:text-teal-400">
            <Shield className="h-3 w-3" />
            <span>100% Authorized Products</span>
          </div>
          
          <h2 className="font-sans text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" id="brands-title">
            Shop by Diaper <span className="text-sky-500 dark:text-sky-450">Brand</span>
          </h2>
          
          <p className="font-sans text-base text-slate-500 dark:text-slate-400">
            Click on any of our 13 trusted manufacturer partners serving Bangladeshi parents. We import directly to ensure diaper authenticity.
          </p>
        </div>

        {/* 13 BRANDS RESPONSIVE GRID Layout */}
        <div 
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6" 
          id="brands-grid-container"
        >
          {MOCK_BRANDS.map((brand, idx) => {
            // Cyclical styling assignment for visual diversity
            const style = colors[idx % colors.length];
            // Grab the first two letters of the brand name for high-fidelity fallback emblem
            const initials = brand.name.slice(0, 2).toUpperCase();

            return (
              <motion.div
                key={brand.name}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-5 text-center shadow-xs transition-colors duration-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/50"
              >
                {/* DECORATIVE HOVER BG GLIP */}
                <div className="absolute inset-0 bg-linear-to-b from-transparent to-slate-50/30 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none dark:to-slate-900/20" />

                {/* HIGH FIDELITY BRAND LOGO IMAGE OR VECTOR EMBLEM FALLBACK */}
                <div className="flex justify-center mb-4">
                  <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${style.bg} ${style.border} border-2 transition-transform duration-300 group-hover:rotate-3 shadow-inner overflow-hidden bg-white dark:bg-slate-800`}>
                    {brand.logoUrl && !brokenImages[brand.name] ? (
                      <img
                        src={brand.logoUrl}
                        alt={brand.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-110"
                        onError={() => {
                          setBrokenImages((prev) => ({ ...prev, [brand.name]: true }));
                        }}
                      />
                    ) : (
                      <span className={`font-sans text-lg font-black tracking-tight ${style.text}`}>
                        {initials}
                      </span>
                    )}
                  </div>
                </div>

                {/* BRAND DETAIL METADATA */}
                <div className="space-y-1 relative z-10">
                  <h3 className="font-sans text-sm font-bold text-slate-900 group-hover:text-sky-500 transition-colors dark:text-white dark:group-hover:text-sky-400">
                    {brand.name}
                  </h3>
                  <p className="font-sans text-[10.5px] leading-tight text-slate-400 dark:text-slate-500 group-hover:text-slate-500 transition-colors">
                    {brand.tagline}
                  </p>
                </div>

                {/* VISUAL POPUP LINK CARD */}
                <div className="mt-3 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 text-sky-500 dark:text-sky-400 text-[10px] font-bold tracking-wider uppercase">
                  <span>Browse Products</span>
                  <Sparkles className="h-2.5 w-2.5" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
