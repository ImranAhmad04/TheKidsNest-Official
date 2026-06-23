/**
 * @file /src/components/WhyChooseUs.tsx
 * @purpose Renders a clean marketing grid detailing the top 5 distinct parent care trust guarantees.
 * @why Solidifies user confidence, emphasizing affordability, delivery ease, and the Cash on Delivery standard.
 * @interaction Visual-only.
 */

import { ShieldCheck, Tags, Sparkles, Award, WalletCards } from "lucide-react";

/**
 * UX Reasoning:
 * Breaking down features into asymmetric grid elements creates high-quality design pacing.
 * Highlighting BDT currency limits and authentic imports builds local familiarity.
 * Soft sky/teal/amber color motifs reflect clean infant hygiene vibes.
 */
export default function WhyChooseUs() {
  
  const reasons = [
    {
      icon: ShieldCheck,
      title: "100% Genuine Imports",
      desc: "Our diapers are imported directly from authorized global suppliers. No counterfeits, no cheap gray-market clones that trigger baby skin rashes. Rest easy.",
      gradient: "from-sky-500/10 to-teal-500/5",
      iconColor: "text-sky-500 dark:text-sky-450"
    },
    {
      icon: Tags,
      title: "Competitive Pricing",
      desc: "By cutting out middle-man wholesalers, we bring elite brands like Huggies and Chu Chu at prices that fit parent budget plans across Bangladesh.",
      gradient: "from-teal-500/10 to-emerald-500/5",
      iconColor: "text-teal-500 dark:text-teal-450"
    },
    {
      icon: Sparkles,
      title: "Same Day to 48 hour delivery",
      desc: "Diaper emergencies are real! We deliver within 24 hours inside Sylhet SCC (flat 50 BDT ship fee) and guarantee 24-48h nationwide shipping.",
      gradient: "from-amber-500/10 to-orange-500/5",
      iconColor: "text-amber-500 dark:text-amber-440"
    },
    {
      icon: Award,
      title: "13+ Certified Brands",
      desc: "From Chu Chu dry sheets to Avonee organic pullups, we provide absolute choice across all 13 primary diaper brands sold in the Asian market.",
      gradient: "from-indigo-500/10 to-violet-500/5",
      iconColor: "text-indigo-500 dark:text-indigo-400"
    },
    {
      icon: WalletCards,
      title: "100% Cash On Delivery",
      desc: "Avoid complex mobile banking transfers or credit card security hassles. Order comfortably, inspect the items at your door, and pay cash only upon satisfaction.",
      gradient: "from-pink-500/10 to-rose-500/5",
      iconColor: "text-pink-500 dark:text-pink-400"
    }
  ];

  return (
    <section className="py-24 bg-white dark:bg-slate-950 transition-colors duration-300 relative overflow-hidden" id="why-choose-us">
      {/* Decorative vector background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0ea5e905_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e905_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* UPPER ANCHOR */}
        <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
          <span className="font-sans text-xs font-black uppercase tracking-widest text-sky-500">
            Engineered For Trust
          </span>
          <h2 className="font-sans text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" id="why-title">
            Why Parents Choose <span className="bg-gradient-to-r from-sky-500 to-teal-500 bg-clip-text text-transparent dark:from-sky-400 dark:to-teal-400">TheKidsNest</span>
          </h2>
          <p className="font-sans text-base text-slate-500 dark:text-slate-400">
            We are redefining child-care logistics in Bangladesh, focusing on original imports, transparent cash handling, and flat-rate pricing.
          </p>
        </div>

        {/* 5-GRID BENTO LAYOUT COLLATERAL */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-8" id="why-grid-container">
          
          {/* Item 1 (Wide Bento Card) */}
          <div className="md:col-span-3 flex flex-col justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-4 text-left">
              <div className="p-3 rounded-2xl bg-sky-100/50 text-sky-600 inline-flex dark:bg-sky-500/10 dark:text-sky-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-slate-900 dark:text-white">
                {reasons[0].title}
              </h3>
              <p className="font-sans text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {reasons[0].desc}
              </p>
            </div>
            <div className="mt-8 border-t border-slate-200/50 pt-4 flex items-center justify-between text-xs font-semibold text-slate-400 dark:border-slate-800">
              <span>Authorized Distributor Sourced</span>
              <span className="text-sky-500 dark:text-sky-400">100% Safety Standard</span>
            </div>
          </div>

          {/* Item 2 (Standard Size Grid Card) */}
          <div className="md:col-span-3 flex flex-col justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-4 text-left">
              <div className="p-3 rounded-2xl bg-teal-100/50 text-teal-600 inline-flex dark:bg-teal-500/10 dark:text-teal-400">
                <Tags className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-xl font-bold text-slate-900 dark:text-white">
                {reasons[1].title}
              </h3>
              <p className="font-sans text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {reasons[1].desc}
              </p>
            </div>
            <div className="mt-8 border-t border-slate-200/50 pt-4 flex items-center justify-between text-xs font-semibold text-slate-400 dark:border-slate-800">
              <span>No Retail Middlemen</span>
              <span className="text-teal-500 dark:text-teal-400">Best BDT Rates</span>
            </div>
          </div>

          {/* Item 3 (Asymmetric Triple Grid Spacing - Delivery focus) */}
          <div className="md:col-span-2 flex flex-col justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-4 text-left">
              <div className="p-3 rounded-2xl bg-amber-100/50 text-amber-600 inline-flex dark:bg-amber-500/10 dark:text-amber-400">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-lg font-bold text-slate-900 dark:text-white">
                {reasons[2].title}
              </h3>
              <p className="font-sans text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                {reasons[2].desc}
              </p>
            </div>
          </div>

          {/* Item 4 (Asymmetric Triple Grid Spacing - Brands focus) */}
          <div className="md:col-span-2 flex flex-col justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-4 text-left">
              <div className="p-3 rounded-2xl bg-indigo-100/50 text-indigo-600 inline-flex dark:bg-indigo-500/10 dark:text-indigo-400">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-lg font-bold text-slate-900 dark:text-white">
                {reasons[3].title}
              </h3>
              <p className="font-sans text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                {reasons[3].desc}
              </p>
            </div>
          </div>

          {/* Item 5 (Asymmetric Triple Grid Spacing - COD payment) */}
          <div className="md:col-span-2 flex flex-col justify-between rounded-3xl border border-slate-100 bg-slate-50/50 p-8 hover:shadow-xl hover:border-slate-200 transition-all duration-300 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="space-y-4 text-left">
              <div className="p-3 rounded-2xl bg-pink-100/50 text-pink-600 inline-flex dark:bg-pink-500/10 dark:text-pink-400">
                <WalletCards className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-lg font-bold text-slate-900 dark:text-white">
                {reasons[4].title}
              </h3>
              <p className="font-sans text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
                {reasons[4].desc}
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
