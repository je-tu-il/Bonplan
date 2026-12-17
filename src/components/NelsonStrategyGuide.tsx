import React from 'react';
import { BookOpen, CheckCircle, ShieldCheck, Zap } from 'lucide-react';

export const NelsonStrategyGuide: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 sm:space-y-10">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Masterclass Couponing &amp; Arbitrage</span>
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
          La Méthode Nelson Marquès : Comment être payé pour faire ses courses ?
        </h1>
        <p className="text-slate-300 text-sm sm:text-base mt-2.5 leading-relaxed">
          Comprendre l&apos;écosystème du cumul d&apos;avantages en France, la législation et les règles pour ne jamais se faire refuser un remboursement.
        </p>
      </div>

      {/* Chapter 1: The Math behind Cumuls */}
      <section className="bg-[#111827] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-bold text-white flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-amber-400 flex-shrink-0" aria-hidden="true" />
          <span>1. Qui paie quoi ? Pourquoi le cumul fonctionne ?</span>
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Beaucoup de gens pensent qu&apos;il s&apos;agit d&apos;une faille ou d&apos;un bug. En réalité, il s&apos;agit d&apos;un{' '}
          <strong className="text-white">arbitrage légal entre 3 budgets marketing totalement indépendants</strong> :
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="bg-[#0B1120] border border-slate-800 p-4 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/30 flex items-center justify-center font-extrabold text-sm mb-3 tabular-nums">
              1
            </div>
            <h3 className="font-display font-bold text-white text-sm mb-1.5">Le Supermarché</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Carrefour ou Leclerc finance la <strong className="text-white">remise fidélité (jusqu’à -70%)</strong> pour vous attirer dans ses rayons plutôt que chez son concurrent.
            </p>
          </div>

          <div className="bg-[#0B1120] border border-slate-800 p-4 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center justify-center font-extrabold text-sm mb-3 tabular-nums">
              2
            </div>
            <h3 className="font-display font-bold text-white text-sm mb-1.5">L&apos;Industriel (La Marque)</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Procter &amp; Gamble ou Unilever finance les <strong className="text-white">bons de réduction papier (1€ à 4€)</strong> via des centres de compensation (HighCo, Sogec).
            </p>
          </div>

          <div className="bg-[#0B1120] border border-slate-800 p-4 rounded-2xl">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center font-extrabold text-sm mb-3 tabular-nums">
              3
            </div>
            <h3 className="font-display font-bold text-white text-sm mb-1.5">Les Applications</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Shopmium ou Coupon Network financent un <strong className="text-white">cashback après achat</strong> avec leur propre enveloppe d&apos;acquisition et d&apos;études de marché.
            </p>
          </div>
        </div>

        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-xs sm:text-sm text-emerald-100 leading-relaxed">
          <strong className="text-emerald-300">Résultat mathématique :</strong> En combinant ces 3 budgets sur un même produit, le total des déductions dépasse souvent le prix de vente conseillé. Le magasin est intégralement payé, les marques sont heureuses et vous repartez avec du bénéfice net sur votre compte bancaire.
        </div>
      </section>

      {/* Chapter 2: The 5-step checklist */}
      <section className="bg-[#111827] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-bold text-white flex items-center gap-2.5">
          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
          <span>2. Le Protocole en 5 étapes pour des courses à 0 €</span>
        </h2>

        <ol className="space-y-4 text-xs sm:text-sm">
          {[
            {
              step: 1,
              title: 'Repérez les pépites sur OptiDeal :',
              desc: "Consultez l'onglet Pépites et filtrez par enseigne la plus proche de chez vous (ex : Carrefour ou Leclerc).",
            },
            {
              step: 2,
              title: 'Imprimez vos coupons papier chez vous :',
              desc: 'Connectez-vous sur Envie de Plus ou Ma Vie En Couleurs, imprimez vos bons en taille réelle (un bon par produit acheté).',
            },
            {
              step: 3,
              title: 'Vérifiez le code-barres (EAN) en rayon :',
              desc: "Le piège n°1 est d'acheter un flacon de 30 doses au lieu de 38 doses. Utilisez notre scanner EAN sur OptiDeal pour confirmer l'éligibilité en 2 secondes.",
            },
            {
              step: 4,
              title: 'Passez en caisse :',
              desc: "Bipez votre carte de fidélité d'abord, tendez vos bons de réduction papier, puis réglez le reste. Demandez toujours le ticket de caisse imprimé.",
            },
            {
              step: 5,
              title: 'Scannez le ticket dans les 30 minutes :',
              desc: 'À votre retour dans la voiture ou chez vous, ouvrez Shopmium, Coupon Network et Quoty. Photographiez le ticket bien à plat avec un bon éclairage.',
            },
          ].map((item) => (
            <li key={item.step} className="flex items-start gap-3.5 bg-[#0B1120] border border-slate-800 rounded-2xl p-4">
              <div className="w-7 h-7 rounded-full bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 tabular-nums">
                {item.step}
              </div>
              <div>
                <strong className="text-white block font-bold">{item.title}</strong>
                <p className="text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Chapter 3: Golden rules to avoid rejection */}
      <section className="bg-[#111827] border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
        <h2 className="font-display text-xl font-bold text-white flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-sky-400 flex-shrink-0" aria-hidden="true" />
          <span>3. Les 4 Règles d&apos;Or pour ne jamais essuyer un refus</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {[
            {
              title: '1 bon = 1 produit',
              desc: 'Vous ne pouvez pas donner deux bons papier identiques sur un même produit physique. En revanche, vous pouvez donner 1 bon papier sur le produit A et 1 bon papier sur le produit B.',
            },
            {
              title: 'Ticket entier et non froissé',
              desc: "L'algorithme de Shopmium analyse le logo du magasin, la date, l'heure, le libellé du produit et le total. Si le ticket est coupé, la demande est rejetée.",
            },
            {
              title: 'Les caisses automatiques',
              desc: 'La plupart des caisses automatiques Carrefour et Leclerc possèdent une fente pour insérer directement les bons papier sans intervention humaine.',
            },
            {
              title: 'Vérifiez la date limite',
              desc: "Les promos catalogues durent généralement du mardi au dimanche. Ne faites pas vos courses le lundi avant l'entrée en vigueur du prospectus.",
            },
          ].map((rule) => (
            <div key={rule.title} className="bg-[#0B1120] p-4 rounded-2xl border border-slate-800">
              <h3 className="font-display font-bold text-emerald-400 text-sm mb-1.5 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{rule.title}</span>
              </h3>
              <p className="text-slate-300 leading-relaxed">{rule.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
