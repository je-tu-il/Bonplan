export type Offer = {
  id: string; source: string; kind: 'promo' | 'bon' | 'rayon'; store: string | null; brand: string; title: string;
  price: number | null; card: number; voucher?: number; odr?: number; app?: string | null; drive?: boolean; off: number; published: string; from: string | null; until: string | null; url: string; extras?: Extra[];
};
/* Ce qu'une autre application ajoute sur le même produit : un montant, ou un pourcentage, pour `per` articles achetés */
export type Extra = { kind: 'bon' | 'odr'; app: string; amount: number | null; percent: number | null; per: number; url: string };
export type Source = { id: string; name: string; ok: boolean; read: number; kept: number; rejected: Record<string, number>; failed: number };
export type Feed = { updated: string; sources: Source[]; gifts?: Gift[]; offers: Offer[] };
export type Gift = { store: string; rate: number; app: string; where: string; url: string };
export type Voucher = { id: string; name: string; until: string; image: string };

export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const eur = (n: number) => n.toFixed(2).replace('.', ',') + ' €';
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const short = (iso: string) => iso.slice(8, 10) + '/' + iso.slice(5, 7);

// L'application revérifie les dates elle-même : le fichier peut dater de la veille.
export function live(offers: Offer[], hidden: string[], today: string) {
  return offers.filter(o => !hidden.includes(o.id) && !(o.until && o.until < today)
    && !(!o.until && days(o.published.slice(0, 10), today) > 7));
}
export function search(offers: Offer[], q: string, store: string) {
  const words = plain(q).split(/\s+/).filter(Boolean);
  return offers.filter(o => (!store || o.store === store || o.store === null)
    && words.every(w => plain(`${o.title} ${o.brand} ${o.store || ''}`).includes(w)));
}
export function when(o: Offer, today: string) {
  if (o.from && o.from > today) return `Dès le ${short(o.from)}`;
  if (!o.until) return 'Date de fin non précisée';
  const n = days(today, o.until);
  return n === 0 ? 'Dernier jour' : n === 1 ? 'Finit demain' : `Jusqu'au ${short(o.until)}`;
}
export function freshness(updated: string, now = Date.now()) {
  const h = (now - Date.parse(updated)) / 36e5;
  if (h < 1) return { ok: true, text: "Vérifié à l'instant" };
  if (h < 48) return { ok: true, text: h < 24 ? `Vérifié il y a ${Math.floor(h)} h` : 'Vérifié hier' };
  return { ok: false, text: `Pas vérifié depuis ${Math.floor(h / 24)} jours` };
}
// Le prix annoncé tient compte de la carte : en caisse, on avance prix + part carte.
export function totals(offers: Offer[]) {
  const sum = (f: (o: Offer) => number) => Math.round(offers.reduce((s, o) => s + f(o), 0) * 100) / 100;
  return { till: sum(till), card: sum(o => o.card + (o.voucher || 0)), odr: sum(o => o.odr || 0), off: sum(o => o.off) };
}
export const till = (o: Offer) => cents((o.price || 0) + o.card + (o.voucher || 0) + (o.odr || 0));
const cents = (n: number) => Math.round(n * 100) / 100;

/* Le cumul : chaque avantage est d'une nature différente, c'est ce qui permet de les additionner.
   sûr = annoncé par l'offre elle-même ; à vérifier = notre rapprochement, soumis aux conditions du bon. */
export type Step = { label: string; how: string; amount: number; sure: boolean; url: string };
export function stack(o: Offer, offers: Offer[], gifts: Gift[] = []) {
  const start = till(o), steps: Step[] = [];
  const add = (label: string, how: string, amount: number, sure: boolean, url: string) => { if (amount >= .01) steps.push({ label, how, amount: cents(amount), sure, url }); };
  if (o.kind !== 'promo' || !start) return { start: 0, steps, end: 0, saved: 0, percent: 0 };
  const words = ` ${plain(o.title).replace(/[^a-z0-9]+/g, ' ')} `;
  const units = +(o.title.match(/^(\d{1,2})\s/)?.[1] || 1);
  const worth = (x: Extra) => x.per > units ? 0 : x.amount ?? start / units * x.per * (x.percent || 0) / 100;
  const pick = (kind: Extra['kind'], not?: string) => (o.extras || []).filter(x => x.kind === kind && x.app !== not && worth(x) > 0 && worth(x) < start).sort((a, b) => worth(b) - worth(a))[0];
  // Un seul bon et un seul remboursement par produit, et jamais les deux chez le même organisateur
  const coupon = pick('bon'), refund = pick('odr', coupon?.app);
  if (coupon) add('Bon de réduction', coupon.app, worth(coupon), false, coupon.url);
  const bon = coupon ? undefined : offers.filter(b => b.kind === 'bon' && b.brand.length > 2 && b.off < start && b.brand.split(',').some(x => x.trim().length > 2 && words.includes(` ${plain(x).replace(/[^a-z0-9]+/g, ' ').trim()} `))).sort((a, b) => b.off - a.off)[0];
  if (bon) add('Bon de la marque', `${bon.brand}, à donner en caisse`, bon.off, false, bon.url);
  const paid = start - (coupon ? worth(coupon) : bon?.off || 0), gift = gifts.find(g => g.store === o.store && !(o.drive && g.where === 'en magasin'));
  if (gift) add('Carte cadeau', `Achetée sur ${gift.app}, ${String(gift.rate).replace('.', ',')} % rendus`, paid * gift.rate / 100, false, gift.url);
  add('Carte de fidélité', `Crédité sur ta carte ${o.store}`, o.card, true, o.url);
  add("Bon d'achat", `Remis par ${o.store}, pour la prochaine fois`, o.voucher || 0, true, o.url);
  add('Remboursement', o.app ? `Photo du ticket sur ${o.app}` : 'Photo du ticket après la caisse', o.odr || 0, true, o.url);
  if (refund && !o.odr) add('Remboursement', `Avec ${refund.app}, photo du ticket`, Math.min(worth(refund), paid), false, refund.url);
  const saved = cents(steps.reduce((s, x) => s + x.amount, 0));
  return { start, steps, saved, end: Math.max(0, cents(start - saved)), percent: Math.round(saved / start * 100) };
}

/* Une couleur par enseigne : fond, et texte lisible dessus */
const COLORS: Record<string, [string, string]> = {
  Carrefour: ['#1249a8', '#fff'], 'E.Leclerc': ['#f08300', '#1c1200'], 'Intermarché': ['#d3141c', '#fff'], Auchan: ['#00694b', '#fff'],
  Lidl: ['#ffe000', '#0a2f7a'], Aldi: ['#0b2a5b', '#fff'], Netto: ['#ffc600', '#5a0a0a'], Monoprix: ['#8a1538', '#fff'], Casino: ['#5b2d82', '#fff'],
  'Magasins U': ['#0a7ec2', '#fff'], Cora: ['#b5121b', '#fff'], Franprix: ['#e4572e', '#1d0a04'], Picard: ['#1c86c7', '#fff'], Action: ['#007fae', '#fff'], 'Grand Frais': ['#3f7d20', '#fff'], Match: ['#c4122f', '#fff'], Spar: ['#00703c', '#fff'], Bi1: ['#7a1fa2', '#fff'],
};
export const colors = (store: string | null) => store ? COLORS[store] || ['#33403a', '#fff'] : ['#b3125a', '#fff'];
export const byStore = (offers: Offer[]) => {
  const m = new Map<string, Offer[]>();
  for (const o of offers) { const k = o.store || 'Tous les magasins'; m.set(k, [...(m.get(k) || []), o]); }
  return [...m];
};
// Cherche les offres d'un produit scanné, par marque puis par mots du nom.
export function matchProduct(offers: Offer[], brands: string, name: string) {
  const b = plain(brands).split(',').map(s => s.trim()).filter(s => s.length > 1);
  return offers.filter(o => { const t = ` ${plain(o.title + ' ' + o.brand)} `.replace(/[^a-z0-9]+/g, ' '); return b.some(x => t.includes(` ${x.replace(/[^a-z0-9]+/g, ' ')} `)); })
    .sort((x, y) => score(y, name) - score(x, name));
}
const score = (o: Offer, name: string) => plain(name).split(/\W+/).filter(w => w.length > 3 && plain(o.title).includes(w)).length;
