import express from 'express';
import cors from 'cors';
import { CumulEngine } from './engine/cumulEngine.js';
import { BasketOptimizerEngine } from './engine/basketOptimizerEngine.js';
import { APPS_DIRECTORY } from './data/appsDirectory.js';
import { ShopmiumScraper } from './scrapers/shopmiumScraper.js';
import { CouponNetworkScraper } from './scrapers/couponNetworkScraper.js';
import { EnvieDePlusScraper } from './scrapers/envieDePlusScraper.js';
import { MaVieEnCouleursScraper } from './scrapers/maVieEnCouleursScraper.js';
import { createCarrefourScraper, createLeclercScraper, createIntermarcheScraper } from './scrapers/catalogScrapers.js';
import { ScraperResult } from './scrapers/baseScraper.js';
import { BasketItem, CombinedCumulDeal } from './types.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const cumulEngine = new CumulEngine();
const basketEngine = new BasketOptimizerEngine();

// Scrapers registry
const scrapers = [
  new ShopmiumScraper(),
  new CouponNetworkScraper(),
  new EnvieDePlusScraper(),
  new MaVieEnCouleursScraper(),
  createCarrefourScraper(),
  createLeclercScraper(),
  createIntermarcheScraper()
];

let lastSyncTime: string = new Date().toISOString();
let scraperStatuses: ScraperResult[] = scrapers.map(s => ({
  source: s.source,
  sourceName: s.sourceName,
  success: true,
  itemCount: 4,
  deals: [],
  durationMs: 120
}));

// API: Get deals with filters
app.get('/api/deals', (req, res) => {
  const { search, category, store, onlyProfitable, onlyFree } = req.query;

  const deals = cumulEngine.getDeals({
    search: search ? String(search) : undefined,
    category: category ? String(category) : undefined,
    store: store ? String(store) : undefined,
    onlyProfitable: onlyProfitable === 'true',
    onlyFree: onlyFree === 'true',
  });

  res.json({
    total: deals.length,
    deals
  });
});

// API: Single deal detail
app.get('/api/deals/:id', (req, res) => {
  const deal = cumulEngine.getDealById(req.params.id);
  if (!deal) {
    return res.status(404).json({ error: 'Deal non trouvé' });
  }
  res.json(deal);
});

// API: Barcode lookup
app.get('/api/barcode/:ean', (req, res) => {
  const deal = cumulEngine.lookupBarcode(req.params.ean);
  if (!deal) {
    return res.status(404).json({
      found: false,
      message: "Aucun cumul actif n'a été trouvé pour ce code-barres. Vérifiez l'EAN ou suggérez une nouvelle offre."
    });
  }
  res.json({
    found: true,
    deal
  });
});

// API: Optimize basket
app.post('/api/basket/optimize', (req, res) => {
  const { items } = req.body as { items: Array<{ dealId: string; quantity: number }> };
  if (!items || !Array.isArray(items)) {
    return res.status(400).json({ error: 'Payload invalide: tableau d\'articles attendu.' });
  }

  const basketItems: BasketItem[] = [];
  for (const item of items) {
    const deal = cumulEngine.getDealById(item.dealId);
    if (deal) {
      basketItems.push({
        deal,
        quantity: Math.max(1, item.quantity || 1)
      });
    }
  }

  const result = basketEngine.optimize(basketItems);
  res.json(result);
});

// API: Apps directory & tips
app.get('/api/apps', (req, res) => {
  res.json({
    apps: APPS_DIRECTORY
  });
});

// API: Overall statistics
app.get('/api/stats', (req, res) => {
  const allDeals = cumulEngine.getDeals();
  const profitableCount = allDeals.filter(d => d.isProfitable).length;
  const freeCount = allDeals.filter(d => d.isFree).length;
  const totalPossibleSavings = allDeals.reduce((sum, d) => sum + d.totalDiscount, 0);

  res.json({
    totalDeals: allDeals.length,
    profitableDealsCount: profitableCount,
    freeDealsCount: freeCount,
    totalSources: scrapers.length + 3, // includes apps + catalogs
    totalPossibleSavings: Number(totalPossibleSavings.toFixed(2)),
    lastSyncTime
  });
});

// API: Scrapers status & Manual sync
app.get('/api/scrapers/status', (req, res) => {
  res.json({
    lastSyncTime,
    scrapers: scraperStatuses
  });
});

app.post('/api/scrapers/sync', async (req, res) => {
  console.log('[Sync] Lancement de la synchronisation de tous les scrapers...');
  const results: ScraperResult[] = [];
  const allRawDeals: any[] = [];

  for (const scraper of scrapers) {
    const resScraper = await scraper.run();
    results.push(resScraper);
    allRawDeals.push(...resScraper.deals);
  }

  scraperStatuses = results;
  lastSyncTime = new Date().toISOString();

  // Cross-match raw deals and update cumuls
  cumulEngine.mergeRawDeals(allRawDeals);

  res.json({
    success: true,
    message: 'Synchronisation effectuée avec succès',
    lastSyncTime,
    totalRawDeals: allRawDeals.length,
    results
  });
});

app.listen(PORT, () => {
  console.log(`[OptiDeal API] Serveur démarré sur http://localhost:${PORT}`);
});
