import { CombinedCumulDeal, BasketOptimizationResult, AppDirectoryEntry, ScraperStatusItem } from '../types';

const API_BASE = '/api';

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
