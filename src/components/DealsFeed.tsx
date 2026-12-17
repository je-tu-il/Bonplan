import React from 'react';
import { CombinedCumulDeal } from '../types';
import { DealCard } from './DealCard';
import { Search, Flame, Sparkles, Filter, SlidersHorizontal, RefreshCw, X } from 'lucide-react';

interface DealsFeedProps {
  deals: CombinedCumulDeal[];
  loading?: boolean;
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
  'Animaux',
];

const STORES = ['Tous', 'Carrefour', 'E.Leclerc', 'Intermarché', 'Auchan'];

export const DealsFeed: React.FC<DealsFeedProps> = ({
  deals,
  loading = false,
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
  onResetFilters,
}) => {
  const hasActiveFilters = Boolean(
    search || selectedCategory !== 'Toutes' || selectedStore !== 'Tous' || onlyProfitable || onlyFree
  );

  return (
    <section aria-label="Catalogue des bons plans" className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="bg-[#111827] border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <label htmlFor="deals-search-input" className="sr-only">
              Rechercher par produit, marque ou code EAN
            </label>
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="deals-search-input"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par produit, marque (Ariel, Dove, Pampers) ou code EAN..."
              className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[#0B1120] border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400 transition-colors duration-150"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Quick toggle buttons */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={() => setOnlyProfitable(!onlyProfitable)}
              aria-pressed={onlyProfitable}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap ${
                onlyProfitable
                  ? 'bg-emerald-400 text-slate-950 border border-emerald-300'
                  : 'bg-[#0B1120] hover:bg-slate-800 text-slate-200 border border-slate-700'
              }`}
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Bénéficiaires (+€)</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyFree(!onlyFree)}
              aria-pressed={onlyFree}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-colors duration-150 flex items-center gap-1.5 whitespace-nowrap ${
                onlyFree
                  ? 'bg-amber-400 text-slate-950 border border-amber-300'
                  : 'bg-[#0B1120] hover:bg-slate-800 text-slate-200 border border-slate-700'
              }`}
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>100% Remboursés</span>
            </button>
          </div>
        </div>

        {/* Store pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1.5 mr-1 flex-shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            Enseigne :
          </span>
          {STORES.map((st) => {
            const active = selectedStore === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStore(st)}
                aria-pressed={active}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-semibold transition-colors duration-150 flex-shrink-0 ${
                  active
                    ? 'bg-emerald-400 text-slate-950 font-bold'
                    : 'bg-[#0B1120] text-slate-300 border border-slate-700/80 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>

        {/* Category pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs border-t border-slate-800 pt-3">
          <span className="text-slate-400 font-semibold flex items-center gap-1.5 mr-1 flex-shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            Rayon :
          </span>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg font-semibold transition-colors duration-150 flex-shrink-0 ${
                  active
                    ? 'bg-emerald-400 text-slate-950 font-bold'
                    : 'bg-[#0B1120] text-slate-300 border border-slate-700/80 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header count */}
      <div
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 px-1"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span>
            {loading ? (
              'Chargement des opportunités...'
            ) : (
              <>
                Trouvé <span className="text-white font-bold tabular-nums">{deals.length}</span>{' '}
                opportunité{deals.length > 1 ? 's' : ''} de cumul actif
              </>
            )}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-emerald-400 hover:text-emerald-300 hover:underline font-semibold inline-flex items-center gap-1.5 py-1"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser les filtres</span>
            </button>
          )}
        </div>
      </div>

      {/* Deals Grid */}
      {loading ? (
        <div
          aria-busy="true"
          aria-label="Chargement des offres"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="bg-[#111827] border border-slate-800 rounded-2xl p-4 space-y-4"
            >
              <div className="flex justify-between">
                <div className="h-5 w-24 rounded-full bg-slate-800" />
                <div className="h-5 w-28 rounded-full bg-slate-800" />
              </div>
              <div className="flex gap-3">
                <div className="w-20 h-20 rounded-xl bg-slate-800 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-slate-800" />
                  <div className="h-4 w-full rounded bg-slate-800" />
                  <div className="h-3 w-32 rounded bg-slate-800" />
                </div>
              </div>
              <div className="h-20 rounded-xl bg-slate-900 border border-slate-800" />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="h-10 rounded-xl bg-slate-800" />
                <div className="h-10 rounded-xl bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : deals.length > 0 ? (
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
        <div className="text-center py-16 bg-[#111827] border border-slate-800 rounded-3xl p-8">
          <div className="w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Search className="w-7 h-7" aria-hidden="true" />
          </div>
          <h3 className="font-display text-lg font-bold text-white mb-2">
            Aucun bon plan ne correspond à vos filtres
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            Essayez de chercher une autre marque ou réinitialisez les critères pour voir tous les cumuls disponibles.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs transition-colors duration-150"
          >
            Afficher toutes les offres
          </button>
        </div>
      )}
    </section>
  );
};
