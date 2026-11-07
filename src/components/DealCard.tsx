import React from 'react';
import { CombinedCumulDeal } from '../types';
import { Sparkles, Plus, Check, ArrowRight, Store, FileText, Smartphone } from 'lucide-react';
import confetti from 'canvas-confetti';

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
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 }
      });
    }
  };

  const getStoreBadgeColor = (store: string) => {
    if (store.includes('Carrefour')) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
    if (store.includes('Leclerc')) return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
    if (store.includes('Intermarché')) return 'bg-red-500/10 text-red-400 border-red-500/20';
    return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
  };

  return (
    <div 
      onClick={() => onOpenDetails(deal)}
      className="group relative bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 hover:border-emerald-500/50 rounded-2xl p-4 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-950/30 flex flex-col justify-between cursor-pointer"
    >
      {/* Top badges */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStoreBadgeColor(deal.store)}`}>
            {deal.store}
          </span>

          {deal.isProfitable ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/30 animate-pulse">
              <Sparkles className="w-3 h-3 fill-slate-950" />
              +{deal.profitAmount.toFixed(2)} € BÉNÉFICE
            </span>
          ) : deal.isFree ? (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              100% GRATUIT
            </span>
          ) : (
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-700/80 text-emerald-400 border border-slate-600">
              -{deal.discountPercent}%
            </span>
          )}
        </div>

        {/* Image and title */}
        <div className="flex gap-3 mb-3">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0 relative">
            <img 
              src={deal.imageUrl} 
              alt={deal.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
              {deal.brand} • {deal.category}
            </span>
            <h3 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors">
              {deal.title}
            </h3>
            <div className="text-[11px] text-slate-400 mt-1">
              EAN: <span className="font-mono text-slate-300">{deal.ean}</span>
            </div>
          </div>
        </div>

        {/* Cumul stack preview */}
        <div className="space-y-1.5 my-3 bg-slate-900/60 rounded-xl p-2.5 border border-slate-700/50 text-[11px]">
          {deal.storeDiscount && (
            <div className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate text-slate-400">
                <Store className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                <span className="truncate">{deal.storeDiscount.source}</span>
              </span>
              <span className="font-semibold text-emerald-400 flex-shrink-0">-{deal.storeDiscount.amount.toFixed(2)} €</span>
            </div>
          )}

          {deal.coupons.map((c, idx) => (
            <div key={idx} className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate text-slate-400">
                <FileText className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span className="truncate">{c.sourceName}</span>
              </span>
              <span className="font-semibold text-emerald-400 flex-shrink-0">-{c.amount.toFixed(2)} €</span>
            </div>
          ))}

          {deal.cashbacks.map((cb, idx) => (
            <div key={idx} className="flex items-center justify-between text-slate-300">
              <span className="flex items-center gap-1.5 truncate text-slate-400">
                <Smartphone className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span className="truncate">{cb.sourceName}</span>
              </span>
              <span className="font-semibold text-emerald-400 flex-shrink-0">-{cb.amount.toFixed(2)} €</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Pricing & Actions */}
      <div className="pt-2 border-t border-slate-700/60">
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="text-[10px] text-slate-400 block">Prix magasin</span>
            <span className="text-xs text-slate-400 line-through">{deal.basePrice.toFixed(2)} €</span>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-medium">Prix final net</span>
            <span className={`text-base font-black ${
              deal.isProfitable ? 'text-emerald-400' : deal.isFree ? 'text-teal-400' : 'text-white'
            }`}>
              {deal.netPrice < 0 ? `+${Math.abs(deal.netPrice).toFixed(2)} € (gain)` : `${deal.netPrice.toFixed(2)} €`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(deal);
            }}
            className="px-3 py-2 rounded-xl bg-slate-700/70 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <span>La Recette</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </button>

          <button
            onClick={handleAdd}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              isInBasket
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {isInBasket ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Ajouté</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Au Panier</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
