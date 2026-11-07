import React from 'react';
import { BasketOptimizationResult, CombinedCumulDeal } from '../types';
import { Trash2, Plus, Minus, ArrowRight, Printer, Sparkles, ShoppingBag, Store, CheckSquare, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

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
  onContinueShopping
}) => {
  if (basketItems.length === 0) {
    return (
      <div className="text-center py-20 bg-slate-800/40 border border-slate-800 rounded-3xl p-8 max-w-xl mx-auto">
        <div className="w-20 h-20 rounded-3xl bg-slate-800 flex items-center justify-center mx-auto mb-4 text-emerald-400">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Votre Panier Malin est vide</h2>
        <p className="text-sm text-slate-400 mb-6">
          Ajoutez des produits cumulant promotions magasin, bons papier et remboursements mobiles pour voir la réduction globale s’appliquer !
        </p>
        <button
          onClick={onContinueShopping}
          className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all inline-flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Explorer les Pépites
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const celebrate = () => {
    confetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.5 }
    });
  };

  return (
    <div className="space-y-8">
      {/* Header and clear */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6 text-emerald-400" />
            Optimiseur de Panier & Liste de Courses
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Calcul en direct de tous vos cumuls de réductions et répartition par magasin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            <span>Imprimer la Liste</span>
          </button>

          <button
            onClick={onClearBasket}
            className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Vider</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Basket items */}
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Articles sélectionnés ({basketItems.length})</span>
            <button onClick={onContinueShopping} className="text-emerald-400 text-xs font-semibold hover:underline">
              + Ajouter d'autres produits
            </button>
          </h2>

          <div className="space-y-3">
            {basketItems.map(({ deal, quantity }) => (
              <div 
                key={deal.id}
                className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-600 transition-all"
              >
                <div 
                  onClick={() => onOpenDeal(deal)}
                  className="flex items-center gap-3 cursor-pointer group flex-1 min-w-0"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0">
                    <img 
                      src={deal.imageUrl} 
                      alt={deal.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                        {deal.store}
                      </span>
                      {deal.isProfitable && (
                        <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950">
                          Bénéfice
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white truncate group-hover:text-emerald-400 transition-colors">
                      {deal.title}
                    </h3>
                    <div className="text-xs text-slate-400">
                      Prix magasin: <span className="line-through">{deal.basePrice.toFixed(2)} €</span> ➔{' '}
                      <span className="text-emerald-400 font-bold">
                        {deal.netPrice < 0 ? `+${Math.abs(deal.netPrice).toFixed(2)} € (gain)` : `${deal.netPrice.toFixed(2)} €`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quantity and removal */}
                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700/60">
                  <div className="flex items-center bg-slate-900 rounded-xl border border-slate-700 p-1">
                    <button
                      onClick={() => onUpdateQuantity(deal.id, -1)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Diminuer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold text-white">{quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(deal.id, 1)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      title="Augmenter"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => onRemoveItem(deal.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Breakdown by store */}
          {optimizationResult && Object.keys(optimizationResult.breakdownByStore).length > 0 && (
            <div className="pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-400" />
                Répartition de vos courses par supermarché
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(optimizationResult.breakdownByStore).map(([storeName, data]) => (
                  <div key={storeName} className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3.5 text-xs">
                    <div className="font-bold text-white mb-1 flex items-center justify-between">
                      <span>{storeName}</span>
                      <span className="text-slate-400">{data.itemsCount} article(s)</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Valeur rayons :</span>
                      <span>{data.basePrice.toFixed(2)} €</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-400 font-semibold mt-1">
                      <span>Coût final estimé :</span>
                      <span>{data.finalCost < 0 ? `+${Math.abs(data.finalCost).toFixed(2)} € (gain)` : `${data.finalCost.toFixed(2)} €`}</span>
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
            <div className="sticky top-24 bg-gradient-to-b from-slate-800 to-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1">
                  Bilan Financier Global
                </span>
                <h3 className="text-xl font-extrabold text-white">
                  Économie Totale : -{optimizationResult.savingsPercentage}%
                </h3>
              </div>

              {/* Financial Breakdown */}
              <div className="space-y-3 text-sm border-t border-b border-slate-700/80 py-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Total affiché en rayon :</span>
                  <span className="text-white font-medium">{optimizationResult.totalBasePrice.toFixed(2)} €</span>
                </div>

                <div className="flex items-center justify-between text-blue-400">
                  <span>Remises magasin & cagnottes :</span>
                  <span className="font-semibold">-{optimizationResult.totalStoreDiscounts.toFixed(2)} €</span>
                </div>

                <div className="flex items-center justify-between text-amber-400">
                  <span>Bons de réduction papier :</span>
                  <span className="font-semibold">-{optimizationResult.totalCoupons.toFixed(2)} €</span>
                </div>

                <div className="flex items-center justify-between text-sky-400">
                  <span>Remboursements mobile (cash) :</span>
                  <span className="font-semibold">-{optimizationResult.totalCashbacks.toFixed(2)} €</span>
                </div>

                <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between">
                  <span className="text-xs text-slate-300">À payer en caisse (avant virement) :</span>
                  <span className="text-xs font-bold text-slate-200">
                    {optimizationResult.totalNetToPay.toFixed(2)} €
                  </span>
                </div>
              </div>

              {/* Final net result */}
              <div className="bg-slate-950/80 rounded-2xl p-4 border border-emerald-500/20 text-center">
                <span className="text-xs text-slate-400 block mb-1">COÛT RÉEL NET APRÈS TOUS REMBOURSEMENTS :</span>
                <div className={`text-3xl font-black ${
                  optimizationResult.totalFinalCost < 0 ? 'text-emerald-400' : 'text-white'
                }`}>
                  {optimizationResult.totalFinalCost < 0 
                    ? `+${Math.abs(optimizationResult.totalFinalCost).toFixed(2)} € de GAIN`
                    : `${optimizationResult.totalFinalCost.toFixed(2)} €`
                  }
                </div>
                <div className="text-xs text-emerald-400 font-semibold mt-1">
                  Vous économisez {optimizationResult.totalGain.toFixed(2)} € au total !
                </div>
              </div>

              {/* Action plan checklist */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                  Feuille de route pour vos courses
                </h4>

                <div className="space-y-2 text-xs">
                  {optimizationResult.checklist.map((c) => (
                    <div key={c.step} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                      <div className="font-bold text-slate-200 mb-1 flex items-center justify-between">
                        <span>Étape {c.step} : {c.action}</span>
                        {c.badge && (
                          <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-semibold">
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
                onClick={celebrate}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 fill-slate-950" />
                <span>Valider & Partager Mon Panier Malin</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
