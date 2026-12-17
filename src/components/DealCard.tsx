import React from 'react';
import { CombinedCumulDeal } from '../types';
import { Sparkles, Plus, Check, ArrowRight, Store, FileText, Smartphone } from 'lucide-react';
import { triggerConfetti } from '../utils/confetti';
import { ProductImage } from './ProductImage';

interface DealCardProps {
  deal: CombinedCumulDeal;
  isInBasket: boolean;
  onToggleBasket: (deal: CombinedCumulDeal) => void;
  onOpenDetails: (deal: CombinedCumulDeal) => void;
}

export const DealCard: React.FC<DealCardProps> = ({
  deal,
  isInBasket,
  onToggleBasket,
  onOpenDetails,
}) => {
  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleBasket(deal);
    if (!isInBasket && deal.isProfitable) {
      triggerConfetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      });
    }
  };

  const getStoreBadgeColor = (store: string) => {
    if (store.includes('Carrefour')) return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    if (store.includes('Leclerc')) return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    if (store.includes('Intermarché')) return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    return 'bg-violet-500/15 text-violet-300 border-violet-500/30';
  };

  return (
    <article className="group bg-[#111827] hover:bg-[#172033] border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 transition-colors duration-150 flex flex-col justify-between">
      {/* Clickable Card Body */}
      <button
        type="button"
        onClick={() => onOpenDetails(deal)}
        aria-label={`Voir la recette du cumul pour ${deal.title}`}
        className="text-left w-full flex-1 flex flex-col rounded-xl focus-visible:outline-none"
      >
        {/* Top badges */}
        <div className="flex items-center justify-between gap-2 mb-3 w-full">
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStoreBadgeColor(deal.store)}`}>
            {deal.store}
          </span>

          {deal.isProfitable ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 tabular-nums">
              <Sparkles className="w-3 h-3 fill-slate-950" aria-hidden="true" />
              +{deal.profitAmount.toFixed(2)} € BÉNÉFICE
            </span>
          ) : deal.isFree ? (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">
              100% GRATUIT
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-slate-700 tabular-nums">
              -{deal.discountPercent}%
            </span>
          )}
        </div>

        {/* Image and title */}
        <div className="flex gap-3.5 mb-3 w-full">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#0B1120] border border-slate-800 flex-shrink-0 relative">
            <ProductImage
              src={deal.imageUrl}
              alt={deal.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5 truncate">
              {deal.brand} &bull; {deal.category}
            </span>
            <h3 className="font-display text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors duration-150">
              {deal.title}
            </h3>
            <div className="text-[11px] text-slate-400 mt-1">
              EAN : <span className="font-mono text-slate-300">{deal.ean}</span>
            </div>
          </div>
        </div>

        {/* Cumul stack preview */}
        <div className="w-full space-y-1.5 my-3 bg-[#0B1120] rounded-xl p-2.5 border border-slate-800 text-[11px]">
          {deal.storeDiscount && (
            <div className="flex items-center justify-between gap-2 text-slate-300">
              <span className="flex items-center gap-1.5 truncate text-slate-300">
                <Store className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{deal.storeDiscount.source}</span>
              </span>
              <span className="font-bold text-emerald-400 flex-shrink-0 tabular-nums">
                -{deal.storeDiscount.amount.toFixed(2)} €
              </span>
            </div>
          )}

          {deal.coupons.map((c, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2 text-slate-300">
              <span className="flex items-center gap-1.5 truncate text-slate-300">
                <FileText className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{c.sourceName}</span>
              </span>
              <span className="font-bold text-emerald-400 flex-shrink-0 tabular-nums">
                -{c.amount.toFixed(2)} €
              </span>
            </div>
          ))}

          {deal.cashbacks.map((cb, idx) => (
            <div key={idx} className="flex items-center justify-between gap-2 text-slate-300">
              <span className="flex items-center gap-1.5 truncate text-slate-300">
                <Smartphone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{cb.sourceName}</span>
              </span>
              <span className="font-bold text-emerald-400 flex-shrink-0 tabular-nums">
                -{cb.amount.toFixed(2)} €
              </span>
            </div>
          ))}
        </div>
      </button>

      {/* Bottom Pricing & Actions */}
      <div className="pt-3 border-t border-slate-800">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="text-[10px] text-slate-400 block">Prix magasin</span>
            <span className="text-xs text-slate-400 line-through tabular-nums">
              {deal.basePrice.toFixed(2)} €
            </span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-medium">Prix final net</span>
            <span
              className={`font-display text-base font-extrabold tabular-nums ${
                deal.isProfitable
                  ? 'text-emerald-400'
                  : deal.isFree
                  ? 'text-amber-300'
                  : 'text-white'
              }`}
            >
              {deal.netPrice < 0
                ? `+${Math.abs(deal.netPrice).toFixed(2)} € (gain)`
                : `${deal.netPrice.toFixed(2)} €`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onOpenDetails(deal)}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors duration-150 flex items-center justify-center gap-1.5"
          >
            <span>La Recette</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleAdd}
            aria-pressed={isInBasket}
            className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-extrabold transition-colors duration-150 flex items-center justify-center gap-1.5 ${
              isInBasket
                ? 'bg-emerald-400 text-slate-950 border border-emerald-300'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/35'
            }`}
          >
            {isInBasket ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ajouté</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Au Panier</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
