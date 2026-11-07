import React from 'react';
import { Flame, TrendingUp, ShieldCheck, ShoppingCart, ArrowRight } from 'lucide-react';

interface HeroBannerProps {
  profitableCount: number;
  freeCount: number;
  totalPossibleSavings: number;
  onFilterProfitable: () => void;
  onOpenGuide: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  profitableCount,
  freeCount,
  totalPossibleSavings,
  onFilterProfitable,
  onOpenGuide
}) => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800/90 via-slate-900 to-slate-950 border border-slate-700/60 p-6 sm:p-8 mb-8 shadow-2xl">
      {/* Background glow effects */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left text */}
        <div className="lg:col-span-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-4">
            <Flame className="w-3.5 h-3.5" />
            Méthode Cumul d'Applications (@nelson_mrq)
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-3">
            Ne payez plus vos courses : <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Cumulez les applications et faites-vous payer.
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed mb-6">
            OptiDeal centralise et croise en temps réel les promotions de catalogues (Carrefour, Leclerc, Intermarché), les bons de réduction à imprimer (Envie de Plus, MVEC) et les applications de cashback (Shopmium, Coupon Network, Quoty, Fidmarques).
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onFilterProfitable}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 hover:scale-[1.02]"
            >
              <Flame className="w-4 h-4" />
              Voir les {profitableCount} Pépites Bénéficiaires
            </button>

            <button
              onClick={onOpenGuide}
              className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition-all flex items-center gap-2"
            >
              Comprendre la méthode
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Right metrics card */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-3">
          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">100% Remboursés</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-400">{freeCount} deals</div>
              <div className="text-[11px] text-slate-400">Gratuits ou rentables</div>
            </div>
          </div>

          <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Bénéficiaires</span>
              <TrendingUp className="w-4 h-4 text-teal-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-teal-400">{profitableCount} produits</div>
              <div className="text-[11px] text-slate-400">Gain net en euros</div>
            </div>
          </div>

          <div className="col-span-2 bg-gradient-to-r from-emerald-950/40 to-slate-800/80 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-0.5">Économies Détectées</span>
              <div className="text-xl sm:text-2xl font-black text-white">{totalPossibleSavings.toFixed(2)} € <span className="text-xs font-normal text-slate-400">sur le panier type</span></div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
