import React, { useState, useEffect } from 'react';
import { CombinedCumulDeal } from '../types';
import { X, Check, Copy, ExternalLink, Sparkles, Store, FileText, Smartphone, ShoppingBag, AlertCircle } from 'lucide-react';
import { triggerConfetti } from '../utils/confetti';
import { ProductImage } from './ProductImage';

interface DealDetailModalProps {
  deal: CombinedCumulDeal | null;
  onClose: () => void;
  isInBasket: boolean;
  onToggleBasket: (deal: CombinedCumulDeal) => void;
}

export const DealDetailModal: React.FC<DealDetailModalProps> = ({
  deal,
  onClose,
  isInBasket,
  onToggleBasket,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!deal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deal, onClose]);

  if (!deal) return null;

  const handleCopyEan = () => {
    navigator.clipboard.writeText(deal.ean);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBasketAction = () => {
    onToggleBasket(deal);
    if (!isInBasket && deal.isProfitable) {
      triggerConfetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="deal-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-2xl bg-[#0F172A] border border-slate-700 rounded-3xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800 bg-[#0F172A] sticky top-0 z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
              {deal.store}
            </span>
            {deal.isProfitable && (
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 flex items-center gap-1 tabular-nums">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>BÉNÉFICIAIRE (+{deal.profitAmount.toFixed(2)} €)</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="min-w-[40px] min-h-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Product Header */}
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="w-full sm:w-28 h-28 rounded-2xl overflow-hidden bg-[#0B1120] border border-slate-800 flex-shrink-0">
              <ProductImage src={deal.imageUrl} alt={deal.title} className="w-full h-full object-cover" />
            </div>

            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {deal.brand} &bull; {deal.category}
              </span>
              <h2
                id="deal-modal-title"
                className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight mt-0.5"
              >
                {deal.title}
              </h2>

              {/* Barcode copy tool */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <div className="bg-[#0B1120] px-3 py-1.5 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 flex items-center gap-2">
                  <span className="text-slate-400">EAN:</span>
                  <span className="font-bold text-white">{deal.ean}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEan}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copié !' : 'Copier'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Financial Breakdown Card */}
          <div className="bg-[#0B1120] rounded-2xl p-4 sm:p-5 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Décomposition du cumul & Économies
            </h3>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-slate-300">
                <span>Prix de base magasin :</span>
                <span className="font-semibold text-white tabular-nums">{deal.basePrice.toFixed(2)} €</span>
              </div>

              {deal.storeDiscount && (
                <div className="flex items-center justify-between gap-2 text-sky-300 pl-2.5 border-l-2 border-sky-500/50">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Store className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {deal.storeDiscount.source} ({deal.storeDiscount.label})
                    </span>
                  </span>
                  <span className="font-bold tabular-nums flex-shrink-0">
                    -{deal.storeDiscount.amount.toFixed(2)} €
                  </span>
                </div>
              )}

              {deal.coupons.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 text-amber-300 pl-2.5 border-l-2 border-amber-500/50"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <FileText className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {c.sourceName} ({c.label})
                    </span>
                  </span>
                  <span className="font-bold tabular-nums flex-shrink-0">-{c.amount.toFixed(2)} €</span>
                </div>
              ))}

              {deal.cashbacks.map((cb, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 text-emerald-300 pl-2.5 border-l-2 border-emerald-500/50"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Smartphone className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {cb.sourceName} ({cb.label})
                    </span>
                  </span>
                  <span className="font-bold tabular-nums flex-shrink-0">-{cb.amount.toFixed(2)} €</span>
                </div>
              ))}

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">Bilan financier net :</span>
                  <span className="text-xs text-emerald-400 font-bold tabular-nums">
                    {deal.discountPercent}% d&apos;économies
                  </span>
                </div>
                <div className="text-right">
                  <div
                    className={`font-display text-xl font-extrabold tabular-nums ${
                      deal.isProfitable ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {deal.netPrice < 0
                      ? `+${Math.abs(deal.netPrice).toFixed(2)} € dans votre poche`
                      : `${deal.netPrice.toFixed(2)} €`}
                  </div>
                  <div className="text-[11px] text-slate-400 tabular-nums">
                    Total remboursé : {deal.totalDiscount.toFixed(2)} €
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chronological Steps */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>La Recette du Cumul Pas-à-Pas</span>
            </h3>

            <div className="space-y-3">
              {deal.steps.map((st) => (
                <div
                  key={st.step}
                  className="bg-[#111827] rounded-xl p-3.5 border border-slate-800 flex items-start gap-3"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5 tabular-nums">
                    {st.step}
                  </div>
                  <div className="flex-1 text-xs min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="font-bold text-slate-100 text-sm">{st.action}</span>
                      {st.badge && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                          {st.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300 leading-relaxed">{st.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pro-Tips alert */}
          <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-100 leading-relaxed">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-bold text-amber-300 block mb-1">Conseil Pro de Nelson Marquès :</span>
              Assurez-vous toujours que le code-barres (EAN) correspond à la lettre au produit éligible sur l&apos;application. En caisse, donnez votre bon imprimé avant de payer par carte bancaire.
            </div>
          </div>
        </div>

        {/* Modal footer actions */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-[#0F172A] flex items-center justify-between gap-3">
          <div className="hidden sm:block">
            <span className="text-xs text-slate-400 block">Date d&apos;expiration :</span>
            <span className="text-xs font-semibold text-slate-200">{deal.expirationDate}</span>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {deal.coupons.length > 0 && (
              <a
                href={deal.coupons[0].url}
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <span>Imprimer Bon</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={handleBasketAction}
              className="min-h-[44px] flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-extrabold transition-colors duration-150 flex items-center justify-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{isInBasket ? 'Retirer du Panier' : 'Ajouter au Panier Malin'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
