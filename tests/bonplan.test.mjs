import test from 'node:test';
import assert from 'node:assert/strict';
import { dealabs, enviedebienmanger, mavieencouleurs, poulpeo, returns, verify, dates, storeName } from '../collect/sources.mjs';
import { live, stack, totals, when, freshness, matchProduct, search } from '../src/core.ts';

const NOW = '2026-12-23T08:00:00.000Z';
const item = (title, merchant, text = '', date = 'Wed, 23 Dec 2026 06:30:49 +0100') => `<item><pepper:merchant ${merchant}/><title><![CDATA[${title}]]></title><description><![CDATA[${text}]]></description><link>https://www.dealabs.com/bons-plans/x-349?utm=1</link><pubDate>${date}</pubDate></item>`;

test('lit une promo : prix, part carte, dates', () => {
  const [o] = dealabs(item('Steak x10 (Via 5,2€ sur la Carte de Fidélité)', 'name="Intermarché" price="10,08€"', 'Offre valable du 29/12/2026 au 10/01/2027'));
  assert.deepEqual([o.store, o.title, o.price, o.card, o.from, o.until], ['Intermarché', 'Steak x10', 10.08, 5.2, '2026-12-29', '2027-01-10']);
  assert.equal(totals([o]).till, 15.28);
  assert.equal(when(o, '2026-12-23'), 'Dès le 29/12');
});
test('lit un bon et refuse épuisé ou expiré', () => {
  const card = (id, until, extra = '') => `<div class="views-row ui card column"><div class="br-center-txt"><div>A valoir sur l&#039;achat de 2 paquets de Mikado<div class="br-legal">Jusqu’au ${until}</div></div></div><div class="discount-coupon ${extra}" id="node-${id}"><div class="title-info"><i></i><span>Mikado</span></div><div class="coupon-price"><div content="2.1">`;
  const raw = mavieencouleurs(card(1, '31/12/2026') + card(2, '30/11/2026') + card(3, '31/12/2026', 'br-outstock-item'), NOW);
  const { kept, rejected } = verify(raw, NOW);
  assert.equal(kept.length, 1); assert.equal(kept[0].off, 2.1); assert.equal(kept[0].title, '2 paquets de Mikado');
  assert.deepEqual(rejected, { expirée: 1, épuisée: 1 });
});
test('écarte ce qui ne sert pas aux courses', () => {
  const xml = item('Machine à pain', 'name="Amazon" price="80€"') + item('Goûter offert', '') + item('Œufs - Marseille (13)', 'name="Lidl" price="0,83€"') + item('Café', 'name="Lidl" price="3€"', '', 'Wed, 02 Dec 2026 06:30:49 +0100');
  assert.equal(verify(dealabs(xml), NOW).kept.length, 0);
  assert.equal(storeName('Carrefour Market'), 'Carrefour');
});
test('une date sans année passe bien le nouvel an', () => {
  assert.equal(dates("jusqu'au 05/01", NOW).until, '2027-01-05');
  assert.equal(dates("jusqu'au 45/13", NOW).until, null);
});
test("l'application retire elle-même les offres périmées ou refusées", () => {
  const o = { id: 'a', kind: 'promo', store: 'Lidl', brand: '', title: 'Café moulu Lavazza', price: 3, card: 0, off: 0, published: NOW, from: null, until: '2026-12-24', url: '' };
  assert.equal(live([o], [], '2026-12-24').length, 1);
  assert.equal(live([o], [], '2026-12-25').length, 0);
  assert.equal(live([o], ['a'], '2026-12-24').length, 0);
  assert.equal(live([{ ...o, until: null }], [], '2027-01-02').length, 0);
  assert.equal(matchProduct([o], 'Lavazza,Luigi', 'Qualità Oro').length, 1);
  assert.equal(matchProduct([o], 'Lava', '').length, 0);
  assert.equal(search([o], 'cafe', 'Aldi').length, 0);
  assert.equal(search([o], 'cafe', '').length, 1);
  assert.equal(freshness(NOW, Date.parse('2026-12-27T08:00:00Z')).ok, false);
});
test('cumul : chaque retour est reconnu, le prix final est juste', () => {
  assert.deepEqual(returns("Capsules (via 5,05€ en bon d’achat et ODR 2,53€)", 'ODR Shopmium 25%'), { card: 0, voucher: 5.05, odr: 2.53, app: 'Shopmium' });
  assert.deepEqual(returns('Café (Via 6,6€ sur la Carte de Fidélité & 10€ en bons d\'achat)'), { card: 6.6, voucher: 10, odr: 0, app: null });
  assert.deepEqual(returns('Lot de 2 (500 g, 3€ le kilo)'), { card: 0, voucher: 0, odr: 0, app: null });
  const [o] = dealabs(item('Yaourts Siggis x8 (via 1€ sur la carte et ODR 0,50€)', 'name="Carrefour" price="1,50€"'));
  assert.equal(o.title, 'Yaourts Siggis x8');
  const bon = { ...o, id: 'b', kind: 'bon', store: null, brand: 'Siggis', price: null, card: 0, odr: 0, off: 0.5 };
  const p = stack(o, [o, bon], [{ store: 'Carrefour', rate: 4, app: 'Poulpeo', where: '', url: '' }]);
  assert.equal(p.start, 3); assert.deepEqual(p.steps.map(s => [s.label, s.amount, s.sure]), [['Bon de la marque', .5, false], ['Carte cadeau', .1, false], ['Carte de fidélité', 1, true], ['Remboursement', .5, true]]);
  assert.equal(p.end, .9); assert.equal(p.percent, 70);
});
test('rayon entier, bons des marques et cartes cadeaux', () => {
  const [r] = dealabs(item("50% remboursés en Bons d'Achat dès 10€ d'Achat sur les Cafés", 'name="Carrefour"')); assert.equal(r.kind, 'rayon'); assert.equal(verify([r], NOW).kept.length, 1);
  const [e] = enviedebienmanger('<div data-br-id="27" class=" views-row"><div class="product__logo"> <img src="/a.png" alt="La Laitière" /></div><div class="discount__amount">-0,40</div><div class="product__title x">Velours de Crème</div><input value="mobile"></div>', NOW);
  assert.deepEqual([e.id, e.brand, e.off, e.app], ['edbm-27', 'La Laitière', .4, 'Imprimer ou se faire rembourser']);
  const offer = (n, r, t = 'giftcard-cashback') => `<div data-offer-id="1" data-validity="instore" data-sort-cashback="${r}" data-sort-name="${n}" data-offer-type="${t}" >`;
  assert.deepEqual(poulpeo(offer('Carrefour', '3') + offer('Carrefour', '3.6') + offer('Zara', '5') + offer('Auchan', '9', 'cashback')).map(g => [g.store, g.rate]), [['Carrefour', 3.6]]);
});
