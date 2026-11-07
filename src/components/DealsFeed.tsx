import React from 'react';
import { CombinedCumulDeal, Category } from '../types';
import { DealCard } from './DealCard';
import { Search, Flame, Sparkles, Filter, SlidersHorizontal, RefreshCw } from 'lucide-react';

interface DealsFeedProps {
  deals: CombinedCumulDeal[];
  search: string;
  setSearch: (s: string) => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  selectedStore: string;
  setSelectedStore: (s: string) => void;
  onlyProfitable: boolean;
  setOnlyProfitable: (p: boolean) => void;
  onlyFree: boolean;
  setOnlyFree: (f: boolean) => void;
  basketDealIds: string[];
  onToggleBasket: (deal: CombinedCumulDeal) => void;
  onOpenDetails: (deal: CombinedCumulDeal) => void;
  onResetFilters: () => void;
}

const CATEGORIES = [
  'Toutes',
  'Entretien & Lessive',
  'Hygiène & Beauté',
  'Alimentaire',
  'Boissons',
  'Bébé & Enfant',
  'Animaux'
];

const STORES = ['Tous', 'Carrefour', 'E.Leclerc', 'Intermarché', 'Auchan'];

export const DealsFeed: React.FC<DealsFeedProps> = ({
  deals,
  search,
  setSearch,
  selectedCategory,
  setSelectedCategory,
  selectedStore,
  setSelectedStore,
  onlyProfitable,
  setOnlyProfitable,
  onlyFree,
  setOnlyFree,
  basketDealIds,
  onToggleBasket,
  onOpenDetails,
  onResetFilters
}) => {
  return (
    <div className="space-y-6">
      {/* Search and Quick toggles */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par produit, marque (Ariel, Dove, Pampers) ou code EAN..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                Effacer
              </button>
            )}
          </div>

          {/* Quick toggle buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyProfitable(!onlyProfitable)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                onlyProfitable
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                  : 'bg-slate-900 hover:bg-slate-700/60 text-slate-300 border border-slate-700'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Bénéficiaires (+€)</span>
            </button>

            <button
              onClick={() => setOnlyFree(!onlyFree)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                onlyFree
                  ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/30'
                  : 'bg-slate-900 hover:bg-slate-700/60 text-slate-300 border border-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>100% Remboursés</span>
            </button>
          </div>
        </div>

        {/* Store pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1 flex-shrink-0">
            <Filter className="w-3.5 h-3.5" /> Enseigne :
          </span>
          {STORES.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStore(st)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex-shrink-0 ${
                selectedStore === st
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-300 border border-slate-700/70 hover:bg-slate-700/60'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Category pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs border-t border-slate-700/50 pt-3">
          <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1 flex-shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Rayon :
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex-shrink-0 ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-300 border border-slate-700/70 hover:bg-slate-700/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header count */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <div>
          Trouvé <span className="text-white font-bold">{deals.length}</span> opportunité(s) de cumul actif
          {(search || selectedCategory !== 'Toutes' || selectedStore !== 'Tous' || onlyProfitable || onlyFree) && (
            <button
              onClick={onResetFilters}
              className="ml-3 text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Réinitialiser les filtres
            </button>
          )}
        </div>
      </div>

      {/* Deals Grid */}
      {deals.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {deals.map((deal) => (
            <DealCard
              key={deal.id}
              deal={deal}
              isInBasket={basketDealIds.includes(deal.id)}
              onToggleBasket={onToggleBasket}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-800/40 border border-slate-800 rounded-3xl p-8">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-500">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-2">Aucun bon plan ne correspond à vos filtres</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            Essayez de chercher une autre marque ou réinitialisez les critères pour voir tous les cumuls disponibles.
          </p>
          <button
            onClick={onResetFilters}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all"
          >
            Afficher toutes les offres
          </button>
        </div>
      )}
    </div>
  );
};
