import React, { useEffect, useState } from 'react';
import { ScraperStatusItem } from '../types';
import { fetchScrapersStatus, triggerScrapersSync } from '../services/api';
import { RefreshCw, CheckCircle2, AlertCircle, Database, Server, Clock, Zap } from 'lucide-react';

interface ScraperDashboardProps {
  onSyncCompleted: () => void;
}

export const ScraperDashboard: React.FC<ScraperDashboardProps> = ({ onSyncCompleted }) => {
  const [scrapers, setScrapers] = useState<ScraperStatusItem[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadStatus = async () => {
    try {
      const res = await fetchScrapersStatus();
      setScrapers(res.scrapers);
      setLastSyncTime(res.lastSyncTime);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncNotice(null);
    try {
      const res = await triggerScrapersSync();
      setSyncNotice({
        type: 'success',
        text: `Synchronisation réussie ! ${res.totalRawDeals} offres brutes récupérées et fusionnées.`,
      });
      await loadStatus();
      onSyncCompleted();
    } catch (err: any) {
      setSyncNotice({
        type: 'error',
        text: `Erreur de synchronisation : ${err.message}`,
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Server className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Moteur de Scraping &amp; Ingestion</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            Sources &amp; Synchronisation en Direct
          </h1>
          <p className="text-slate-300 text-sm max-w-2xl mt-1.5 leading-relaxed">
            Tous les connecteurs qui alimentent l&apos;algorithme d&apos;arbitrage OptiDeal. Chaque source extrait automatiquement les promotions, codes EAN et conditions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:opacity-60 text-slate-950 font-extrabold text-sm transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{syncing ? 'Scraping en cours...' : 'Synchroniser Toutes les Sources'}</span>
        </button>
      </div>

      {/* Sync banner message */}
      {syncNotice && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl p-4 flex items-center gap-3 text-xs font-medium border ${
            syncNotice.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          {syncNotice.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" aria-hidden="true" />
          )}
          <span>{syncNotice.text}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111827] border border-slate-800 p-4 rounded-2xl">
          <span className="text-xs text-slate-400 block mb-1.5">Dernière Synchronisation</span>
          <div className="font-display text-sm font-bold text-white flex items-center gap-2 tabular-nums">
            <Clock className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>
              {lastSyncTime
                ? new Date(lastSyncTime).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })
                : 'À l’instant'}
            </span>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 p-4 rounded-2xl">
          <span className="text-xs text-slate-400 block mb-1.5">Connecteurs Actifs</span>
          <div className="font-display text-sm font-bold text-emerald-400 flex items-center gap-2 tabular-nums">
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span>{scrapers.length} Scrapers En Ligne</span>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-800 p-4 rounded-2xl">
          <span className="text-xs text-slate-400 block mb-1.5">Moteur d&apos;Arbitrage</span>
          <div className="font-display text-sm font-bold text-violet-300 flex items-center gap-2">
            <Database className="w-4 h-4" aria-hidden="true" />
            <span>Multi-App Cross-Matching V2</span>
          </div>
        </div>
      </div>

      {/* Scrapers List Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-[#0F172A] flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-violet-400" aria-hidden="true" />
            <span>État des connecteurs par plateforme</span>
          </h2>
          <span className="text-xs text-slate-400">Fréquence : Automatique toutes les 6 heures</span>
        </div>

        {loading ? (
          <div aria-busy="true" className="divide-y divide-slate-800">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div className="h-4 w-44 rounded bg-slate-800" />
                <div className="h-4 w-32 rounded bg-slate-800" />
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-slate-800 text-xs">
            {scrapers.map((sc) => (
              <div
                key={sc.source}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#172033] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      sc.success ? 'bg-emerald-400' : 'bg-rose-500'
                    }`}
                  />
                  <div>
                    <h3 className="font-display font-bold text-white text-sm">{sc.sourceName}</h3>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Identifiant interne : {sc.source}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 tabular-nums">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Offres extraites</span>
                    <span className="font-bold text-white text-sm">{sc.itemCount} deals</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">Temps d&apos;exécution</span>
                    <span className="font-mono text-slate-300">{sc.durationMs} ms</span>
                  </div>

                  <div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                        sc.success
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {sc.success ? 'Opérationnel' : 'Erreur'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
