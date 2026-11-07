import { BasketItem, BasketOptimizationResult, CombinedCumulDeal, StepAction } from '../types.js';

export class BasketOptimizerEngine {
  public optimize(items: BasketItem[]): BasketOptimizationResult {
    let totalBasePrice = 0;
    let totalStoreDiscounts = 0;
    let totalCoupons = 0;
    let totalCashbacks = 0;

    const breakdownByStore: Record<string, {
      itemsCount: number;
      basePrice: number;
      finalCost: number;
      gain: number;
    }> = {};

    const checklist: StepAction[] = [];
    let stepCounter = 1;

    // Collect all required pre-shopping printable coupons
    const couponsToPrint: { sourceName: string; label: string; amount: number; qty: number }[] = [];
    for (const item of items) {
      const deal = item.deal;
      const qty = item.quantity;

      totalBasePrice += deal.basePrice * qty;
      const storeDisc = (deal.storeDiscount?.amount || 0) * qty;
      totalStoreDiscounts += storeDisc;

      const cpnAmount = deal.coupons.reduce((sum, c) => sum + c.amount, 0) * qty;
      totalCoupons += cpnAmount;

      for (const c of deal.coupons) {
        couponsToPrint.push({
          sourceName: c.sourceName,
          label: c.label,
          amount: c.amount,
          qty
        });
      }

      const cbAmount = deal.cashbacks.reduce((sum, cb) => sum + cb.amount, 0) * qty;
      totalCashbacks += cbAmount;

      // Group by store
      const storeName = deal.store || 'Supermarché Général';
      if (!breakdownByStore[storeName]) {
        breakdownByStore[storeName] = {
          itemsCount: 0,
          basePrice: 0,
          finalCost: 0,
          gain: 0
        };
      }
      breakdownByStore[storeName].itemsCount += qty;
      breakdownByStore[storeName].basePrice += deal.basePrice * qty;
      const itemFinalCost = deal.netPrice * qty;
      breakdownByStore[storeName].finalCost += itemFinalCost;
      breakdownByStore[storeName].gain += (deal.totalDiscount * qty);
    }

    if (couponsToPrint.length > 0) {
      checklist.push({
        step: stepCounter++,
        phase: 'avant_magasin',
        action: `Imprimer ${couponsToPrint.length} bon(s) de réduction`,
        tip: couponsToPrint.map(c => `• [${c.sourceName}] ${c.label} (-${c.amount.toFixed(2)}€)`).join('\n'),
        badge: 'Impression coupons'
      });
    }

    // Cash register step per store
    const storeNames = Object.keys(breakdownByStore);
    for (const store of storeNames) {
      checklist.push({
        step: stepCounter++,
        phase: 'en_magasin',
        action: `Courses chez ${store} (${breakdownByStore[store].itemsCount} article(s))`,
        tip: `Passez votre carte de fidélité ${store} pour récupérer les cagnottes et remettez vos coupons papier à l'hôte(sse) de caisse.`,
        badge: store
      });
    }

    // Cashbacks to claim
    const cashbacksByApp = new Map<string, number>();
    for (const item of items) {
      for (const cb of item.deal.cashbacks) {
        cashbacksByApp.set(cb.sourceName, (cashbacksByApp.get(cb.sourceName) || 0) + (cb.amount * item.quantity));
      }
    }

    if (cashbacksByApp.size > 0) {
      const summary = Array.from(cashbacksByApp.entries())
        .map(([app, total]) => `• ${app} : scanner vos tickets (+${total.toFixed(2)}€ reversés)`)
        .join('\n');

      checklist.push({
        step: stepCounter++,
        phase: 'apres_magasin',
        action: `Scanner le ticket sur vos ${cashbacksByApp.size} applications`,
        tip: summary,
        badge: 'Remboursements'
      });
    }

    const totalGain = totalStoreDiscounts + totalCoupons + totalCashbacks;
    const totalNetToPay = Math.max(0, totalBasePrice - totalStoreDiscounts - totalCoupons);
    const totalFinalCost = totalBasePrice - totalGain;
    const savingsPercentage = totalBasePrice > 0 ? (totalGain / totalBasePrice) * 100 : 0;

    return {
      items,
      totalBasePrice: Number(totalBasePrice.toFixed(2)),
      totalStoreDiscounts: Number(totalStoreDiscounts.toFixed(2)),
      totalCoupons: Number(totalCoupons.toFixed(2)),
      totalCashbacks: Number(totalCashbacks.toFixed(2)),
      totalNetToPay: Number(totalNetToPay.toFixed(2)),
      totalFinalCost: Number(totalFinalCost.toFixed(2)),
      totalGain: Number(totalGain.toFixed(2)),
      savingsPercentage: Number(savingsPercentage.toFixed(1)),
      breakdownByStore,
      checklist
    };
  }
}
