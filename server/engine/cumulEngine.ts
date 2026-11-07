import { CombinedCumulDeal, RawDeal, StepAction, StoreDiscount, CouponReduction, CashbackReduction } from '../types.js';
import { INITIAL_COMBINED_DEALS } from '../data/initialDeals.js';

export class CumulEngine {
  private combinedDeals: CombinedCumulDeal[] = [...INITIAL_COMBINED_DEALS];

  public getDeals(filters?: {
    search?: string;
    category?: string;
    store?: string;
    onlyProfitable?: boolean;
    onlyFree?: boolean;
  }): CombinedCumulDeal[] {
    let result = [...this.combinedDeals];

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(d => 
        d.title.toLowerCase().includes(q) ||
        d.brand.toLowerCase().includes(q) ||
        d.ean.includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    }

    if (filters?.category && filters.category !== 'Toutes') {
      result = result.filter(d => d.category === filters.category);
    }

    if (filters?.store && filters.store !== 'Tous') {
      result = result.filter(d => d.store === filters.store);
    }

    if (filters?.onlyProfitable) {
      result = result.filter(d => d.isProfitable);
    }

    if (filters?.onlyFree) {
      result = result.filter(d => d.isFree);
    }

    return result.sort((a, b) => {
      // Sort: profitable first, then highest percentage
      if (a.isProfitable && !b.isProfitable) return -1;
      if (!a.isProfitable && b.isProfitable) return 1;
      return b.discountPercent - a.discountPercent;
    });
  }

  public getDealById(id: string): CombinedCumulDeal | undefined {
    return this.combinedDeals.find(d => d.id === id);
  }

  public lookupBarcode(ean: string): CombinedCumulDeal | undefined {
    return this.combinedDeals.find(d => d.ean === ean || d.ean.includes(ean));
  }

  /**
   * Cross-match raw deals from different sources to generate multi-app cumuls
   */
  public mergeRawDeals(rawDeals: RawDeal[]): CombinedCumulDeal[] {
    const dealsByEan = new Map<string, RawDeal[]>();

    for (const raw of rawDeals) {
      for (const ean of raw.ean) {
        if (!dealsByEan.has(ean)) {
          dealsByEan.set(ean, []);
        }
        dealsByEan.get(ean)!.push(raw);
      }
    }

    // Combine matching products
    for (const [ean, list] of dealsByEan.entries()) {
      const existing = this.combinedDeals.find(d => d.ean === ean);
      if (existing) continue;

      // Extract parts
      const storeDeal = list.find(d => d.sourceType === 'store_loyalty' || d.sourceType === 'direct_discount');
      const couponDeals = list.filter(d => d.sourceType === 'printable_coupon');
      const cashbackDeals = list.filter(d => d.sourceType === 'cashback_app');

      if (!storeDeal && couponDeals.length === 0 && cashbackDeals.length === 0) continue;

      const basePrice = storeDeal?.basePriceEstimate || 4.50;
      let storeDiscount: StoreDiscount | undefined;

      if (storeDeal) {
        const amount = storeDeal.discountType === 'percentage'
          ? Number(((basePrice * storeDeal.discountValue) / 100).toFixed(2))
          : storeDeal.discountValue;

        storeDiscount = {
          source: storeDeal.sourceName,
          label: `${storeDeal.discountValue}% ${storeDeal.conditions}`,
          type: storeDeal.sourceType === 'store_loyalty' ? 'cagnotte' : 'immediate',
          amount
        };
      }

      const coupons: CouponReduction[] = couponDeals.map(c => ({
        source: c.source,
        sourceName: c.sourceName,
        type: 'printable',
        label: c.title,
        amount: c.discountValue,
        url: c.directUrl
      }));

      const cashbacks: CashbackReduction[] = cashbackDeals.map(cb => ({
        source: cb.source,
        sourceName: cb.sourceName,
        label: cb.title,
        amount: cb.discountValue,
        url: cb.directUrl
      }));

      const totalStore = storeDiscount?.amount || 0;
      const totalCoupons = coupons.reduce((sum, c) => sum + c.amount, 0);
      const totalCashbacks = cashbacks.reduce((sum, cb) => sum + cb.amount, 0);
      const totalDiscount = Number((totalStore + totalCoupons + totalCashbacks).toFixed(2));
      const netPrice = Number((basePrice - totalDiscount).toFixed(2));
      const discountPercent = Number(((totalDiscount / basePrice) * 100).toFixed(1));
      const isProfitable = netPrice < 0;
      const isFree = netPrice <= 0.10;

      const primary = storeDeal || couponDeals[0] || cashbackDeals[0];

      const steps: StepAction[] = [];
      let stepNum = 1;

      if (coupons.length > 0) {
        steps.push({
          step: stepNum++,
          phase: 'avant_magasin',
          action: `Imprimer le bon de réduction (${coupons.map(c => `${c.sourceName}: ${c.amount}€`).join(', ')})`,
          tip: 'Imprimez avant vos courses depuis votre espace membre.',
          badge: 'Bons papier'
        });
      }

      steps.push({
        step: stepNum++,
        phase: 'en_magasin',
        action: `Passage en caisse chez ${storeDeal ? storeDeal.eligibleStores[0] : 'le magasin de votre choix'}`,
        tip: 'Présentez la carte de fidélité et donnez vos coupons papier.',
        badge: 'Caisse'
      });

      if (cashbacks.length > 0) {
        steps.push({
          step: stepNum++,
          phase: 'apres_magasin',
          action: `Scanner le ticket sur ${cashbacks.map(cb => cb.sourceName).join(' et ')}`,
          tip: 'Photo bien nette du ticket entier.',
          badge: 'Cashback'
        });
      }

      const newDeal: CombinedCumulDeal = {
        id: `cumul-auto-${ean}-${Date.now()}`,
        title: primary.title,
        brand: primary.brand,
        category: primary.category,
        imageUrl: primary.imageUrl,
        ean,
        store: storeDeal ? (storeDeal.eligibleStores[0].includes('Carrefour') ? 'Carrefour' : storeDeal.eligibleStores[0].includes('Leclerc') ? 'E.Leclerc' : 'Intermarché') : 'Carrefour',
        basePrice,
        storeDiscount,
        coupons,
        cashbacks,
        totalDiscount,
        netPrice,
        discountPercent,
        isProfitable,
        isFree,
        profitAmount: isProfitable ? Math.abs(netPrice) : 0,
        difficulty: isProfitable ? 'Moyen' : 'Facile',
        popularityScore: 85,
        expirationDate: primary.validUntil,
        steps
      };

      this.combinedDeals.push(newDeal);
    }

    return this.combinedDeals;
  }
}
