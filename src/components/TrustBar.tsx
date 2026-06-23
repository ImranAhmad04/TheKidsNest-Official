/**
 * @file /src/components/TrustBar.tsx
 * @purpose Renders the trust indicators section with custom cards and icons immediately following the hero fold.
 * @why Resolves user anxieties surrounding counterfeit products, shipping windows, and transaction security.
 * @interaction Display-only reassuring framework.
 */

import { ShieldCheck, Coins, Waves, Award, MapPin } from "lucide-react";

/**
 * UX Reasoning:
 * Icons represent immediate visual shortcuts that users process 60,000x faster than raw text.
 * Using brand-aligned colors (#0EA5E9 and #14B8A6) retains aesthetic uniformity.
 */
export default function TrustBar() {
  
  const pillars = [
    {
      icon: ShieldCheck,
      title: "Genuine Products",
      desc: "100% original diapers direct from official brand distributors.",
      color: "text-sky-500 bg-sky-50 dark:bg-sky-500/10 dark:text-sky-400"
    },
    {
      icon: Coins,
      title: "Cash On Delivery",
      desc: "Zero prepayment required. Check original pack before paying.",
      color: "text-teal-500 bg-teal-50 dark:bg-teal-500/10 dark:text-teal-400"
    },
    {
      icon: Waves,
      title: "Same Day to 48 Hrs",
      desc: "Ultra quick logistics inside Sylhet and quick nationwide transit.",
      color: "text-amber-500 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400"
    },
    {
      icon: Award,
      title: "Trusted Brands",
      desc: "Supported by 13+ globally certified manufacturer partnerships.",
      color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:text-indigo-400"
    },
    {
      icon: MapPin,
      title: "All Bangladesh Cover",
      desc: "Doorstep delivery to both major cities & peripheral upazilas.",
      color: "text-pink-500 bg-pink-50 dark:bg-pink-500/10 dark:text-pink-400"
    }
  ];

  return (
    <div className="w-full border-y border-slate-100 bg-slate-50/50 py-10 dark:border-slate-800 dark:bg-slate-900/15" id="trust-bar">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5" id="trust-pillars-grid">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div 
                key={idx}
                className="flex flex-col items-center sm:items-start text-center sm:text-left gap-3.5 p-4 rounded-2xl bg-white border border-slate-50 hover:shadow-lg hover:border-slate-100 transition-all duration-300 dark:bg-slate-900 dark:border-slate-800/60 dark:hover:border-slate-700/60"
              >
                {/* ICON EMBLEM */}
                <div className={`p-3 rounded-xl ${pillar.color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5" />
                </div>

                {/* TEXT CONTAINER */}
                <div className="space-y-1">
                  <h3 className="font-sans text-sm font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="font-sans text-[11.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
