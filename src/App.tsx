import React, { useState, useEffect } from 'react';
import { CombinedCumulDeal, BasketOptimizationResult } from './types';
import { fetchDeals, fetchStats, optimizeBasket } from './services/api';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { DealsFeed } from './components/DealsFeed';
import { BasketOptimizer } from './components/BasketOptimizer';
import { AppsDirectory } from './components/AppsDirectory';
import { NelsonStrategyGuide } from './components/NelsonStrategyGuide';
import { ScraperDashboard } from './components/ScraperDashboard';
import { DealDetailModal } from './components/DealDetailModal';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'deals' | 'basket' | 'apps' | 'guide' | 'scrapers'>('deals');
  const [deals, setDeals] = useState<CombinedCumulDeal[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Toutes');
  const [selectedStore, setSelectedStore] = useState('Tous');
  const [onlyProfitable, setOnlyProfitable] = useState(false);
  const [onlyFree, setOnlyFree] = useState(false);

  // Modals
  const [selectedDeal, setSelectedDeal] = useState<CombinedCumulDeal | null>(null);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);

  // Basket (with localStorage persistence)
  const [basket, setBasket] = useState<Array<{ deal: CombinedCumulDeal; quantity: number }>>(() => {
    try {
      const saved = localStorage.getItem('optideal_basket');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [optimizationResult, setOptimizationResult] = useState<BasketOptimizationResult | null>(null);

  // Stats
  const [stats, setStats] = useState({
    totalDeals: 0,
    profitableDealsCount: 0,
    freeDealsCount: 0,
    totalSources: 7,
    totalPossibleSavings: 0,
    lastSyncTime: '',
  });

  // Save basket to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('optideal_basket', JSON.stringify(basket));
    } catch (e) {
      console.error(e);
    }
  }, [basket]);

  // Load stats
  const loadStats = () => {
    fetchStats().then(setStats).catch(console.error);
  };

  useEffect(() => {
    loadStats();
  }, []);

  // Load deals whenever filters change
  const loadDeals = async () => {
    setLoading(true);
    try {
      const res = await fetchDeals({
        search: search || undefined,
        category: selectedCategory,
        store: selectedStore,
        onlyProfitable,
        onlyFree,
      });
      setDeals(res.deals);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, [search, selectedCategory, selectedStore, onlyProfitable, onlyFree]);

  // Re-calculate basket optimization when basket changes
  useEffect(() => {
    if (basket.length === 0) {
      setOptimizationResult(null);
      return;
    }

    const payload = basket.map((b) => ({ dealId: b.deal.id, quantity: b.quantity }));
    optimizeBasket(payload)
      .then(setOptimizationResult)
      .catch(console.error);
  }, [basket]);

  // Basket operations
  const handleToggleBasket = (deal: CombinedCumulDeal) => {
    setBasket((prev) => {
      const exists = prev.find((item) => item.deal.id === deal.id);
      if (exists) {
        return prev.filter((item) => item.deal.id !== deal.id);
      } else {
        return [...prev, { deal, quantity: 1 }];
      }
    });
  };

  const handleUpdateQuantity = (dealId: string, delta: number) => {
    setBasket((prev) => {
      return prev
        .map((item) => {
          if (item.deal.id === dealId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as Array<{ deal: CombinedCumulDeal; quantity: number }>;
    });
  };

  const handleRemoveFromBasket = (dealId: string) => {
    setBasket((prev) => prev.filter((item) => item.deal.id !== dealId));
  };

  const handleClearBasket = () => {
    setBasket([]);
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('Toutes');
    setSelectedStore('Tous');
    setOnlyProfitable(false);
    setOnlyFree(false);
  };

  const basketDealIds = basket.map((b) => b.deal.id);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-50 font-sans selection:bg-emerald-400 selection:text-slate-950">
      {/* Skip to content link for keyboard navigation */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-emerald-400 focus:text-slate-950 focus:font-bold focus:text-sm"
      >
        Aller au contenu principal
      </a>

      {/* Navigation bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        basketCount={basket.reduce((sum, b) => sum + b.quantity, 0)}
        openBarcodeModal={() => setIsBarcodeModalOpen(true)}
      />

      {/* Main content container */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'deals' && (
          <div>
            <HeroBanner
              profitableCount={stats.profitableDealsCount}
              freeCount={stats.freeDealsCount}
              totalPossibleSavings={stats.totalPossibleSavings}
              onFilterProfitable={() => {
                setOnlyProfitable(true);
                setOnlyFree(false);
              }}
              onOpenGuide={() => setActiveTab('guide')}
            />

            <DealsFeed
              deals={deals}
              loading={loading}
              search={search}
              setSearch={setSearch}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedStore={selectedStore}
              setSelectedStore={setSelectedStore}
              onlyProfitable={onlyProfitable}
              setOnlyProfitable={setOnlyProfitable}
              onlyFree={onlyFree}
              setOnlyFree={setOnlyFree}
              basketDealIds={basketDealIds}
              onToggleBasket={handleToggleBasket}
              onOpenDetails={setSelectedDeal}
              onResetFilters={handleResetFilters}
            />
          </div>
        )}

        {activeTab === 'basket' && (
          <BasketOptimizer
            basketItems={basket}
            optimizationResult={optimizationResult}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromBasket}
            onClearBasket={handleClearBasket}
            onOpenDeal={setSelectedDeal}
            onContinueShopping={() => setActiveTab('deals')}
          />
        )}

        {activeTab === 'apps' && <AppsDirectory />}

        {activeTab === 'guide' && <NelsonStrategyGuide />}

        {activeTab === 'scrapers' && (
          <ScraperDashboard
            onSyncCompleted={() => {
              loadDeals();
              loadStats();
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-[#0F172A] py-8 pb-24 md:pb-8 text-xs text-slate-400 text-center print:hidden">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="font-semibold text-slate-200">
            OptiDeal &bull; Inspiré de la stratégie de cumul de bons plans et remboursements (@nelson_mrq)
          </p>
          <p className="text-slate-400">
            Centralise Shopmium, Coupon Network, Envie de Plus, Ma Vie En Couleurs, Carrefour, Leclerc, Intermarché et les ODR françaises.
          </p>
        </div>
      </footer>

      {/* Deal Detail Modal */}
      <DealDetailModal
        deal={selectedDeal}
        onClose={() => setSelectedDeal(null)}
        isInBasket={selectedDeal ? basketDealIds.includes(selectedDeal.id) : false}
        onToggleBasket={handleToggleBasket}
      />

      {/* Barcode Scanner Modal */}
      <BarcodeScannerModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        onSelectDeal={(d) => {
          setSelectedDeal(d);
        }}
      />
    </div>
  );
};
