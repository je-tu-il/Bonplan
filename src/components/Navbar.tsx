import React from 'react';
import { ShoppingBag, Sparkles, BookOpen, Smartphone, RefreshCw, Barcode } from 'lucide-react';

interface NavbarProps {
  activeTab: 'deals' | 'basket' | 'apps' | 'guide' | 'scrapers';
  setActiveTab: (tab: 'deals' | 'basket' | 'apps' | 'guide' | 'scrapers') => void;
  basketCount: number;
  openBarcodeModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  basketCount,
  openBarcodeModal
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            onClick={() => setActiveTab('deals')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-white">Opti<span className="text-emerald-400">Deal</span></span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">Nelson Edition</span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Agrégateur de cumuls & courses rémunérées</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <button
              onClick={() => setActiveTab('deals')}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'deals'
                  ? 'bg-slate-800 text-emerald-400 font-semibold shadow-inner'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Bons Plans & Pépites
            </button>

            <button
              onClick={() => setActiveTab('apps')}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'apps'
                  ? 'bg-slate-800 text-emerald-400 font-semibold shadow-inner'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Smartphone className="w-4 h-4 text-sky-400" />
              Les 10 Apps
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'guide'
                  ? 'bg-slate-800 text-emerald-400 font-semibold shadow-inner'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              Méthode Cumul
            </button>

            <button
              onClick={() => setActiveTab('scrapers')}
              className={`px-3.5 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'scrapers'
                  ? 'bg-slate-800 text-emerald-400 font-semibold shadow-inner'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <RefreshCw className="w-4 h-4 text-violet-400" />
              Scraping & Sources
            </button>
          </nav>

          {/* Action buttons (Barcode & Basket) */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={openBarcodeModal}
              title="Scanner ou tester un code-barres EAN"
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 hover:border-slate-600 transition-all flex items-center gap-2 text-xs font-semibold"
            >
              <Barcode className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Scanner EAN</span>
            </button>

            <button
              onClick={() => setActiveTab('basket')}
              className={`relative px-3.5 py-2 rounded-xl transition-all flex items-center gap-2.5 font-semibold text-sm ${
                activeTab === 'basket'
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Mon Panier</span>
              {basketCount > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                  activeTab === 'basket' ? 'bg-slate-950 text-emerald-400' : 'bg-emerald-500 text-slate-950'
                }`}>
                  {basketCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav bottom bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-800 bg-slate-950/90 py-2 px-2 text-xs">
        <button
          onClick={() => setActiveTab('deals')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'deals' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
        >
          <Sparkles className="w-4 h-4" />
          Pépites
        </button>
        <button
          onClick={() => setActiveTab('apps')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'apps' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
        >
          <Smartphone className="w-4 h-4" />
          Les 10 Apps
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'guide' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
        >
          <BookOpen className="w-4 h-4" />
          Guide
        </button>
        <button
          onClick={() => setActiveTab('scrapers')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'scrapers' ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}
        >
          <RefreshCw className="w-4 h-4" />
          Sources
        </button>
      </div>
    </header>
  );
};
