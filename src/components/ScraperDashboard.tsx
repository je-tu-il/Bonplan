import React, { useEffect, useState } from 'react';
import { ScraperStatusItem } from '../types';
import { fetchScrapersStatus, triggerScrapersSync } from '../services/api';
import { RefreshCw, CheckCircle2, AlertCircle, Database, Server, Clock, Zap, ArrowUpRight } from 'lucide-react';

interface ScraperDashboardProps {
  onSyncCompleted: () => void;
}

export const ScraperDashboard: React.FC<ScraperDashboardProps> = ({ onSyncCompleted }) => {
  const [scrapers, setScrapers] = useState<ScraperStatusItem[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      const res = await fetchScrapersStatus();
      setScrapers(res.scrapers);
      setLastSyncTime(res.lastSyncTime);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await triggerScrapersSync();
      setSyncMessage(`Synchronisation réussie ! ${res.totalRawDeals} offres brutes récupérées et fusionnées.`);
      await loadStatus();
      onSyncCompleted();
    } catch (err: any) {
      setSyncMessage(`Erreur de synchronisation : ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Server className="w-3.5 h-3.5" />
            Moteur de Scraping & Ingestion
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Sources & Synchronisation en Direct
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl mt-1">
            Tous les connecteurs qui alimentent l'algorithme d'arbitrage OptiDeal. Chaque source extrait automatiquement les promotions, codes EAN et conditions.
          </p>
        </div>

        <button
          onClick={handleSync}
          disabled={syncing}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-violet-500/20 disabled:opacity-50 transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          <span>{syncing ? 'Scraping en cours...' : 'Synchroniser Toutes les Sources'}</span>
        </button>
      </div>

      {/* Sync banner message */}
      {syncMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
          <span className="text-xs text-slate-400 block mb-1">Dernière Synchronisation</span>
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-400" />
            <span>{lastSyncTime ? new Date(lastSyncTime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'À l’instant'}</span>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
          <span className="text-xs text-slate-400 block mb-1">Connecteurs Actifs</span>
          <div className="text-sm font-bold text-emerald-400 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span>{scrapers.length} Scrapers En Ligne</span>
          </div>
        </div>

        <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl">
          <span className="text-xs text-slate-400 block mb-1">Moteur d'Arbitrage</span>
          <div className="text-sm font-bold text-violet-400 flex items-center gap-2">
            <Database className="w-4 h-4" />
            <span>Multi-App Cross-Matching V2</span>
          </div>
        </div>
      </div>

      {/* Scrapers List Table */}
      <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-700/80 bg-slate-800/90 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-violet-400" />
            État des connecteurs par plateforme
          </h3>
          <span className="text-xs text-slate-400">Fréquence : Automatique toutes les 6 heures</span>
        </div>

        <div className="divide-y divide-slate-700/60 text-xs">
          {scrapers.map((sc) => (
            <div key={sc.source} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/40 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 ${sc.success ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-red-500'}`} />
                <div>
                  <h4 className="font-bold text-white text-sm">{sc.sourceName}</h4>
                  <span className="text-[11px] text-slate-400">Identifiant interne : {sc.source}</span>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div>
                  <span className="text-[10px] text-slate-400 block">Offres extraites</span>
                  <span className="font-bold text-white text-sm">{sc.itemCount} deals</span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block">Temps d'exécution</span>
                  <span className="font-mono text-slate-300">{sc.durationMs} ms</span>
                </div>

                <div>
                  <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                    sc.success 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {sc.success ? 'Opérationnel' : 'Erreur'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
