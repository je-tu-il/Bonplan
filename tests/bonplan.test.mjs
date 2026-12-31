import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { anticriseFiche, anticriseListe, bestGifts, dealabs, ebuyclub, enviedebienmanger, igraal, mavieencouleurs, poulpeo, returns, verify, dates, storeName } from '../collect/sources.mjs';
import { live, stack, totals, when, freshness, matchProduct, search } from '../src/core.ts';
import {
  AFFILIATE_DISCLOSURE,
  AUTO_RENEW_TERMS,
  BONPLAN_PRO_PLANS,
  computeMonthlySavings,
  getExpiringVouchers,
  isPartnerAffiliateUrl,
  offerSavingsAmount,
} from '../src/monetization.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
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
test('Anti-Crise : magasin, dates et promos des autres applications', () => {
  const cell = (slug, title, brand, end) => `<div class="catalogue-item col new"> <a href="https://anti-crise.fr/les-bons-plans-courses/${slug}/" class="info"><img title="${title}"/></a><h6><strong>${brand}</strong><div class="offer-date">${end}</div></h6></div>`;
  const list = anticriseListe('<div id="all-catalogue">' + cell('roquefort', 'Roquefort SOCIETE chez Leclerc (22/12 &#8211; 02/01)', 'SOCIETE', 'Fin le 02/01/2027')
    + cell('bieres', 'Intermarché E-Coupon : 20% en Avantage Carte sur le Fromage (28/12 – 03/01)', 'Multi', 'Fin le 03/01/2027') + cell('kleenex', 'Mouchoirs Kleenex (partout)', 'Kleenex', ''), NOW);
  assert.deepEqual(list.map(i => [i.store, i.title, i.from, i.until]), [['E.Leclerc', 'Roquefort SOCIETE', '2026-12-22', '2027-01-02'], ['Intermarché', '20% en Avantage Carte sur le Fromage', '2026-12-28', '2027-01-03'], [null, 'Mouchoirs Kleenex', null, null]]);
  const row = (n, v, a = '') => `<h4 class="title"> ${n}: </h4> <div class="div_info"> <h4>${v}</h4>${a}</div>`;
  const page = row('Produit', '2 Roqueforts') + row('Promotion ', 'Remise fidélité - "60% sur le 2ème"') + row('Prix du produit', '4.98€ avant remise - <span>3.49€ après remise</span>')
    + row('Bon de réduction à imprimer sur Envie de Bien Manger', '0.80€ de réduction pour l’achat de 1 produit', '<a href="https://anti-crise.fr/bon">x</a>') + row('Bon de réduction en magasin', '0.60€ de réduction pour l’achat de 1 produit')
    + row('Offre de remboursement sur PC sur EDBM (Remb)', '0.80€ de remboursement pour l’achat de 1 produit') + row('Offre de remboursement sur Application sur 10pourcent', '10% de remboursement pour l’achat de 2 produits') + row('Offre de remboursement sur Application sur FidMe', '3.00€ de remboursement pour l’achat de 3 produits');
  const o = anticriseFiche(page, list[0], NOW);
  assert.deepEqual([o.kind, o.title, o.price, o.card, o.extras.length], ['promo', '2 Roqueforts SOCIETE', 3.49, 1.49, 5]);
  assert.deepEqual(o.extras.map(x => x.app), ['Envie de Bien Manger', 'Bon à prendre en magasin', 'Envie de Bien Manger', '10pourcent', 'FidMe']);
  const p = stack(o, [o]);
  // Bon et remboursement ne viennent jamais du même organisateur ; une offre pour 3 produits ne compte pas quand on en achète 2.
  assert.deepEqual(p.steps.map(s => [s.label, s.amount]), [['Bon de réduction', .8], ['Carte de fidélité', 1.49], ['Remboursement', .5]]);
  assert.equal(p.end, 2.19);
  assert.equal(verify([o, anticriseFiche('', list[1], NOW)], NOW).kept.length, 2);
  assert.equal(anticriseListe('page changée', NOW).length, 0);
});
test('cartes cadeaux : meilleur taux par enseigne', () => {
  const e = ebuyclub("<span>CASHBACK EN BON D&#x27;ACHAT<!-- --> <!-- -->MONOPRIX MAGASINS</span></a><span>CASHBACK EN BON D&#x27;ACHAT</span><span></span><div>3,5<!-- -->%</div>");
  const i = igraal('{\\"name\\":\\"Carrefour Courses\\",\\"logo\\":\\"/a.jpg\\",\\"activeVouchersCount\\":10,\\"activeGiftCard\\":{\\"userCashbackPercentValue\\":4,');
  assert.deepEqual(bestGifts([...e, ...i, { store: 'Carrefour', rate: 3.6 }]).map(g => [g.store, g.rate]), [['Carrefour', 4], ['Monoprix', 3.5]]);
});

test('Bonplan+ : tableau de bord économies mensuelles & alertes bons expirants', () => {
  const [promo] = dealabs(item('Yaourts Siggis x8 (via 1€ sur la carte et ODR 0,50€)', 'name="Carrefour" price="1,50€"'));
  const bon = { ...promo, id: 'bon-1', kind: 'bon', store: 'Lidl', brand: 'Lavazza', price: null, card: 0, odr: 0, off: 1.25 };
  assert.equal(offerSavingsAmount(promo, [promo], []), 1.5);
  assert.equal(offerSavingsAmount(bon, [promo, bon], []), 1.25);

  const summary = computeMonthlySavings([promo, bon], [promo, bon], [], '2026-12');
  assert.equal(summary.totalSaved, 2.75);
  assert.equal(summary.checkedCount, 2);
  assert.equal(summary.projectedYearly, 33);
  assert.deepEqual(summary.byStore, [
    { store: 'Carrefour', saved: 1.5, count: 1 },
    { store: 'Lidl', saved: 1.25, count: 1 },
  ]);

  const alerts = getExpiringVouchers([
    { id: 'v1', name: 'Café', until: '2026-12-22', image: '' },
    { id: 'v2', name: 'Pâtes', until: '2026-12-23', image: '' },
    { id: 'v3', name: 'Lessive', until: '2026-12-26', image: '' },
    { id: 'v4', name: 'Thé', until: '2026-12-30', image: '' },
  ], '2026-12-23', 3);
  assert.deepEqual(alerts.map(a => [a.voucher.id, a.daysLeft, a.severity]), [
    ['v1', -1, 'expired'],
    ['v2', 0, 'urgent'],
    ['v3', 3, 'soon'],
  ]);
});

test('Bonplan+ : offres Pro, mentions Apple 3.1.2, affiliation et conformité CI/Privacy', () => {
  assert.equal(BONPLAN_PRO_PLANS.length, 2);
  assert.equal(BONPLAN_PRO_PLANS[0].priceEur, 1.99);
  assert.equal(BONPLAN_PRO_PLANS[0].trialDays, 3);
  assert.equal(BONPLAN_PRO_PLANS[1].priceEur, 14.99);
  assert.equal(BONPLAN_PRO_PLANS[1].trialDays, 3);
  assert.match(AUTO_RENEW_TERMS.fr, /24 heures/);
  assert.match(AUTO_RENEW_TERMS.en, /24 hours/);
  assert.match(AFFILIATE_DISCLOSURE.fr, /partenaire/i);
  assert.match(AFFILIATE_DISCLOSURE.en, /partner/i);
  assert.equal(isPartnerAffiliateUrl('https://www.shopmium.com/fr'), true);

  const privacyManifest = readFileSync(resolve(ROOT, 'PrivacyInfo.xcprivacy'), 'utf8');
  assert.match(privacyManifest, /NSPrivacyAccessedAPICategoryUserDefaults/);
  assert.match(privacyManifest, /CA92\.1/);

  const workflow = readFileSync(resolve(ROOT, '.github/workflows/mobile.yml'), 'utf8');
  assert.match(workflow, /npm test/);
  assert.match(workflow, /ITSAppUsesNonExemptEncryption/);
  assert.match(workflow, /PrivacyInfo\.xcprivacy/);
  assert.match(workflow, /MARKETING_VERSION=1\.2\.0 CURRENT_PROJECT_VERSION=3/);
});
