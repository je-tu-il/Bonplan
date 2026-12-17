import { CombinedCumulDeal, BasketOptimizationResult, AppDirectoryEntry, ScraperStatusItem } from '../types';
import { CumulEngine } from '../../server/engine/cumulEngine';
import { BasketOptimizerEngine } from '../../server/engine/basketOptimizerEngine';
import { APPS_DIRECTORY } from '../../server/data/appsDirectory';

const API_BASE = (import.meta as any).env?.VITE_API_BASE ?? '/api';

// Mode hors-ligne : utilisé dans l'app mobile (Capacitor) ou quand le serveur est injoignable.
let localEngine: CumulEngine | null = null;
const engine = () => (localEngine ??= new CumulEngine());
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

function localApi(url: string, init?: RequestInit): Response {
  const u = new URL(url, 'http://local');
  const path = u.pathname.replace(/^.*\/api/, '');
  const q = u.searchParams;
  if (path === '/deals') {
    const deals = engine().getDeals({
      search: q.get('search') ?? undefined,
      category: q.get('category') ?? undefined,
      store: q.get('store') ?? undefined,
      onlyProfitable: q.get('onlyProfitable') === 'true',
      onlyFree: q.get('onlyFree') === 'true',
    });
    return json({ total: deals.length, deals });
  }
  let m = path.match(/^\/deals\/(.+)$/);
  if (m) { const d = engine().getDealById(decodeURIComponent(m[1])); return d ? json(d) : json({ error: 'Deal non trouvé' }, 404); }
  m = path.match(/^\/barcode\/(.+)$/);
  if (m) {
    const d = engine().lookupBarcode(decodeURIComponent(m[1]));
    return d ? json({ found: true, deal: d }) : json({ found: false, message: "Aucun cumul actif n'a été trouvé pour ce code-barres." }, 404);
  }
  if (path === '/basket/optimize') {
    const { items = [] } = JSON.parse(String(init?.body ?? '{}'));
    const basket = items
      .map((i: { dealId: string; quantity: number }) => ({ deal: engine().getDealById(i.dealId), quantity: Math.max(1, i.quantity || 1) }))
      .filter((i: any) => i.deal);
    return json(new BasketOptimizerEngine().optimize(basket));
  }
  if (path === '/apps') return json({ apps: APPS_DIRECTORY });
  const now = new Date().toISOString();
  if (path === '/stats') {
    const all = engine().getDeals();
    return json({
      totalDeals: all.length,
      profitableDealsCount: all.filter(d => d.isProfitable).length,
      freeDealsCount: all.filter(d => d.isFree).length,
      totalSources: 10,
      totalPossibleSavings: Number(all.reduce((s, d) => s + d.totalDiscount, 0).toFixed(2)),
      lastSyncTime: now,
    });
  }
  if (path === '/scrapers/status') return json({ lastSyncTime: now, scrapers: [] });
  if (path === '/scrapers/sync') return json({ success: true, message: 'Mode hors-ligne : données embarquées', lastSyncTime: now, totalRawDeals: 0, results: [] });
  return json({ error: 'Not found' }, 404);
}

async function fetch(url: string, init?: RequestInit): Promise<Response> {
  try {
    const res = await window.fetch(url, init);
    const type = res.headers.get('content-type') || '';
    // Pas de backend (proxy en erreur, fallback SPA, app mobile) : réponse non-JSON → moteur local
    if (!type.includes('json')) return localApi(url, init);
    return res;
  } catch {
    return localApi(url, init);
  }
}

export async function fetchDeals(params?: {
  search?: string;
  category?: string;
  store?: string;
  onlyProfitable?: boolean;
  onlyFree?: boolean;
}): Promise<{ total: number; deals: CombinedCumulDeal[] }> {
  const query = new URLSearchParams();
  if (params?.search) query.append('search', params.search);
  if (params?.category && params.category !== 'Toutes') query.append('category', params.category);
  if (params?.store && params.store !== 'Tous') query.append('store', params.store);
  if (params?.onlyProfitable) query.append('onlyProfitable', 'true');
  if (params?.onlyFree) query.append('onlyFree', 'true');

  const res = await fetch(`${API_BASE}/deals?${query.toString()}`);
  if (!res.ok) throw new Error('Impossible de charger les bons plans');
  return res.json();
}

export async function fetchDealById(id: string): Promise<CombinedCumulDeal> {
  const res = await fetch(`${API_BASE}/deals/${id}`);
  if (!res.ok) throw new Error('Deal introuvable');
  return res.json();
}

export async function lookupBarcode(ean: string): Promise<{ found: boolean; deal?: CombinedCumulDeal; message?: string }> {
  const res = await fetch(`${API_BASE}/barcode/${ean}`);
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { found: false, message: data.message || 'Code-barres non répertorié' };
  }
  return res.json();
}

export async function optimizeBasket(items: Array<{ dealId: string; quantity: number }>): Promise<BasketOptimizationResult> {
  const res = await fetch(`${API_BASE}/basket/optimize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });
  if (!res.ok) throw new Error('Erreur lors de l’optimisation du panier');
  return res.json();
}

export async function fetchAppsDirectory(): Promise<{ apps: AppDirectoryEntry[] }> {
  const res = await fetch(`${API_BASE}/apps`);
  if (!res.ok) throw new Error('Erreur chargement des applications');
  return res.json();
}

export async function fetchStats(): Promise<{
  totalDeals: number;
  profitableDealsCount: number;
  freeDealsCount: number;
  totalSources: number;
  totalPossibleSavings: number;
  lastSyncTime: string;
}> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error('Erreur chargement des stats');
  return res.json();
}

export async function fetchScrapersStatus(): Promise<{
  lastSyncTime: string;
  scrapers: ScraperStatusItem[];
}> {
  const res = await fetch(`${API_BASE}/scrapers/status`);
  if (!res.ok) throw new Error('Erreur status scrapers');
  return res.json();
}

export async function triggerScrapersSync(): Promise<any> {
  const res = await fetch(`${API_BASE}/scrapers/sync`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Erreur lors de la synchronisation');
  return res.json();
}
