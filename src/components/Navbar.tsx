import React from 'react';
import { ShoppingBag, Sparkles, BookOpen, Smartphone, RefreshCw, Barcode } from 'lucide-react';

interface NavbarProps {
  activeTab: 'deals' | 'basket' | 'apps' | 'guide' | 'scrapers';
  setActiveTab: (tab: 'deals' | 'basket' | 'apps' | 'guide' | 'scrapers') => void;
  basketCount: number;
  openBarcodeModal: () => void;
}

const NAV_ITEMS: Array<{
  id: 'deals' | 'apps' | 'guide' | 'scrapers';
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}> = [
  { id: 'deals', label: 'Bons Plans & Pépites', mobileLabel: 'Pépites', icon: Sparkles, iconColor: 'text-emerald-400' },
  { id: 'apps', label: 'Les Apps', mobileLabel: 'Apps', icon: Smartphone, iconColor: 'text-sky-400' },
  { id: 'guide', label: 'Méthode Cumul', mobileLabel: 'Guide', icon: BookOpen, iconColor: 'text-amber-400' },
  { id: 'scrapers', label: 'Scraping & Sources', mobileLabel: 'Sources', icon: RefreshCw, iconColor: 'text-violet-400' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  basketCount,
  openBarcodeModal,
}) => {
  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-3">
            {/* Logo */}
            <button
              type="button"
              onClick={() => setActiveTab('deals')}
              aria-label="OptiDeal - Retour à l'accueil des bons plans"
              className="flex items-center gap-3 text-left group rounded-xl py-1 pr-2 transition-colors focus-visible:outline-none"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black transition-transform duration-150 group-hover:scale-105 flex-shrink-0">
                <Sparkles className="w-5 h-5 text-slate-950" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl font-extrabold tracking-tight text-white">
                    Opti<span className="text-emerald-400">Deal</span>
                  </span>
                  <span className="hidden xs:inline-block text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    Nelson Edition
                  </span>
                </div>
                <p className="text-xs text-slate-400 hidden sm:block truncate">
                  Agrégateur de cumuls & courses rémunérées
                </p>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-1 text-sm font-semibold">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl transition-colors duration-150 flex items-center gap-2 ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'text-slate-300 border border-transparent hover:text-white hover:bg-slate-800/80'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : item.iconColor}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Action buttons (Barcode & Basket) */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={openBarcodeModal}
                aria-label="Scanner ou tester un code-barres EAN"
                title="Scanner ou tester un code-barres EAN"
                className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-0 px-2.5 sm:px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 hover:border-slate-600 transition-colors duration-150 flex items-center justify-center gap-2 text-xs font-bold"
              >
                <Barcode className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="hidden sm:inline">Scanner EAN</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('basket')}
                aria-current={activeTab === 'basket' ? 'page' : undefined}
                aria-label={`Mon Panier (${basketCount} article${basketCount > 1 ? 's' : ''})`}
                className={`min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-xl transition-colors duration-150 flex items-center gap-2 font-bold text-sm ${
                  activeTab === 'basket'
                    ? 'bg-emerald-400 text-slate-950 border border-emerald-300'
                    : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/25'
                }`}
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Mon Panier</span>
                {basketCount > 0 && (
                  <span
                    className={`tabular-nums px-2 py-0.5 rounded-full text-xs font-extrabold ${
                      activeTab === 'basket'
                        ? 'bg-slate-950 text-emerald-300'
                        : 'bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {basketCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile bottom thumb-friendly navigation bar */}
      <nav
        aria-label="Navigation mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-800 bg-[#0F172A]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
