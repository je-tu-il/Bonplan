import React, { useState } from 'react';
import { CombinedCumulDeal } from '../types';
import { lookupBarcode } from '../services/api';
import { X, Barcode, Search, CheckCircle2, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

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
        message: 'Erreur lors de la vérification du code-barres.'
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-6"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Barcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Scanner & Vérificateur EAN</h3>
              <p className="text-xs text-slate-400">Vérifiez un produit en rayon avant de passer en caisse</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-300 block">
            Entrez le code-barres (13 chiffres) :
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={ean}
                onChange={(e) => setEan(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Ex: 8001090123456"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs transition-colors flex items-center gap-1.5"
            >
              <Search className="w-4 h-4" />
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
                onClick={() => handleSampleClick(s.ean)}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 text-xs text-left transition-all group"
              >
                <div>
                  <span className="text-white font-medium block group-hover:text-emerald-400">{s.name}</span>
                  <span className="text-[11px] font-mono text-slate-400">{s.ean}</span>
                </div>
                <span className="text-xs font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                  {s.profit}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Results view */}
        {result && (
          <div className="pt-2">
            {result.found && result.deal ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>CUMUL DÉTECTÉ POUR CE CODE-BARRES !</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0">
                    <img src={result.deal.imageUrl} alt={result.deal.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{result.deal.title}</h4>
                    <div className="text-xs text-slate-300">
                      Magasin éligible : <span className="font-semibold text-emerald-400">{result.deal.store}</span>
                    </div>
                    <div className="text-xs text-slate-300">
                      Coût final : <span className="font-bold text-white">{result.deal.netPrice < 0 ? `+${Math.abs(result.deal.netPrice).toFixed(2)} € (gain net)` : `${result.deal.netPrice.toFixed(2)} €`}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onSelectDeal(result.deal!);
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Voir la Recette Complète du Cumul</span>
                </button>
              </div>
            ) : (
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 flex items-start gap-3 text-xs text-slate-300">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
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
