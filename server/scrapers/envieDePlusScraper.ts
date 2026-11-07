import { BaseScraper } from './baseScraper.js';
import { RawDeal, SourceKey } from '../types.js';

export class EnvieDePlusScraper extends BaseScraper {
  source: SourceKey = 'envie_de_plus';
  sourceName = 'Envie de Plus (P&G)';

  async scrape(): Promise<RawDeal[]> {
    return this.getFallbackDeals();
  }

  async getFallbackDeals(): Promise<RawDeal[]> {
    return [
      {
        id: 'edp-ariel-01',
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus (P&G)',
        sourceType: 'printable_coupon',
        title: 'Ariel All-in-1 Pods Lessive Capsules Original (38 lavages)',
        brand: 'Ariel',
        ean: ['8001090123456'],
        category: 'Entretien & Lessive',
        discountType: 'fixed_amount',
        discountValue: 3.00,
        imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-30',
        eligibleStores: ['Tous supermarchés'],
        conditions: 'Bon imprimable ou remboursement en ligne P&G.',
        directUrl: 'https://www.enviedeplus.com'
      },
      {
        id: 'edp-lenor-02',
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus (P&G)',
        sourceType: 'printable_coupon',
        title: 'Lenor Adoucissant Souffle Précieux Parfum Durable (48 lavages)',
        brand: 'Lenor',
        ean: ['8001841345678'],
        category: 'Entretien & Lessive',
        discountType: 'fixed_amount',
        discountValue: 1.50,
        imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-28',
        eligibleStores: ['Tous supermarchés'],
        conditions: 'Valable sur le flacon 48 lavages.',
        directUrl: 'https://www.enviedeplus.com'
      },
      {
        id: 'edp-oralb-03',
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus (P&G)',
        sourceType: 'printable_coupon',
        title: 'Oral-B Dentifrice Pro-Expert Protection Professionnelle (75ml)',
        brand: 'Oral-B',
        ean: ['4015600876543'],
        category: 'Hygiène & Beauté',
        discountType: 'fixed_amount',
        discountValue: 1.50,
        imageUrl: 'https://images.unsplash.com/photo-1559591937-e62fb330bc1f?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-25',
        eligibleStores: ['Tous'],
        conditions: 'Valable dans tous les hypermarchés et supermarchés.',
        directUrl: 'https://www.enviedeplus.com'
      },
      {
        id: 'edp-pampers-04',
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus (P&G)',
        sourceType: 'printable_coupon',
        title: 'Pampers Harmonie Couches Bébé Taille 4 (46 couches)',
        brand: 'Pampers',
        ean: ['8001841789012'],
        category: 'Bébé & Enfant',
        discountType: 'fixed_amount',
        discountValue: 4.00,
        imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=400&q=80',
        validUntil: '2026-11-29',
        eligibleStores: ['Tous supermarchés'],
        conditions: 'Bon imprimable 1 fois par compte membre.',
        directUrl: 'https://www.enviedeplus.com'
      }
    ];
  }
}
