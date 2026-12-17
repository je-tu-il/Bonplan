import React, { useState } from 'react';
import { BasketOptimizationResult, CombinedCumulDeal } from '../types';
import { Trash2, Plus, Minus, ArrowRight, Printer, Sparkles, ShoppingBag, Store, CheckSquare, Check } from 'lucide-react';
import { triggerConfetti } from '../utils/confetti';
import { ProductImage } from './ProductImage';

interface BasketOptimizerProps {
  basketItems: Array<{ deal: CombinedCumulDeal; quantity: number }>;
  optimizationResult: BasketOptimizationResult | null;
  onUpdateQuantity: (dealId: string, delta: number) => void;
  onRemoveItem: (dealId: string) => void;
  onClearBasket: () => void;
  onOpenDeal: (deal: CombinedCumulDeal) => void;
  onContinueShopping: () => void;
}

export const BasketOptimizer: React.FC<BasketOptimizerProps> = ({
  basketItems,
  optimizationResult,
  onUpdateQuantity,
  onRemoveItem,
  onClearBasket,
  onOpenDeal,
  onContinueShopping,
}) => {
  const [validated, setValidated] = useState(false);

  if (basketItems.length === 0) {
    return (
      <div className="text-center py-16 sm:py-20 bg-[#111827] border border-slate-800 rounded-3xl p-8 max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-2xl bg-[#0B1120] border border-slate-800 flex items-center justify-center mx-auto mb-4 text-emerald-400">
          <ShoppingBag className="w-9 h-9" aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl font-bold text-white mb-2">Votre Panier Malin est vide</h1>
        <p className="text-sm text-slate-400 mb-6 leading-relaxed">
          Ajoutez des produits cumulant promotions magasin, bons papier et remboursements mobiles pour voir la réduction globale s’appliquer !
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="min-h-[44px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm transition-colors inline-flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Explorer les Pépites</span>
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const celebrate = () => {
    triggerConfetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.5 },
    });
    setValidated(true);
    setTimeout(() => setValidated(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header and clear */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6 text-emerald-400" aria-hidden="true" />
            <span>Optimiseur de Panier & Liste de Courses</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Calcul en direct de tous vos cumuls de réductions et répartition par magasin.
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-slate-300" aria-hidden="true" />
            <span>Imprimer la Liste</span>
          </button>

          <button
            type="button"
            onClick={onClearBasket}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 text-xs font-semibold transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Vider</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Basket items */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Articles sélectionnés ({basketItems.length})
            </h2>
            <button
              type="button"
              onClick={onContinueShopping}
              className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold hover:underline py-1 print:hidden"
            >
              + Ajouter d&apos;autres produits
            </button>
          </div>

          <div className="space-y-3">
            {basketItems.map(({ deal, quantity }) => (
              <div
                key={deal.id}
                className="bg-[#111827] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenDeal(deal)}
                  aria-label={`Ouvrir les détails de ${deal.title}`}
                  className="flex items-center gap-3.5 text-left group flex-1 min-w-0 rounded-xl focus-visible:outline-none"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#0B1120] border border-slate-800 flex-shrink-0">
                    <ProductImage
                      src={deal.imageUrl}
                      alt={deal.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-150"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {deal.store}
                      </span>
                      {deal.isProfitable && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-400 text-slate-950">
                          Bénéfice
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-sm font-bold text-white truncate group-hover:text-emerald-300 transition-colors">
                      {deal.title}
                    </h3>
                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-1 tabular-nums">
                      <span>Prix magasin :</span>
                      <span className="line-through">{deal.basePrice.toFixed(2)} €</span>
                      <ArrowRight className="w-3 h-3 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      <span className="text-emerald-400 font-bold">
                        {deal.netPrice < 0
                          ? `+${Math.abs(deal.netPrice).toFixed(2)} € (gain)`
                          : `${deal.netPrice.toFixed(2)} €`}
                      </span>
                    </div>
                  </div>
                </button>

                {/* Quantity and removal */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800 print:hidden">
                  <div className="flex items-center bg-[#0B1120] rounded-xl border border-slate-700 p-1">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(deal.id, -1)}
                      aria-label={`Diminuer la quantité de ${deal.title}`}
                      className="w-8 h-8 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-3 text-xs font-bold text-white tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(deal.id, 1)}
                      aria-label={`Augmenter la quantité de ${deal.title}`}
                      className="w-8 h-8 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(deal.id)}
                    aria-label={`Supprimer ${deal.title} du panier`}
                    className="w-10 h-10 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Breakdown by store */}
          {optimizationResult && Object.keys(optimizationResult.breakdownByStore).length > 0 && (
            <div className="pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Répartition de vos courses par supermarché</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(optimizationResult.breakdownByStore).map(([storeName, data]) => (
                  <div
                    key={storeName}
                    className="bg-[#111827] border border-slate-800 rounded-xl p-3.5 text-xs tabular-nums"
                  >
                    <div className="font-bold text-white mb-1.5 flex items-center justify-between">
                      <span>{storeName}</span>
                      <span className="text-slate-400 font-medium">{data.itemsCount} article(s)</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Valeur rayons :</span>
                      <span>{data.basePrice.toFixed(2)} €</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-400 font-bold mt-1">
                      <span>Coût final estimé :</span>
                      <span>
                        {data.finalCost < 0
                          ? `+${Math.abs(data.finalCost).toFixed(2)} € (gain)`
                          : `${data.finalCost.toFixed(2)} €`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column: Optimization Summary Card */}
        <div className="lg:col-span-5 space-y-6">
          {optimizationResult && (
            <div className="sticky top-24 bg-[#111827] border border-emerald-500/35 rounded-3xl p-6 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                  Bilan Financier Global
                </span>
                <h2 className="font-display text-xl font-extrabold text-white tabular-nums">
                  Économie Totale : -{optimizationResult.savingsPercentage}%
                </h2>
              </div>

              {/* Financial Breakdown */}
              <div className="space-y-3 text-sm border-t border-b border-slate-800 py-4 tabular-nums">
                <div className="flex items-center justify-between text-slate-300">
                  <span>Total affiché en rayon :</span>
                  <span className="text-white font-semibold">{optimizationResult.totalBasePrice.toFixed(2)} €</span>
                </div>

                <div className="flex items-center justify-between text-sky-300">
                  <span>Remises magasin &amp; cagnottes :</span>
                  <span className="font-bold">-{optimizationResult.totalStoreDiscounts.toFixed(2)} €</span>
                </div>

                <div className="flex items-center justify-between text-amber-300">
                  <span>Bons de réduction papier :</span>
                  <span className="font-bold">-{optimizationResult.totalCoupons.toFixed(2)} €</span>
                </div>

                <div className="flex items-center justify-between text-emerald-300">
                  <span>Remboursements mobile (cash) :</span>
                  <span className="font-bold">-{optimizationResult.totalCashbacks.toFixed(2)} €</span>
                </div>

                <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-300">À payer en caisse (avant virement) :</span>
                  <span className="text-xs font-bold text-white">
                    {optimizationResult.totalNetToPay.toFixed(2)} €
                  </span>
                </div>
              </div>

              {/* Final net result */}
              <div className="bg-[#0B1120] rounded-2xl p-4 border border-emerald-500/30 text-center tabular-nums">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Coût réel net après tous remboursements
                </span>
                <div
                  className={`font-display text-3xl font-extrabold ${
                    optimizationResult.totalFinalCost < 0 ? 'text-emerald-400' : 'text-white'
                  }`}
                >
                  {optimizationResult.totalFinalCost < 0
                    ? `+${Math.abs(optimizationResult.totalFinalCost).toFixed(2)} € de GAIN`
                    : `${optimizationResult.totalFinalCost.toFixed(2)} €`}
                </div>
                <div className="text-xs text-emerald-400 font-bold mt-1">
                  Vous économisez {optimizationResult.totalGain.toFixed(2)} € au total !
                </div>
              </div>

              {/* Action plan checklist */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Feuille de route pour vos courses</span>
                </h3>

                <div className="space-y-2 text-xs">
                  {optimizationResult.checklist.map((c) => (
                    <div key={c.step} className="bg-[#0B1120] p-3 rounded-xl border border-slate-800">
                      <div className="font-bold text-slate-100 mb-1 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          Étape {c.step} : {c.action}
                        </span>
                        {c.badge && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700 font-semibold">
                            {c.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-400 whitespace-pre-line leading-relaxed">{c.tip}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={celebrate}
                className="min-h-[46px] w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm transition-colors duration-150 flex items-center justify-center gap-2 print:hidden"
              >
                {validated ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Panier Malin Validé !</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 fill-slate-950" aria-hidden="true" />
                    <span>Valider Mon Panier Malin</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
