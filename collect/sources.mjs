// Lecture des sources ouvertes. Chaque fonction reçoit le texte de la page et rend des offres brutes.
const ENT = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', euro: '€', eacute: 'é', egrave: 'è', agrave: 'à' };
export const decode = s => String(s || '')
  .replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
export const clean = s => decode(String(s || '').replace(/<!\[CDATA\[|\]\]>/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
export const euros = s => { const m = String(s || '').replace(/[\s\u00a0\u202f]/g, '').match(/(\d+(?:[.,]\d+)?)/); return m ? +m[1].replace(',', '.') : null; };
export const isoDate = (d, m, y) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

const STORES = [
  [/^carrefour/i, 'Carrefour'], [/leclerc/i, 'E.Leclerc'], [/^intermarch/i, 'Intermarché'], [/^auchan/i, 'Auchan'],
  [/^lidl/i, 'Lidl'], [/^aldi/i, 'Aldi'], [/^netto$/i, 'Netto'], [/^monoprix/i, 'Monoprix'], [/^casino/i, 'Casino'],
  [/^(super u|hyper u|u express|magasins u|coop[ée]rative u|syst[èe]me u)/i, 'Magasins U'], [/^cora/i, 'Cora'],
  [/^franprix/i, 'Franprix'], [/^picard/i, 'Picard'], [/^action$/i, 'Action'], [/^grand frais/i, 'Grand Frais'],
];
export const storeName = s => STORES.find(([r]) => r.test(String(s || '').trim()))?.[1] || null;

// « du 29/12/2026 au 10/01/2027 », « jusqu'au 05/01 »
export function dates(text, published) {
  const y0 = new Date(published).getFullYear(), pub = new Date(published);
  const make = (d, m, y) => {
    if (+d > 31 || +m > 12 || !+d || !+m) return null;
    let year = y ? (+y < 100 ? 2000 + +y : +y) : y0;
    if (!y && new Date(isoDate(d, m, year)) < pub - 60 * 864e5) year++;
    return isoDate(d, m, year);
  };
  const D = String.raw`(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{4}|\d{2}))?`;
  let m = text.match(new RegExp(`du\\s+${D}\\s+au\\s+${D}`, 'i'));
  if (m) return { from: make(m[1], m[2], m[3]), until: make(m[4], m[5], m[6]) };
  m = text.match(new RegExp(`jusqu.{1,3}au\\s+${D}`, 'i'));
  return { from: null, until: m ? make(m[1], m[2], m[3]) : null };
}

export function dealabs(xml) {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map(x => {
    const tag = n => x.match(new RegExp(`<${n}>([\\s\\S]*?)</${n}>`))?.[1] || '';
    const merchant = x.match(/<pepper:merchant([^>]*)>/)?.[1] || '';
    const name = decode(merchant.match(/name="([^"]*)"/)?.[1]);
    const price = euros(merchant.match(/price="([^"]*)"/)?.[1]);
    const rawTitle = clean(tag('title')), text = clean(tag('description'));
    const published = new Date(tag('pubDate')).toISOString();
    // Sur Dealabs, le prix affiché tient déjà compte de ce qui revient sur la carte.
    const card = euros(rawTitle.match(/via\s+([\d.,\s]+)\s*€\s+(?:sur|de|en)\s+[^)]*(?:carte|fid|cagnott)/i)?.[1]);
    const link = decode(tag('link')).split('?')[0];
    return {
      id: 'dealabs-' + (link.match(/(\d+)$/)?.[1] || link), source: 'dealabs', kind: 'promo',
      store: storeName(name), brand: '', title: rawTitle.replace(/\s*\((?:via|sélection de)[^)]*\)/gi, '').replace(/^\[[^\]]*\]\s*/, ''),
      price, card: card || 0, off: 0, published, url: link, stock: true, ...dates(rawTitle + ' ' + text, published),
    };
  });
}

export function mavieencouleurs(html, now) {
  const seen = new Map();
  for (const x of html.split(/(?=<div class="views-row ui card column">)/)) {
    const id = x.match(/id="node-(\d+)"/)?.[1];
    if (!id || seen.has(id)) continue;
    const off = euros(x.match(/coupon-price"><div content="([\d.]+)/)?.[1]);
    const until = x.match(/Jusqu.{1,3}au (\d\d)\/(\d\d)\/(\d{4})/);
    const title = clean(x.match(/br-center-txt"><div>([\s\S]*?)<\/?div/)?.[1]).replace(/^[àa] valoir sur l.achat (?:de |d.)?/i, '');
    if (!off || !title) continue;
    seen.set(id, {
      id: 'mvc-' + id, source: 'mavieencouleurs', kind: 'bon', store: null,
      brand: clean(x.match(/title-info">[\s\S]*?<span>([^<]*)<\/span>/)?.[1]), title: title[0].toUpperCase() + title.slice(1),
      price: null, card: 0, off, published: now, from: null, until: until ? isoDate(until[1], until[2], until[3]) : null,
      url: 'https://www.mavieencouleurs.fr/bons-de-reduction', stock: !x.includes('br-outstock-item'),
    });
  }
  return [...seen.values()];
}

// Une offre n'est publiée que si elle passe tous ces contrôles.
export function reject(o, now) {
  const today = now.slice(0, 10), age = (new Date(now) - new Date(o.published)) / 864e5;
  if (!o.title || !/^https:\/\//.test(o.url)) return 'illisible';
  if (o.kind === 'promo' && !o.store) return 'pas un supermarché';
  if (o.kind === 'promo' && /\((\d{2}|2[AB])\)/.test(o.title)) return 'une seule ville';
  if (o.kind === 'promo' && !(o.price >= 0 && o.price !== null)) return 'sans prix';
  if (!o.stock) return 'épuisée';
  if (o.until && o.until < today) return 'expirée';
  if (o.from && o.until && o.from > o.until) return 'dates incohérentes';
  if (!o.until && age > 7) return 'trop ancienne sans date de fin';
  return null;
}
export function verify(offers, now) {
  const kept = [], rejected = {}, ids = new Set();
  for (const o of offers) {
    const why = ids.has(o.id) ? 'en double' : reject(o, now);
    if (why) rejected[why] = (rejected[why] || 0) + 1;
    else { ids.add(o.id); const { stock, ...rest } = o; kept.push(rest); }
  }
  return { kept, rejected };
}
