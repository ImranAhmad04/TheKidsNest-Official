/**
 * @file /src/components/Hero.tsx
 * @purpose Renders the main entry point hero showcase sector.
 * @why Establishes the brand promise 'Care Begins Here' and drives instant engagement through strong call-to-actions.
 * @interaction Smooth-scrolls to brands grid and simulated catalog of diapers.
 */

import { motion } from "motion/react";
import { CheckCircle, ArrowRight, ShieldCheck, Truck, Sparkles } from "lucide-react";

/**
 * UX Reasoning:
 * Twin-column configurations balance textual information and visual triggers.
 * Staggered spring animations reinforce high-end elegance without slowing down rendering.
 * Icons with tooltips reassure users of core store features immediately.
 */
export default function Hero() {
  
  // Smooth scroll callback to target section
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({
        top: topOffset,
        behavior: "smooth"
      });
    }
  };

  return (
    <section 
      id="home"
      className="relative overflow-hidden bg-radial from-sky-50/50 via-white to-white py-16 sm:py-24 dark:from-slate-900/40 dark:via-slate-950 dark:to-slate-950 transition-colors duration-300"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          
          {/* LEFT CONTENT COLUMN */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            
            {/* SUBTLE HIGHLIGHT SHIELD */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-1.5 font-sans text-xs font-semibold tracking-wide text-sky-700 dark:bg-sky-500/10 dark:text-sky-400"
              id="hero-shield"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Premium Baby Care Hub in Bangladesh</span>
            </motion.div>

            {/* HEADINGS */}
            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y:  0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-sans text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white"
                id="hero-title"
              >
                Care Begins <span className="bg-gradient-to-r from-sky-500 to-teal-500 bg-clip-text text-transparent dark:from-sky-400 dark:to-teal-400">Here</span>
              </motion.h1>
              
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mx-auto lg:mx-0 max-w-xl font-sans text-lg text-slate-600 leading-relaxed dark:text-slate-350"
                id="hero-subtitle"
              >
                Shop trusted diaper brands with fast delivery across Bangladesh. Flat shipping rates inside Sylhet SCC and Cash On Delivery guaranteed.
              </motion.p>
            </div>

            {/* TRUST CRITERIAS (BULLET POINTS) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="grid grid-cols-2 gap-4 max-w-md mx-auto lg:mx-0 text-left"
              id="hero-trust-bullets"
            >
              {[
                "Genuine Products",
                "Cash On Delivery",
                "Fast Delivery",
                "Trusted Brands"
              ].map((bullet, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <CheckCircle className="h-5 w-5 text-teal-500 flex-shrink-0 dark:text-teal-400" />
                  <span className="font-sans text-sm font-semibold text-slate-700 dark:text-slate-350">{bullet}</span>
                </div>
              ))}
            </motion.div>

            {/* ACTION TRIGGERS */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4"
              id="hero-cta-group"
            >
              <button
                onClick={() => scrollToSection("products")}
                className="group flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-7 py-3.5 font-sans text-base font-bold text-white shadow-xl shadow-sky-500/25 hover:bg-sky-600 hover:shadow-sky-500/35 transition-all duration-200 active:scale-98 cursor-pointer"
                id="btn-hero-shop"
              >
                <span>Shop Diapers</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={() => scrollToSection("brands")}
                className="flex items-center justify-center rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-800/80 px-7 py-3.5 font-sans text-base font-bold text-slate-700 dark:text-white transition-all cursor-pointer"
                id="btn-hero-brands"
              >
                Browse Brands
              </button>
            </motion.div>
          </div>

          {/* RIGHT HERO ILLUSTRATION COLUMN */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-5 relative"
            id="hero-graphic"
          >
            {/* AMBIENT GLOW BEHIND GRAPHIC */}
            <div className="absolute inset-0 bg-radial from-sky-300/20 to-transparent blur-3xl rounded-full dark:from-sky-500/10 pointer-events-none" />

            {/* ARTWORK SHELL */}
            <div className="relative mx-auto max-w-md lg:max-w-none overflow-hidden rounded-3xl border border-slate-100 bg-white p-4 shadow-2xl dark:border-slate-800/60 dark:bg-slate-900 transition-colors">
              
              {/* IMAGE ELEMENT (SUBSTITUTED BY THE PREMIUM SVG ARTWORK FOR RELIABILITY) */}
              <div className="aspect-[4/3] sm:aspect-square w-full rounded-2xl bg-sky-50/50 flex flex-col items-center justify-center p-6 text-center dark:bg-slate-950/60 relative overflow-hidden">
                
                {/* SVG ILLUSTRATION ARTWORK: "Mother in Hijab Gently holding a sleeping baby inside a safe starlit nest outline" */}
                <svg
                  viewBox="0 0 400 400"
                  className="w-full max-h-[280px] text-sky-500 dark:text-sky-400"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Decorative background vectors */}
                  <circle cx="200" cy="200" r="140" fill="url(#nestGlow)" />
                  <path d="M110,290 C120,330 280,330 290,290" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 6" opacity="0.4" />
                  
                  {/* Nest representation */}
                  <path d="M70,250 Q200,290 330,250 Q310,320 200,320 Q90,320 70,250 Z" fill="url(#nestColor)" opacity="0.15" />
                  <path d="M50,260 Q200,310 350,260" stroke="#14B8A6" strokeWidth="4" strokeLinecap="round" opacity="0.3" />
                  <path d="M60,270 Q200,320 340,270" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
                  
                  {/* Hijab Silhouette */}
                  <path
                    d="M160,110 C140,110 130,130 135,170 C140,210 160,250 160,270 C175,270 200,275 210,250 C215,230 200,210 200,195 C200,180 205,170 190,160 C180,150 170,110 160,110 Z"
                    fill="currentColor"
                    opacity="0.8"
                  />
                  
                  {/* Baby in Blanket Silhoutte */}
                  <path
                    d="M170,205 C155,200 145,215 150,230 C155,245 180,260 200,250 C210,240 205,225 190,220 C180,215 180,210 170,205 Z"
                    fill="#14B8A6"
                    opacity="0.85"
                  />
                  {/* Sleeping baby head */}
                  <circle cx="162" cy="214" r="11" fill="#FDD1C3" />
                  <path d="M158,216 Q161,219 164,216" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M159,212 C161,211 163,212 165,214" stroke="#475569" strokeWidth="1" strokeLinecap="round" />
                  
                  {/* Mother face visible contour */}
                  <path d="M165,145 C165,145 170,165 182,168 C190,170 195,160 195,155 C190,140 180,140 170,141" fill="#FFDFC4" />
                  <path d="M174,152 Q177,155 180,152" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />

                  {/* Gentle Floating Hearts */}
                  <path d="M250,130 Q255,120 260,130 T270,130 Q270,140 260,148 Q250,140 250,130 Z" fill="#EF4444" opacity="0.75" />
                  <path d="M90,180 Q93,172 97,180 T104,180 Q104,188 97,194 Q90,188 90,180 Z" fill="#F59E0B" opacity="0.65" />

                  {/* Gradient definitions */}
                  <defs>
                    <radialGradient id="nestGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="nestColor" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#0EA5E9" />
                      <stop offset="100%" stopColor="#14B8A6" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* IMAGE META LABEL */}
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-teal-600 block mb-1.5 dark:text-teal-400">
                  Mother & Baby Care
                </span>
                <p className="font-sans text-xs text-slate-500 font-medium max-w-[280px] dark:text-slate-400">
                  Visual Placeholder: Modern mother holding sleeping baby in a secure environment.
                </p>
              </div>
            </div>

            {/* FLOATING CHIP: FAST DELIVERY */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-4 -left-4 flex items-center gap-2.5 rounded-2xl bg-white p-3.5 shadow-xl border border-slate-100 dark:border-slate-800 dark:bg-slate-900"
              id="hero-floating-badge"
            >
              <div className="rounded-xl bg-teal-500/10 p-2 text-teal-600 dark:text-teal-400">
                <Truck className="h-5 w-5" />
              </div>
              <div className="text-left">
                <span className="block font-sans text-xs font-bold text-slate-900 dark:text-white">Sylhet Express</span>
                <span className="block font-sans text-[10px] text-slate-500 dark:text-slate-400">24 Hour Delivery SCC</span>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
