import React, { useEffect, useState } from 'react';
import { AppDirectoryEntry } from '../types';
import { fetchAppsDirectory } from '../services/api';
import { Smartphone, ExternalLink, Clock, DollarSign, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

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
      <div className="py-20 text-center text-slate-400">
        Chargement de l'annuaire des applications...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Smartphone className="w-3.5 h-3.5" />
          L'Écosystème Secret de @nelson_mrq
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          Les 8 Applications & Portails Indispensables
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mt-1">
          Pour optimiser un caddie à 100%, chaque application joue un rôle bien précis. Téléchargez-les et connectez vos cartes de fidélité pour activer la machine à remboursements.
        </p>
      </div>

      {/* Grid of Apps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {apps.map((app) => (
          <div 
            key={app.id}
            className="bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 rounded-2xl p-5 shadow-lg flex flex-col justify-between transition-all"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 flex-shrink-0">
                    <img src={app.logo} alt={app.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      {app.name}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-700 text-slate-300">
                        {app.category}
                      </span>
                    </h3>
                    <p className="text-xs text-emerald-400 font-medium">{app.tagline}</p>
                  </div>
                </div>

                <a
                  href={app.websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-700 hover:border-slate-600 transition-colors"
                  title="Visiter le site officiel"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {app.description}
              </p>

              {/* Stats badges */}
              <div className="grid grid-cols-2 gap-2 text-[11px] mb-4">
                <div className="bg-slate-900/60 rounded-xl p-2.5 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                    <Clock className="w-3 h-3 text-sky-400" /> Délai de virement
                  </span>
                  <span className="font-semibold text-white">{app.reimbursementSpeed}</span>
                </div>

                <div className="bg-slate-900/60 rounded-xl p-2.5 border border-slate-800">
                  <span className="text-slate-400 flex items-center gap-1 mb-0.5">
                    <DollarSign className="w-3 h-3 text-emerald-400" /> Potentiel mensuel
                  </span>
                  <span className="font-semibold text-emerald-400">{app.potentialPerMonth}</span>
                </div>
              </div>

              {/* Key rule */}
              <div className="bg-slate-900/40 rounded-xl p-2.5 border border-slate-800/80 text-[11px] text-slate-300 mb-3 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span><strong className="text-slate-200">Règle d'or :</strong> {app.keyRule}</span>
              </div>
            </div>

            {/* Nelson tip */}
            <div className="pt-3 border-t border-slate-700/60 bg-gradient-to-r from-emerald-950/20 to-transparent p-3 rounded-xl border border-emerald-500/20 text-xs">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>L'astuce de Nelson :</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                "{app.nelsonTip}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
