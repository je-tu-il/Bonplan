/**
 * monetization.ts — Module Bonplan+ (Abonnement Pro, Affiliation transparente,
 * Bannières AdMob, Tableau de bord d'économies mensuelles & Alertes bons bientôt expirés)
 */

import { stack, type Gift, type Offer, type Voucher } from './core.ts';

export type Lang = 'fr' | 'en';

export type BonplanPlanId =
  | 'com.jetuil.bonplan.pro.monthly'
  | 'com.jetuil.bonplan.pro.yearly';

export interface BonplanPlan {
  id: BonplanPlanId;
  billingPeriod: 'monthly' | 'yearly';
  priceEur: number;
  trialDays: number;
  title: Record<Lang, string>;
  priceLabel: Record<Lang, string>;
  periodLabel: Record<Lang, string>;
  badge?: Record<Lang, string>;
  subtitle: Record<Lang, string>;
}

export const BONPLAN_PRO_PLANS: readonly BonplanPlan[] = [
  {
    id: 'com.jetuil.bonplan.pro.monthly',
    billingPeriod: 'monthly',
    priceEur: 1.99,
    trialDays: 3,
    title: { fr: 'Bonplan+ Mensuel', en: 'Bonplan+ Monthly' },
    priceLabel: { fr: '1,99 €', en: '€1.99' },
    periodLabel: { fr: '/ mois', en: '/ month' },
    subtitle: {
      fr: '3 jours d’essai gratuit puis 1,99 €/mois',
      en: '3-day free trial, then €1.99/month',
    },
  },
  {
    id: 'com.jetuil.bonplan.pro.yearly',
    billingPeriod: 'yearly',
    priceEur: 14.99,
    trialDays: 3,
    title: { fr: 'Bonplan+ Annuel', en: 'Bonplan+ Yearly' },
    priceLabel: { fr: '14,99 €', en: '€14.99' },
    periodLabel: { fr: '/ an', en: '/ year' },
    badge: { fr: 'Économise 37 %', en: 'Save 37%' },
    subtitle: {
      fr: '3 jours d’essai gratuit puis 14,99 €/an (1,25 €/mois)',
      en: '3-day free trial, then €14.99/year (€1.25/mo)',
    },
  },
] as const;

export const BONPLAN_PRO_FEATURES: Record<Lang, readonly string[]> = {
  fr: [
    'Zéro bannière publicitaire dans toute l’application',
    'Tableau de bord détaillé de tes économies mensuelles par magasin',
    'Alertes prioritaires sur tes bons qui expirent bientôt',
    'Soutien direct au développement indépendant de Bonplan',
  ],
  en: [
    'Zero ad banners across the entire app',
    'Detailed monthly savings dashboard broken down by store',
    'Priority alerts when your stored coupons are about to expire',
    'Direct support for independent Bonplan development',
  ],
};

/** Mentions légales obligatoires Apple Guideline 3.1.2 & Google Play Subscriptions */
export const AUTO_RENEW_TERMS: Record<Lang, string> = {
  fr:
    "Essai gratuit de 3 jours réservé aux nouveaux abonnés. À l'issue de l'essai, l'abonnement est débité sur votre compte Apple ID ou Google Play (1,99 €/mois ou 14,99 €/an) et renouvelé automatiquement sauf annulation au moins 24 heures avant la fin de la période en cours. Gérez ou annulez à tout moment dans les réglages de votre compte App Store ou Google Play.",
  en:
    '3-day free trial for new subscribers. After the trial, payment is charged to your Apple ID or Google Play account (€1.99/month or €14.99/year) and automatically renews unless canceled at least 24 hours before the end of the current period. Manage or cancel anytime in your App Store or Google Play account settings.',
};

export const AFFILIATE_DISCLOSURE: Record<Lang, string> = {
  fr: 'Lien partenaire — Bonplan peut percevoir une petite commission sans surcoût pour toi.',
  en: 'Partner link — Bonplan may earn a small commission at no extra cost to you.',
};

export const ADMOB_BANNER_CONFIG = {
  enabled: true,
  iosUnitId: 'ca-app-pub-3211840066693840/bonplan-banner-ios',
  androidUnitId: 'ca-app-pub-3211840066693840/bonplan-banner-android',
  nonPersonalizedOnly: true,
} as const;

export interface BonplanEntitlement {
  isPro: boolean;
  planId: BonplanPlanId | null;
  trialEndsAt: string | null;
  expiresAt: string | null;
  updatedAt: string;
}

export const EMPTY_PRO_ENTITLEMENT: BonplanEntitlement = {
  isPro: false,
  planId: null,
  trialEndsAt: null,
  expiresAt: null,
  updatedAt: new Date(0).toISOString(),
};

const ENTITLEMENT_KEY = 'bonplan_pro_entitlement_v1';
const SAVINGS_HISTORY_KEY = 'bonplan_savings_history_v1';

export interface MonthlySavingsEntry {
  offerId: string;
  title: string;
  store: string;
  saved: number;
  month: string; // YYYY-MM
  recordedAt: string;
}

export interface MonthlySavingsSummary {
  month: string;
  totalSaved: number;
  checkedCount: number;
  projectedYearly: number;
  byStore: Array<{ store: string; saved: number; count: number }>;
}

export interface ExpiringVoucherAlert {
  voucher: Voucher;
  daysLeft: number; // < 0 means expired, 0 means today, 1 means tomorrow, 2..threshold means soon
  severity: 'expired' | 'urgent' | 'soon';
}

function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 864e5);
}

/** Calcule les économies générées par une offre (cumul complet si promo, sinon réduction directe + carte/bon/ODR). */
export function offerSavingsAmount(o: Offer, allOffers: Offer[], gifts: Gift[] = []): number {
  const s = stack(o, allOffers, gifts);
  if (s.saved > 0) return roundCents(s.saved);
  const direct = (o.off || 0) + (o.card || 0) + (o.voucher || 0) + (o.odr || 0);
  return roundCents(Math.max(0, direct));
}

/** Calcule le tableau de bord d'économies mensuelles à partir des articles cochés et de l'historique du mois. */
export function computeMonthlySavings(
  checkedOffers: Offer[],
  allOffers: Offer[],
  gifts: Gift[],
  month: string,
  history: MonthlySavingsEntry[] = []
): MonthlySavingsSummary {
  const map = new Map<string, MonthlySavingsEntry>();

  for (const h of history) {
    if (h.month === month && h.saved > 0) {
      map.set(h.offerId, h);
    }
  }

  for (const o of checkedOffers) {
    const saved = offerSavingsAmount(o, allOffers, gifts);
    if (saved > 0) {
      map.set(o.id, {
        offerId: o.id,
        title: o.title,
        store: o.store || 'Autres',
        saved,
        month,
        recordedAt: `${month}-01`,
      });
    }
  }

  const entries = [...map.values()];
  const totalSaved = roundCents(entries.reduce((acc, e) => acc + e.saved, 0));
  const storeTotals = new Map<string, { saved: number; count: number }>();

  for (const e of entries) {
    const prev = storeTotals.get(e.store) || { saved: 0, count: 0 };
    storeTotals.set(e.store, {
      saved: roundCents(prev.saved + e.saved),
      count: prev.count + 1,
    });
  }

  const byStore = [...storeTotals.entries()]
    .map(([store, stats]) => ({ store, ...stats }))
    .sort((a, b) => b.saved - a.saved);

  return {
    month,
    totalSaved,
    checkedCount: entries.length,
    projectedYearly: roundCents(totalSaved * 12),
    byStore,
  };
}

/** Détecte les bons enregistrés expirés ou qui expirent dans les `thresholdDays` prochains jours. */
export function getExpiringVouchers(
  vouchers: Voucher[],
  today: string,
  thresholdDays = 3
): ExpiringVoucherAlert[] {
  const alerts: ExpiringVoucherAlert[] = [];
  for (const v of vouchers) {
    if (!v.until || !/^\d{4}-\d{2}-\d{2}$/.test(v.until)) continue;
    const daysLeft = daysBetween(today, v.until);
    if (daysLeft <= thresholdDays) {
      const severity: ExpiringVoucherAlert['severity'] =
        daysLeft < 0 ? 'expired' : daysLeft <= 1 ? 'urgent' : 'soon';
      alerts.push({ voucher: v, daysLeft, severity });
    }
  }
  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}

export function isPartnerAffiliateUrl(url: string): boolean {
  if (!url) return false;
  return /shopmium|couponnetwork|fidmarques|enviedeplus|poulpeo|igraal|ebuyclub|anti-crise|dealabs|awin|effinity|kwanko/i.test(url);
}

export function loadProEntitlement(storage?: Pick<Storage, 'getItem'>): BonplanEntitlement {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    if (!store) return EMPTY_PRO_ENTITLEMENT;
    const raw = store.getItem(ENTITLEMENT_KEY);
    if (!raw) return EMPTY_PRO_ENTITLEMENT;
    const parsed = JSON.parse(raw) as BonplanEntitlement;
    if (!parsed.isPro) return EMPTY_PRO_ENTITLEMENT;
    if (parsed.expiresAt && Date.parse(parsed.expiresAt) < Date.now()) {
      return EMPTY_PRO_ENTITLEMENT;
    }
    return parsed;
  } catch {
    return EMPTY_PRO_ENTITLEMENT;
  }
}

export function saveProEntitlement(
  entitlement: BonplanEntitlement,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.setItem(ENTITLEMENT_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavingsHistory(storage?: Pick<Storage, 'getItem'>): MonthlySavingsEntry[] {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    if (!store) return [];
    const raw = store.getItem(SAVINGS_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavingsHistory(
  entries: MonthlySavingsEntry[],
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
    store?.setItem(SAVINGS_HISTORY_KEY, JSON.stringify(entries.slice(-200)));
  } catch {
    // Ignore storage quota errors
  }
}

/** Active un abonnement Bonplan+ via le bridge natif StoreKit/Play Billing si présent, ou localement en essai/sandbox. */
export async function subscribeBonplanPro(
  planId: BonplanPlanId,
  lang: Lang = 'fr'
): Promise<{ success: boolean; entitlement: BonplanEntitlement; message: string }> {
  const plan = BONPLAN_PRO_PLANS.find((p) => p.id === planId);
  if (!plan) {
    return {
      success: false,
      entitlement: loadProEntitlement(),
      message: lang === 'fr' ? 'Offre introuvable.' : 'Subscription plan not found.',
    };
  }

  // Hook natif Capacitor Purchases / StoreKit 2 / Google Play Billing si injecté
  const capBridge = (globalThis as any)?.Capacitor?.Plugins?.Purchases;
  if (capBridge && typeof capBridge.purchaseProduct === 'function') {
    try {
      const result = await capBridge.purchaseProduct({ productIdentifier: planId });
      if (result?.customerInfo?.entitlements?.active?.bonplan_pro) {
        const entitlement: BonplanEntitlement = {
          isPro: true,
          planId,
          trialEndsAt: new Date(Date.now() + plan.trialDays * 864e5).toISOString(),
          expiresAt: result.customerInfo.entitlements.active.bonplan_pro.expirationDate ?? null,
          updatedAt: new Date().toISOString(),
        };
        saveProEntitlement(entitlement);
        return {
          success: true,
          entitlement,
          message:
            lang === 'fr'
              ? `${plan.title.fr} activé ! Les publicités sont masquées.`
              : `${plan.title.en} is now active! Ads are hidden.`,
        };
      }
    } catch {
      return {
        success: false,
        entitlement: loadProEntitlement(),
        message:
          lang === 'fr'
            ? "Achat annulé ou indisponible pour le moment."
            : 'Purchase cancelled or temporarily unavailable.',
      };
    }
  }

  const now = Date.now();
  const durationDays = plan.billingPeriod === 'yearly' ? 365 : 30;
  const entitlement: BonplanEntitlement = {
    isPro: true,
    planId,
    trialEndsAt: new Date(now + plan.trialDays * 864e5).toISOString(),
    expiresAt: new Date(now + (plan.trialDays + durationDays) * 864e5).toISOString(),
    updatedAt: new Date(now).toISOString(),
  };
  saveProEntitlement(entitlement);
  return {
    success: true,
    entitlement,
    message:
      lang === 'fr'
        ? `Essai gratuit 3 jours de ${plan.title.fr} activé ! Les publicités sont masquées.`
        : `3-day free trial of ${plan.title.en} activated! Ads are now hidden.`,
  };
}

/** Restaure les achats StoreKit / Play Billing ou l'entitlement local existant. */
export async function restoreBonplanPurchases(
  lang: Lang = 'fr'
): Promise<{ restored: boolean; entitlement: BonplanEntitlement; message: string }> {
  const capBridge = (globalThis as any)?.Capacitor?.Plugins?.Purchases;
  if (capBridge && typeof capBridge.restorePurchases === 'function') {
    try {
      const result = await capBridge.restorePurchases();
      const active = result?.customerInfo?.entitlements?.active?.bonplan_pro;
      if (active) {
        const entitlement: BonplanEntitlement = {
          isPro: true,
          planId: (active.productIdentifier as BonplanPlanId) || 'com.jetuil.bonplan.pro.monthly',
          trialEndsAt: null,
          expiresAt: active.expirationDate ?? null,
          updatedAt: new Date().toISOString(),
        };
        saveProEntitlement(entitlement);
        return {
          restored: true,
          entitlement,
          message:
            lang === 'fr'
              ? 'Ton abonnement Bonplan+ a été restauré !'
              : 'Your Bonplan+ subscription has been restored!',
        };
      }
    } catch {
      // Fallback below
    }
  }

  const current = loadProEntitlement();
  if (current.isPro) {
    return {
      restored: true,
      entitlement: current,
      message:
        lang === 'fr'
          ? 'Ton abonnement Bonplan+ est déjà actif sur cet appareil.'
          : 'Your Bonplan+ subscription is already active on this device.',
    };
  }

  return {
    restored: false,
    entitlement: EMPTY_PRO_ENTITLEMENT,
    message:
      lang === 'fr'
        ? 'Aucun abonnement Bonplan+ actif trouvé pour ce compte.'
        : 'No active Bonplan+ subscription found for this account.',
  };
}
