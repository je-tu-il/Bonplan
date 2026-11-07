import { BaseScraper } from './baseScraper.js';
import { RawDeal, SourceKey } from '../types.js';

export class MaVieEnCouleursScraper extends BaseScraper {
  source: SourceKey = 'ma_vie_en_couleurs';
  sourceName = 'Ma Vie En Couleurs';

  async scrape(): Promise<RawDeal[]> {
    return this.getFallbackDeals();
  }

  async getFallbackDeals(): Promise<RawDeal[]> {
    return [
      {
        id: 'mvec-granola-01',
        source: 'ma_vie_en_couleurs',
        sourceName: 'Ma Vie En Couleurs',
        sourceType: 'printable_coupon',
        title: 'LU Granola Chocolat au Lait (Lot de 2 x 200g)',
        brand: 'LU',
        ean: ['7622210123456'],
        category: 'Alimentaire',
        discountType: 'fixed_amount',
        discountValue: 1.00,
        imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-28',
        eligibleStores: ['Tous supermarchés'],
        conditions: 'Bon imprimable 1€ sur le lot de 2.',
        directUrl: 'https://www.mavieencouleurs.fr'
      },
      {
        id: 'mvec-dove-02',
        source: 'ma_vie_en_couleurs',
        sourceName: 'Ma Vie En Couleurs',
        sourceType: 'printable_coupon',
        title: 'Dove Gel Douche Nutrition Intense Peau Sèche (400ml)',
        brand: 'Dove',
        ean: ['8710447234567'],
        category: 'Hygiène & Beauté',
        discountType: 'fixed_amount',
        discountValue: 1.20,
        imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-26',
        eligibleStores: ['Tous supermarchés'],
        conditions: 'Bon imprimable sur flacon 400ml.',
        directUrl: 'https://www.mavieencouleurs.fr'
      },
      {
        id: 'mvec-carte-noire-03',
        source: 'ma_vie_en_couleurs',
        sourceName: 'Ma Vie En Couleurs',
        sourceType: 'printable_coupon',
        title: 'Carte Noire Café Moulu Pur Arabica Expresso (Lot 2 x 250g)',
        brand: 'Carte Noire',
        ean: ['3662123456789'],
        category: 'Boissons',
        discountType: 'fixed_amount',
        discountValue: 2.00,
        imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-21',
        eligibleStores: ['Tous'],
        conditions: 'Bon à imprimer sur le lot de 2 paquets.',
        directUrl: 'https://www.mavieencouleurs.fr'
      }
    ];
  }
}
