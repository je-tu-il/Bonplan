import React, { useEffect, useState } from 'react';
import { AppDirectoryEntry } from '../types';
import { fetchAppsDirectory } from '../services/api';
import { Smartphone, ExternalLink, Clock, DollarSign, Sparkles, CheckCircle2 } from 'lucide-react';
import { ProductImage } from './ProductImage';

export const AppsDirectory: React.FC = () => {
  const [apps, setApps] = useState<AppDirectoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppsDirectory()
      .then((res) => setApps(res.apps))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div aria-busy="true" aria-label="Chargement de l'annuaire des applications" className="space-y-8">
        <div className="space-y-3">
          <div className="h-6 w-56 rounded-full bg-slate-800" />
          <div className="h-9 w-80 rounded-xl bg-slate-800" />
          <div className="h-4 w-full max-w-xl rounded bg-slate-800" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-[#111827] border border-slate-800 p-5" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold uppercase tracking-wider mb-3">
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>L&apos;Écosystème Secret de @nelson_mrq</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
          Les Applications &amp; Portails Indispensables
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl mt-1.5 leading-relaxed">
          Pour optimiser un caddie à 100%, chaque application joue un rôle bien précis. Téléchargez-les et connectez vos cartes de fidélité pour activer la machine à remboursements.
        </p>
      </div>

      {/* Grid of Apps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {apps.map((app) => (
          <article
            key={app.id}
            className="bg-[#111827] border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition-colors duration-150"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#0B1120] border border-slate-800 flex-shrink-0">
                    <ProductImage src={app.logo} alt={`Logo ${app.name}`} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-white flex flex-wrap items-center gap-2">
                      <span>{app.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {app.category}
                      </span>
                    </h2>
                    <p className="text-xs text-emerald-400 font-semibold mt-0.5">{app.tagline}</p>
                  </div>
                </div>

                <a
                  href={app.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Visiter le site officiel de ${app.name}`}
                  title={`Visiter ${app.name}`}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#0B1120] text-slate-300 hover:text-white border border-slate-700 hover:border-slate-600 transition-colors flex items-center justify-center flex-shrink-0"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {app.description}
              </p>

              {/* Stats badges */}
              <div className="grid grid-cols-2 gap-2.5 text-[11px] mb-4">
                <div className="bg-[#0B1120] rounded-xl p-3 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5 mb-1">
                    <Clock className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                    <span>Délai de virement</span>
                  </span>
                  <span className="font-bold text-white">{app.reimbursementSpeed}</span>
                </div>

                <div className="bg-[#0B1120] rounded-xl p-3 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1.5 mb-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Potentiel mensuel</span>
                  </span>
                  <span className="font-bold text-emerald-400">{app.potentialPerMonth}</span>
                </div>
              </div>

              {/* Key rule */}
              <div className="bg-[#0B1120] rounded-xl p-3 border border-slate-800 text-[11px] text-slate-300 mb-3.5 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-slate-100">Règle d&apos;or :</strong> {app.keyRule}
                </span>
              </div>
            </div>

            {/* Nelson tip */}
            <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/25 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>L&apos;astuce de Nelson :</span>
              </div>
              <p className="text-slate-200 text-[11px] leading-relaxed">
                &ldquo;{app.nelsonTip}&rdquo;
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
