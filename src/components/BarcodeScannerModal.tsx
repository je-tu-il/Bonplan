import React, { useState, useEffect } from 'react';
import { CombinedCumulDeal } from '../types';
import { lookupBarcode } from '../services/api';
import { X, Barcode, Search, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { ProductImage } from './ProductImage';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDeal: (deal: CombinedCumulDeal) => void;
}

const SAMPLE_BARCODES = [
  { ean: '8001090123456', name: 'Ariel All-in-1 Pods 38L (Carrefour)', profit: '+1.73 €' },
  { ean: '8001841345678', name: 'Lenor Adoucissant (Leclerc)', profit: '+0.58 €' },
  { ean: '4015600876543', name: 'Oral-B Dentifrice (Intermarché)', profit: '+1.03 €' },
  { ean: '7622210123456', name: 'LU Granola Chocolat (Carrefour)', profit: '+0.16 €' },
  { ean: '8001841789012', name: 'Pampers Harmonie T4 (Carrefour)', profit: '+0.13 €' },
];

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onSelectDeal,
}) => {
  const [ean, setEan] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ found: boolean; deal?: CombinedCumulDeal; message?: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearch = async (targetEan?: string) => {
    const query = (targetEan || ean).trim();
    if (!query) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await lookupBarcode(query);
      setResult(res);
    } catch {
      setResult({
        found: false,
        message: 'Erreur lors de la vérification du code-barres.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSampleClick = (sampleEan: string) => {
    setEan(sampleEan);
    handleSearch(sampleEan);
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="barcode-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in relative w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-3xl overflow-hidden p-5 sm:p-6 space-y-6"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Barcode className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 id="barcode-modal-title" className="font-display text-base font-bold text-white">
                Scanner & Vérificateur EAN
              </h3>
              <p className="text-xs text-slate-400">Vérifiez un produit en rayon avant de passer en caisse</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le scanner EAN"
            className="min-w-[40px] min-h-[40px] rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Input */}
        <div className="space-y-2.5">
          <label htmlFor="ean-input" className="text-xs font-semibold text-slate-300 block">
            Entrez le code-barres (13 chiffres) :
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="ean-input"
                type="text"
                inputMode="numeric"
                value={ean}
                onChange={(e) => setEan(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Ex: 8001090123456"
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#0B1120] border border-slate-700 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400 transition-colors"
              />
            </div>
            <button
              type="button"
              onClick={() => handleSearch()}
              disabled={loading}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-slate-950 font-extrabold text-xs transition-colors flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? 'Recherche...' : 'Tester'}</span>
            </button>
          </div>
        </div>

        {/* Quick test samples */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Exemples de codes-barres à tester :
          </span>
          <div className="grid grid-cols-1 gap-2">
            {SAMPLE_BARCODES.map((s) => (
              <button
                key={s.ean}
                type="button"
                onClick={() => handleSampleClick(s.ean)}
                className="min-h-[44px] flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#111827] hover:bg-[#172033] border border-slate-800 hover:border-emerald-500/40 text-xs text-left transition-colors group"
              >
                <div className="min-w-0">
                  <span className="text-white font-semibold block truncate group-hover:text-emerald-300 transition-colors">
                    {s.name}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{s.ean}</span>
                </div>
                <span className="text-xs font-bold text-emerald-300 px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 tabular-nums flex-shrink-0">
                  {s.profit}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Results view */}
        {result && (
          <div aria-live="polite" className="pt-1">
            {result.found && result.deal ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>CUMUL DÉTECTÉ POUR CE CODE-BARRES !</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#0B1120] border border-slate-700 flex-shrink-0">
                    <ProductImage src={result.deal.imageUrl} alt={result.deal.title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-sm font-bold text-white truncate">{result.deal.title}</h4>
                    <div className="text-xs text-slate-300">
                      Magasin éligible : <span className="font-semibold text-emerald-400">{result.deal.store}</span>
                    </div>
                    <div className="text-xs text-slate-300 tabular-nums">
                      Coût final :{' '}
                      <span className="font-bold text-white">
                        {result.deal.netPrice < 0
                          ? `+${Math.abs(result.deal.netPrice).toFixed(2)} € (gain net)`
                          : `${result.deal.netPrice.toFixed(2)} €`}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectDeal(result.deal!);
                    onClose();
                  }}
                  className="min-h-[44px] w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Voir la Recette Complète du Cumul</span>
                </button>
              </div>
            ) : (
              <div className="bg-[#111827] border border-slate-700 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-300">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-bold text-white block mb-0.5">Aucun cumul direct répertorié</span>
                  <p className="text-slate-400">{result.message}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
