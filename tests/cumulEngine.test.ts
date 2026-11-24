import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CumulEngine } from '../server/engine/cumulEngine.js';
import type { RawDeal } from '../server/types.js';

const barcode = '9999912345678';

function offer(overrides: Partial<RawDeal> = {}): RawDeal {
  return {
    id: 'sample', source: 'shopmium', sourceName: 'Source locale',
    sourceType: 'cashback_app', title: 'Produit test', brand: 'Démo', ean: [barcode],
    category: 'Alimentaire', discountType: 'fixed_amount', discountValue: 1,
    basePriceEstimate: 10, imageUrl: '', validUntil: '2030-01-01', eligibleStores: [],
    conditions: '', directUrl: '', ...overrides,
  };
}

test('only the exact barcode selects a product', () => {
  const engine = new CumulEngine();
  engine.mergeRawDeals([offer()]);
  assert.equal(engine.lookupBarcode(''), undefined);
  assert.equal(engine.lookupBarcode(barcode.slice(0, 7)), undefined);
  assert.equal(engine.lookupBarcode(' ' + barcode + ' ')?.ean, barcode);
});

test('converts percentage refunds, keeps matching coupons and ignores duplicate rows', () => {
  const engine = new CumulEngine();
  const discount = offer({ discountType: 'percentage', discountValue: 25, ean: [barcode, barcode] });
  const coupon = offer({ id: 'paper', sourceType: 'printable_coupon', source: 'coupon_network' });
  engine.mergeRawDeals([discount, discount, coupon]);
  const result = engine.lookupBarcode(barcode);
  assert.equal(result?.basePrice, 10);
  assert.equal(result?.cashbacks.length, 1);
  assert.equal(result?.totalDiscount, 3.5);
  assert.equal(result?.netPrice, 6.5);
});

test('a store offer without listed stores is still usable and a free item has zero net cost', () => {
  const engine = new CumulEngine();
  engine.mergeRawDeals([offer({ sourceType: 'direct_discount', discountType: 'free', discountValue: 0 })]);
  const result = engine.lookupBarcode(barcode);
  assert.equal(result?.store, 'Source locale');
  assert.equal(result?.netPrice, 0);
  assert.equal(result?.isFree, true);
});

test('an offer with a remaining cost is excluded from free products', () => {
  const engine = new CumulEngine();
  engine.mergeRawDeals([offer({ discountValue: 9.95 })]);
  assert.equal(engine.lookupBarcode(barcode)?.netPrice, 0.05);
  assert.equal(engine.getDeals({ onlyFree: true }).some(deal => deal.ean === barcode), false);
});
