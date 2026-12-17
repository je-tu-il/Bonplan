import React from 'react';
import { Flame, TrendingUp, ShieldCheck, ShoppingCart, ArrowRight, Tag } from 'lucide-react';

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
  onOpenGuide,
}) => {
  return (
    <section
      aria-labelledby="hero-heading"
      className="bonplan-hero relative overflow-hidden rounded-3xl p-5 sm:p-8 mb-8"
    >
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left copy & actions */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-4">
            <Tag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Arbitrage Supermarché & Cashback</span>
          </div>

          <h1 id="hero-heading" className="font-display font-extrabold text-white mb-3">
            Comparez vos offres de courses
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed mb-6">
            Retrouvez les prix estimés après cumul des remises magasin, bons de réduction papier et remboursements mobiles.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onFilterProfitable}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm transition-colors duration-150 flex items-center gap-2"
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Voir les {profitableCount} Pépites Bénéficiaires</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-600/80 font-semibold text-sm transition-colors duration-150 flex items-center gap-2"
            >
              <span>Comprendre la méthode</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right metrics cards */}
        <div className="bonplan-benefits lg:col-span-5 xl:col-span-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl p-4 border flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-300 mb-2 gap-2">
              <span className="text-xs font-semibold">100% Remboursés</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" aria-hidden="true" />
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-emerald-400 tabular-nums">
                {freeCount} deals
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Gratuits ou rentables</div>
            </div>
          </div>

          <div className="rounded-2xl p-4 border flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-300 mb-2 gap-2">
              <span className="text-xs font-semibold">Bénéficiaires</span>
              <TrendingUp className="w-4 h-4 text-amber-400 flex-shrink-0" aria-hidden="true" />
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-amber-400 tabular-nums">
                {profitableCount} produits
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Gain net en euros</div>
            </div>
          </div>

          <div className="col-span-2 rounded-2xl p-4 border flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-0.5">
                Économies Détectées
              </span>
              <div className="font-display text-xl sm:text-2xl font-extrabold text-white tabular-nums">
                {totalPossibleSavings.toFixed(2)} €{' '}
                <span className="font-sans text-xs font-medium text-slate-400">sur le panier type</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
