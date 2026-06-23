/**
 * @file /src/components/Footer.tsx
 * @purpose Renders the highly professional ecommerce directory footer.
 * @why Houses legal safeguards, geographical footprints, contact handles, and navigation fallbacks.
 * @interaction Display-only indicators with smooth scroll loops.
 */

import { Phone, MapPin, Mail, MessageSquare, ShieldCheck, Heart } from "lucide-react";

/**
 * UX Reasoning:
 * Transparently stating flat delivery costs (50 BDT SCC / 130 BDT National) inside the footer reinforces core honesty,
 * which lowers checkout bounce rates.
 */
export default function Footer() {
  
  // Year calculation
  const currentYear = new Date().getFullYear();

  // Helper smooth scroll
  const handleScroll = (id: string) => {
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
    <footer className="border-t border-slate-200.5 bg-slate-900 pt-16 pb-8 text-slate-300 dark:border-slate-800 transition-colors" id="footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* UPPER MAIN GRID Layout */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-4" id="footer-main-grid">
          
          {/* COLUMN 1: Brand details and shipping flat-rate indicators */}
          <div className="space-y-5 text-left">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500 text-white font-sans text-lg font-extrabold pb-0.5">
                N
              </div>
              <span className="font-sans text-base font-extrabold tracking-tight text-white">
                TheKids<span className="text-sky-400">Nest</span>
              </span>
            </div>
            
            <p className="font-sans text-xs text-slate-400 leading-relaxed">
              Care Begins Here. Silky soft diapers, ultra absorbing pads, & trusted local deliveries for parents across Sylhet City and nationwide.
            </p>

            <div className="rounded-xl bg-slate-800 p-3.5 space-y-1.5 border border-slate-700/50">
              <span className="block font-sans text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                Cash On Delivery Only
              </span>
              <p className="font-sans text-[11px] text-slate-400 leading-normal">
                SCC Area: 50 BDT Ship Fee<br />
                Outside Sylhet: 130 BDT flat
              </p>
            </div>
          </div>

          {/* COLUMN 2: Quick navigation hubs */}
          <div className="space-y-4 text-left">
            <h3 className="font-sans text-xs font-bold text-white uppercase tracking-widest">
              Explore Nest
            </h3>
            <ul className="space-y-2.5 font-sans text-xs">
              {[
                { label: "Home Base", id: "home" },
                { label: "Partner Brands", id: "brands" },
                { label: "Product Pack Catalog", id: "products" },
                { label: "Parent Testimonials", id: "reviews" },
                { label: "FAQ Support", id: "faq" }
              ].map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => handleScroll(link.id)}
                    className="hover:text-sky-400 text-slate-400 transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3: Supported Brands spotlight */}
          <div className="space-y-4 text-left">
            <h3 className="font-sans text-xs font-bold text-white uppercase tracking-widest">
              Top Diapers
            </h3>
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              {[
                "Chu Chu",
                "Huggies",
                "Comfort Care",
                "Twinkle",
                "Supermom",
                "Avonee",
                "Mina",
                "NeoCare"
              ].map((brand) => (
                <span 
                  key={brand}
                  className="rounded-lg bg-slate-800 px-2.5 py-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  onClick={() => handleScroll("brands")}
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* COLUMN 4: Contact details */}
          <div className="space-y-4 text-left">
            <h3 className="font-sans text-xs font-bold text-white uppercase tracking-widest">
              Reach Support
            </h3>
            <ul className="space-y-3 font-sans text-xs">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-sky-400 flex-shrink-0" />
                <span className="text-slate-400">Sylhet City Corporation (SCC), Sylhet, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-teal-400 flex-shrink-0" />
                <span className="text-slate-400">+8801330862469</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span className="text-slate-400 truncate">thekidsnestbd@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="h-4 w-4 text-pink-400 flex-shrink-0" />
                <span className="text-slate-400 font-semibold text-teal-400">WhatsApp Dispatch Active</span>
              </li>
            </ul>
          </div>

        </div>

        {/* METAHUBS FOOTER BASE ROW */}
        <div className="mt-16 border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Copyright claims */}
          <div className="flex flex-col items-center md:items-start space-y-1.5 text-center md:text-left">
            <span className="font-sans text-xs text-slate-500">
              © {currentYear} TheKidsNest. All rights reserved across Bangladesh.
            </span>
            <span className="flex items-center gap-1 font-sans text-[10px] text-slate-600">
              Crafted for premium baby care & dry health protection <Heart className="h-2.5 w-2.5 text-rose-500 fill-rose-500" />
            </span>
          </div>

          {/* Secure Trust Stamp */}
          <div className="flex items-center gap-2 text-slate-500 border border-slate-800 rounded-xl px-3 py-1.5 bg-slate-900/50">
            <ShieldCheck className="h-4 w-4 text-teal-500" />
            <span className="font-sans text-[11px] font-bold tracking-wider uppercase text-slate-400">
              100% Secure Checkout Block
            </span>
          </div>

        </div>

      </div>
    </footer>
  );
}
