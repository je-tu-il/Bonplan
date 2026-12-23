export type Offer = {
  id: string; source: string; kind: 'promo' | 'bon'; store: string | null; brand: string; title: string;
  price: number | null; card: number; off: number; published: string; from: string | null; until: string | null; url: string;
};
export type Source = { id: string; name: string; ok: boolean; read: number; kept: number; rejected: Record<string, number>; failed: number };
export type Feed = { updated: string; sources: Source[]; offers: Offer[] };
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
  const card = sum(o => o.card), off = sum(o => o.off), net = sum(o => o.price || 0);
  return { till: Math.round((net + card) * 100) / 100, card, off };
}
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
