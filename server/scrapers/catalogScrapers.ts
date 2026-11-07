import { BaseScraper } from './baseScraper.js';
import { RawDeal, SourceKey } from '../types.js';

export class CatalogScraper extends BaseScraper {
  source: SourceKey;
  sourceName: string;
  private defaultDeals: RawDeal[];

  constructor(source: SourceKey, sourceName: string, defaultDeals: RawDeal[]) {
    super();
    this.source = source;
    this.sourceName = sourceName;
    this.defaultDeals = defaultDeals;
  }

  async scrape(): Promise<RawDeal[]> {
    return this.getFallbackDeals();
  }

  async getFallbackDeals(): Promise<RawDeal[]> {
    return this.defaultDeals;
  }
}

export function createCarrefourScraper(): CatalogScraper {
  return new CatalogScraper('carrefour', 'Carrefour Catalogue', [
    {
      id: 'crf-ariel-01',
      source: 'carrefour',
      sourceName: 'Carrefour Catalogue',
      sourceType: 'store_loyalty',
      title: 'Ariel All-in-1 Pods Lessive Capsules Original (38 lavages)',
      brand: 'Ariel',
      ean: ['8001090123456'],
      category: 'Entretien & Lessive',
      discountType: 'percentage',
      discountValue: 70,
      basePriceEstimate: 15.90,
      imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-20',
      eligibleStores: ['Carrefour Hypermarché', 'Carrefour Market'],
      conditions: '70% cagnotté sur la carte Carrefour.',
      directUrl: 'https://www.carrefour.fr'
    },
    {
      id: 'crf-granola-02',
      source: 'carrefour',
      sourceName: 'Carrefour Catalogue',
      sourceType: 'direct_discount',
      title: 'LU Granola Chocolat au Lait (Lot de 2 x 200g)',
      brand: 'LU',
      ean: ['7622210123456'],
      category: 'Alimentaire',
      discountType: 'percentage',
      discountValue: 34,
      basePriceEstimate: 2.79,
      imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-28',
      eligibleStores: ['Carrefour'],
      conditions: 'Remise immédiate de 34% en caisse.',
      directUrl: 'https://www.carrefour.fr'
    },
    {
      id: 'crf-pampers-03',
      source: 'carrefour',
      sourceName: 'Carrefour Catalogue',
      sourceType: 'store_loyalty',
      title: 'Pampers Harmonie Couches Bébé Taille 4 (46 couches)',
      brand: 'Pampers',
      ean: ['8001841789012'],
      category: 'Bébé & Enfant',
      discountType: 'percentage',
      discountValue: 70,
      basePriceEstimate: 22.90,
      imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-24',
      eligibleStores: ['Carrefour Hypermarché'],
      conditions: '70% cagnotté carte Carrefour.',
      directUrl: 'https://www.carrefour.fr'
    }
  ]);
}

export function createLeclercScraper(): CatalogScraper {
  return new CatalogScraper('leclerc', 'E.Leclerc Catalogue', [
    {
      id: 'lec-lenor-01',
      source: 'leclerc',
      sourceName: 'E.Leclerc Catalogue',
      sourceType: 'store_loyalty',
      title: 'Lenor Adoucissant Souffle Précieux Parfum Durable (48 lavages)',
      brand: 'Lenor',
      ean: ['8001841345678'],
      category: 'Entretien & Lessive',
      discountType: 'percentage',
      discountValue: 50,
      basePriceEstimate: 4.85,
      imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-22',
      eligibleStores: ['E.Leclerc'],
      conditions: '50% en Ticket E.Leclerc crédité sur votre carte.',
      directUrl: 'https://www.e.leclerc'
    },
    {
      id: 'lec-dove-02',
      source: 'leclerc',
      sourceName: 'E.Leclerc Catalogue',
      sourceType: 'store_loyalty',
      title: 'Dove Gel Douche Nutrition Intense Peau Sèche (400ml)',
      brand: 'Dove',
      ean: ['8710447234567'],
      category: 'Hygiène & Beauté',
      discountType: 'percentage',
      discountValue: 34,
      basePriceEstimate: 3.49,
      imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-26',
      eligibleStores: ['E.Leclerc'],
      conditions: '34% en Ticket E.Leclerc.',
      directUrl: 'https://www.e.leclerc'
    },
    {
      id: 'lec-puget-03',
      source: 'leclerc',
      sourceName: 'E.Leclerc Catalogue',
      sourceType: 'store_loyalty',
      title: 'Puget Huile d’Olive Vierge Extra Bio Équilibrée (75cl)',
      brand: 'Puget',
      ean: ['3124480123456'],
      category: 'Alimentaire',
      discountType: 'percentage',
      discountValue: 34,
      basePriceEstimate: 8.90,
      imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-23',
      eligibleStores: ['E.Leclerc'],
      conditions: '34% en Ticket E.Leclerc.',
      directUrl: 'https://www.e.leclerc'
    }
  ]);
}

export function createIntermarcheScraper(): CatalogScraper {
  return new CatalogScraper('intermarche', 'Intermarché Catalogue', [
    {
      id: 'itm-oralb-01',
      source: 'intermarche',
      sourceName: 'Intermarché Catalogue',
      sourceType: 'store_loyalty',
      title: 'Oral-B Dentifrice Pro-Expert Protection Professionnelle (75ml)',
      brand: 'Oral-B',
      ean: ['4015600876543'],
      category: 'Hygiène & Beauté',
      discountType: 'percentage',
      discountValue: 50,
      basePriceEstimate: 2.95,
      imageUrl: 'https://images.unsplash.com/photo-1559591937-e62fb330bc1f?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-25',
      eligibleStores: ['Intermarché'],
      conditions: '50% cagnottés sur carte Intermarché.',
      directUrl: 'https://www.intermarche.com'
    },
    {
      id: 'itm-purina-02',
      source: 'intermarche',
      sourceName: 'Intermarché Catalogue',
      sourceType: 'store_loyalty',
      title: 'Purina ONE Croquettes Chat Stérilisé Saumon (1.5kg)',
      brand: 'Purina',
      ean: ['7613035123456'],
      category: 'Animaux',
      discountType: 'percentage',
      discountValue: 50,
      basePriceEstimate: 7.95,
      imageUrl: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=400&q=80',
      validUntil: '2026-11-26',
      eligibleStores: ['Intermarché'],
      conditions: '50% cagnottés sur la carte.',
      directUrl: 'https://www.intermarche.com'
    }
  ]);
}
