/**
 * @file /src/components/FAQAccordion.tsx
 * @purpose Renders the interactive collapsible accordion system for frequently asked queries.
 * @why Empowers users to instantly clarify shipping costs, cash options, and diaper sizing guidelines independently.
 * @interaction Controlled by local React indexing state.
 */

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MOCK_FAQ_ITEMS } from "../data/mockData";
import { ChevronDown, HelpCircle } from "lucide-react";

/**
 * UX Reasoning:
 * Interactive expanding panels prevent cognitive overload by showing concise summaries on demand.
 * Staggered chevron rotation highlights active focal nodes immediately.
 */
export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  /**
   * Toggles the open state of accordion tabs.
   * @param id The string identifier of the selected item card.
   */
  const toggleItem = (id: string) => {
    setOpenIndex(openIndex === id ? null : id);
  };

  return (
    <section id="faq" className="py-24 bg-white dark:bg-slate-950 transition-colors duration-300">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        
        {/* SECTION CAP */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-55/10 text-sky-600 text-xs font-semibold uppercase tracking-wider dark:bg-sky-500/10 dark:text-sky-400">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Support Core</span>
          </div>
          
          <h2 className="font-sans text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" id="faq-title">
            Frequently Asked <span className="text-sky-500 dark:text-sky-450">Questions</span>
          </h2>
          
          <p className="font-sans text-base text-slate-500 dark:text-slate-400">
            Everything you need to know about our flat rates, WhatsApp confirmations, and sizing metrics.
          </p>
        </div>

        {/* ACCORDION SHELL */}
        <div className="space-y-4" id="faq-accordion-group">
          {MOCK_FAQ_ITEMS.map((item) => {
            const isOpen = openIndex === item.id;
            
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/40"
              >
                {/* TRIGGER HEADER ROW */}
                <button
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left focus:outline-none cursor-pointer"
                  aria-expanded={isOpen}
                  id={`btn-faq-${item.id}`}
                >
                  <span className="font-sans text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-500">
                    {item.question}
                  </span>
                  
                  {/* CHEVRON INDICATOR */}
                  <div className={`p-1.5 rounded-lg bg-slate-50 text-slate-500 transition-transform duration-200 dark:bg-slate-800 dark:text-slate-400 ${isOpen ? "rotate-180 bg-sky-55/10 text-sky-500 dark:bg-sky-500/10 dark:text-sky-400" : ""}`}>
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>

                {/* ANIMATED COLLAPSIBLE CONTENT BLOCK */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="border-t border-slate-100 bg-slate-50/50 p-5 sm:p-6 text-left dark:border-slate-800 dark:bg-slate-900/10">
                        <p className="font-sans text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
