export type SourceKey = 
  | 'shopmium'
  | 'coupon_network'
  | 'envie_de_plus'
  | 'ma_vie_en_couleurs'
  | 'mon_avis_le_rend_gratuit'
  | 'fidmarques'
  | 'quoty'
  | 'dix_pourcent'
  | 'carrefour'
  | 'leclerc'
  | 'intermarche'
  | 'auchan';

export type Category = 
  | 'Entretien & Lessive'
  | 'Hygiène & Beauté'
  | 'Alimentaire'
  | 'Boissons'
  | 'Bébé & Enfant'
  | 'Animaux';

export interface RawDeal {
  id: string;
  source: SourceKey;
  sourceName: string;
  sourceType: 'cashback_app' | 'printable_coupon' | 'store_loyalty' | 'free_test' | 'direct_discount';
  title: string;
  brand: string;
  ean: string[];
  category: Category;
  discountType: 'fixed_amount' | 'percentage' | 'free';
  discountValue: number;
  basePriceEstimate?: number;
  imageUrl: string;
  validUntil: string;
  eligibleStores: string[];
  conditions: string;
  directUrl: string;
}

export interface StoreDiscount {
  source: string;
  label: string;
  type: 'immediate' | 'cagnotte';
  amount: number;
}

export interface CouponReduction {
  source: SourceKey;
  sourceName: string;
  type: 'printable' | 'digital';
  label: string;
  amount: number;
  url: string;
}

export interface CashbackReduction {
  source: SourceKey;
  sourceName: string;
  label: string;
  amount: number;
  url: string;
}

export interface StepAction {
  step: number;
  phase: 'avant_magasin' | 'en_magasin' | 'apres_magasin';
  action: string;
  tip: string;
  badge?: string;
}

export interface CombinedCumulDeal {
  id: string;
  title: string;
  brand: string;
  category: Category;
  imageUrl: string;
  ean: string;
  store: string;
  basePrice: number;
  storeDiscount?: StoreDiscount;
  coupons: CouponReduction[];
  cashbacks: CashbackReduction[];
  totalDiscount: number;
  netPrice: number;
  discountPercent: number;
  isProfitable: boolean;
  isFree: boolean;
  profitAmount: number;
  steps: StepAction[];
  difficulty: 'Facile' | 'Moyen' | 'Expert';
  popularityScore: number;
  expirationDate: string;
}

export interface BasketItem {
  deal: CombinedCumulDeal;
  quantity: number;
}

export interface BasketOptimizationResult {
  items: BasketItem[];
  totalBasePrice: number;
  totalStoreDiscounts: number;
  totalCoupons: number;
  totalCashbacks: number;
  totalNetToPay: number;
  totalFinalCost: number;
  totalGain: number;
  savingsPercentage: number;
  breakdownByStore: Record<string, {
    itemsCount: number;
    basePrice: number;
    finalCost: number;
    gain: number;
  }>;
  checklist: StepAction[];
}

export interface AppDirectoryEntry {
  id: SourceKey;
  name: string;
  tagline: string;
  category: 'Cashback Ticket' | 'Bons à imprimer' | 'Test 100% Remboursé' | 'Carte Fidélité' | 'Banque / Cashback';
  description: string;
  reimbursementSpeed: string;
  paymentMethod: string;
  keyRule: string;
  potentialPerMonth: string;
  nelsonTip: string;
  logo: string;
  websiteUrl: string;
}
