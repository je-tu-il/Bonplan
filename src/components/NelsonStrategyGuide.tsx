import React from 'react';
import { BookOpen, CheckCircle, ShieldCheck, Zap, AlertTriangle, HelpCircle } from 'lucide-react';

export const NelsonStrategyGuide: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          Masterclass Couponing & Arbitrage
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white">
          La Méthode Nelson Marquès : Comment être payé pour faire ses courses ?
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-2">
          Comprendre l'écosystème du cumul d'avantages en France, la législation et les règles pour ne jamais se faire refuser un remboursement.
        </p>
      </div>

      {/* Chapter 1: The Math behind Cumuls */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-amber-400" />
          1. Qui paie quoi ? Pourquoi le cumul fonctionne ?
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Beaucoup de gens pensent qu'il s'agit d'une faille ou d'un bug. En réalité, il s'agit d'un <strong>arbitrage légal entre 3 budgets marketing totalement indépendants</strong> :
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm mb-3">
              1
            </div>
            <h3 className="font-bold text-white text-sm mb-1">Le Supermarché</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Carrefour ou Leclerc finance la <strong>remise fidélité (jusqu’à -70%)</strong> pour vous attirer dans ses rayons plutôt que chez son concurrent.
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm mb-3">
              2
            </div>
            <h3 className="font-bold text-white text-sm mb-1">L'Industriel (La Marque)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Procter & Gamble ou Unilever finance les <strong>bons de réduction papier (1€ à 4€)</strong> via des centres de compensation (HighCo, Sogec).
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm mb-3">
              3
            </div>
            <h3 className="font-bold text-white text-sm mb-1">Les Applications</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Shopmium ou Coupon Network financent un <strong>cashback après achat</strong> avec leur propre enveloppe d'acquisition et d'études de marché.
            </p>
          </div>
        </div>

        <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 mt-4 text-xs text-emerald-200">
          <strong>Résultat mathématique :</strong> En combinant ces 3 budgets sur un même produit, le total des déductions dépasse souvent le prix de vente conseillé. Le magasin est intégralement payé, les marques sont heureuses et vous repartez avec du bénéfice net sur votre compte bancaire.
        </div>
      </div>

      {/* Chapter 2: The 5-step checklist */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          2. Le Protocole en 5 étapes pour des courses à 0 €
        </h2>

        <div className="space-y-4 text-xs sm:text-sm">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-slate-700 text-emerald-400 font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              1
            </div>
            <div>
              <strong className="text-white block">Repérez les pépites sur OptiDeal :</strong>
              <p className="text-slate-400 mt-0.5">
                Consultez l'onglet Pépites et filtrez par enseigne la plus proche de chez vous (ex: Carrefour ou Leclerc).
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-slate-700 text-emerald-400 font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              2
            </div>
            <div>
              <strong className="text-white block">Imprimez vos coupons papier chez vous :</strong>
              <p className="text-slate-400 mt-0.5">
                Connectez-vous sur Envie de Plus ou Ma Vie En Couleurs, imprimez vos bons en taille réelle (un bon par produit acheté).
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-slate-700 text-emerald-400 font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              3
            </div>
            <div>
              <strong className="text-white block">Vérifiez le code-barres (EAN) en rayon :</strong>
              <p className="text-slate-400 mt-0.5">
                Le piège n°1 est d'acheter un flacon de 30 doses au lieu de 38 doses. Utilisez notre scanner EAN sur OptiDeal pour confirmer l'éligibilité en 2 secondes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-slate-700 text-emerald-400 font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              4
            </div>
            <div>
              <strong className="text-white block">Passez en caisse :</strong>
              <p className="text-slate-400 mt-0.5">
                Bipez votre carte de fidélité d'abord, tendez vos bons de réduction papier, puis réglez le reste. Demandez toujours le ticket de caisse imprimé.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-slate-700 text-emerald-400 font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
              5
            </div>
            <div>
              <strong className="text-white block">Scannez le ticket dans les 30 minutes :</strong>
              <p className="text-slate-400 mt-0.5">
                À votre retour dans la voiture ou chez vous, ouvrez Shopmium, Coupon Network et Quoty. Photographiez le ticket bien à plat avec un bon éclairage.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter 3: Golden rules to avoid rejection */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-sky-400" />
          3. Les 4 Règles d'Or pour ne jamais essuyer un refus
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
            <h3 className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> 1 bon = 1 produit
            </h3>
            <p className="text-slate-400 leading-relaxed">
              Vous ne pouvez pas donner deux bons papier identiques sur un même produit physique. En revanche, vous pouvez donner 1 bon papier sur le produit A et 1 bon papier sur le produit B.
            </p>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
            <h3 className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Ticket entier et non froissé
            </h3>
            <p className="text-slate-400 leading-relaxed">
              L'algorithme de Shopmium analyse le logo du magasin, la date, l'heure, le libellé du produit et le total. Si le ticket est coupé, la demande est rejetée.
            </p>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
            <h3 className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Les caisses automatiques
            </h3>
            <p className="text-slate-400 leading-relaxed">
              La plupart des caisses automatiques Carrefour et Leclerc possèdent une fente pour insérer directement les bons papier sans intervention humaine.
            </p>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
            <h3 className="font-bold text-emerald-400 mb-1 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" /> Vérifiez la date limite
            </h3>
            <p className="text-slate-400 leading-relaxed">
              Les promos catalogues durent généralement du mardi au dimanche. Ne faites pas vos courses le lundi avant l'entrée en vigueur du prospectus.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
