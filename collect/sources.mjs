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
  [/^match$/i, 'Match'], [/^spar$/i, 'Spar'], [/^bi1$/i, 'Bi1'],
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

// « (via 5,05€ en bon d'achat et ODR 2,53€) » : ce qui revient après la caisse, et sous quelle forme.
export function returns(title, text = '') {
  const out = { card: 0, voucher: 0, odr: 0, app: null };
  for (const [, inside] of title.matchAll(/\(([^)]*)\)/g)) {
    if (!/via|odr|rembours|cagnott|carte|bons? d.achat/i.test(inside)) continue;
    for (const part of inside.split(/\s(?:et|puis)\s|[&+]/i)) {
      const n = euros(part.match(/(\d+(?:[.,]\d+)?)\s*€/)?.[1]);
      if (!n) continue;
      if (/odr|rembours|shopmium|coupon network|quoty/i.test(part)) out.odr += n;
      else if (/bons? d.achat/i.test(part)) out.voucher += n;
      else if (/carte|fid|cagnott/i.test(part)) out.card += n;
    }
  }
  if (out.odr) out.app = ['Shopmium', 'Coupon Network', 'Quoty', 'FidMarques'].find(a => (title + text).toLowerCase().includes(a.toLowerCase())) || null;
  return out;
}

export function dealabs(xml) {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) || []).map(x => {
    const tag = n => x.match(new RegExp(`<${n}>([\\s\\S]*?)</${n}>`))?.[1] || '';
    const merchant = x.match(/<pepper:merchant([^>]*)>/)?.[1] || '';
    const name = decode(merchant.match(/name="([^"]*)"/)?.[1]);
    const price = euros(merchant.match(/price="([^"]*)"/)?.[1]);
    const rawTitle = clean(tag('title')), text = clean(tag('description'));
    const published = new Date(tag('pubDate')).toISOString();
    // Sur Dealabs, le prix affiché tient déjà compte de tout ce qui revient ensuite.
    const rayon = price === null && /\d+\s*%|\d+\s*€\s*(?:offerts?|rembours|en bons?)/i.test(rawTitle) && /rembours|bons? d.achat|cagnott|carte de fid|offert|[ée]conomies/i.test(rawTitle);
    const link = decode(tag('link')).split('?')[0];
    return {
      id: 'dealabs-' + (link.match(/(\d+)$/)?.[1] || link), source: 'dealabs', kind: rayon ? 'rayon' : 'promo',
      store: storeName(name), brand: '', title: rawTitle.replace(/\s*\((?:via|sélection de|[^)]*\bODR\b)[^)]*\)/gi, '').replace(/^\[[^\]]*\]\s*/, ''),
      price, drive: /drive/i.test(name), ...returns(rawTitle, text), off: 0, published, url: link, stock: true, ...dates(rawTitle + ' ' + text, published),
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
      price: null, card: 0, voucher: 0, odr: 0, app: null, off, published: now, from: null, until: until ? isoDate(until[1], until[2], until[3]) : null,
      url: 'https://www.mavieencouleurs.fr/bons-de-reduction', stock: !x.includes('br-outstock-item'),
    });
  }
  return [...seen.values()];
}

// Bons de Lactalis, Nestlé et autres marques : imprimés, ou remboursés sur photo du ticket.
export function enviedebienmanger(html, now) {
  return html.split(/(?=<div data-br-id="\d+" class=")/).filter(x => x.startsWith('<div data-br-id')).map(x => {
    const id = x.match(/data-br-id="(\d+)"/)[1], title = clean(x.match(/product__title[^>]*>([\s\S]*?)<\/div>/)?.[1]);
    return {
      id: 'edbm-' + id, source: 'edbm', kind: 'bon', store: null, brand: clean(x.match(/product__logo">\s*<img[^>]*alt="([^"]*)"/)?.[1]).replace(/^logo\s+/i, ''), title,
      price: null, card: 0, voucher: 0, odr: 0, app: /value="mobile"/.test(x) ? 'Imprimer ou se faire rembourser' : 'À imprimer',
      off: euros(x.match(/discount__amount">\s*-?([\d,.]+)/)?.[1]) || 0, published: now, from: null, until: null,
      url: 'https://www.enviedebienmanger.fr/bons-de-reduction', stock: true,
    };
  }).filter(o => o.title && o.off > 0);
}

// Cashback immédiat quand on paie ses courses avec une carte cadeau achetée juste avant.
export function poulpeo(html) {
  const best = new Map();
  for (const [, attrs] of html.matchAll(/data-offer-id="\d+"([^>]{0,900})>/g)) {
    const get = k => decode(attrs.match(new RegExp(`data-${k}="([^"]*)"`))?.[1]);
    const store = storeName(get('sort-name')), rate = +get('sort-cashback');
    if (get('offer-type') !== 'giftcard-cashback' || !store || !(rate > 0 && rate < 30)) continue;
    if (!best.has(store) || best.get(store).rate < rate) best.set(store, { store, rate, app: 'Poulpeo', where: get('validity') === 'instore' ? 'en magasin' : 'en magasin et en ligne', url: 'https://www.poulpeo.com/' });
  }
  return [...best.values()];
}

// Une offre n'est publiée que si elle passe tous ces contrôles.
export function reject(o, now) {
  const today = now.slice(0, 10), age = (new Date(now) - new Date(o.published)) / 864e5;
  if (!o.title || !/^https:\/\//.test(o.url)) return 'illisible';
  if (o.kind !== 'bon' && !o.store) return 'pas un supermarché';
  if (o.kind !== 'bon' && /\((\d{2}|2[AB])\)/.test(o.title)) return 'une seule ville';
  if (o.kind === 'promo' && !(o.price >= 0 && o.price !== null)) return 'sans prix';
  if (!o.stock) return 'épuisée';
  if (o.until && o.until < today) return 'expirée';
  if (o.from && o.until && o.from > o.until) return 'dates incohérentes';
  if (!o.until && age > 7) return 'trop ancienne sans date de fin';
  return null;
}
export function verify(offers, now) {
  const kept = [], rejected = {}, ids = new Set(), same = new Set();
  for (const o of offers) {
    const twin = o.extras ? [o.store, o.title, o.price, o.until].join('|') : o.id;
    const why = ids.has(o.id) || same.has(twin) ? 'en double' : reject(o, now);
    if (why) rejected[why] = (rejected[why] || 0) + 1;
    else { ids.add(o.id); same.add(twin); const { stock, ...rest } = o; kept.push(rest); }
  }
  return { kept, rejected };
}

/* Anti-Crise repère ce que chaque application rembourse sur un produit en promo (FidMe, Envie de Bien Manger, 10pourcent…).
   Sa liste donne le magasin et les dates ; la fiche de chaque produit donne les promos qui s'ajoutent. */
export function anticriseListe(html, now) {
  const start = html.indexOf('id="all-catalogue"');
  return start < 0 ? [] : html.slice(start).split('class="catalogue-item').slice(1).map(x => {
    const url = x.match(/href="(https:\/\/anti-crise\.fr\/les-bons-plans-courses\/[^"]+)"/)?.[1], full = clean(x.match(/title="([^"]+)"/)?.[1]);
    if (!url || !full) return null;
    const range = full.match(/\((?:Le )?(\d\d\/\d\d)(?:\s*[–-]\s*(\d\d\/\d\d))?\)/), end = x.match(/Fin le (\d\d)\/(\d\d)\/(\d{4})/);
    const until = end ? isoDate(end[1], end[2], end[3]) : range ? dates(`jusqu'au ${range[2] || range[1]}`, now).until : null;
    let from = null;
    if (range?.[2] && until) { const [d, m] = range[1].split('/'), y = +until.slice(0, 4); from = isoDate(d, m, y); if (from > until) from = isoDate(d, m, y - 1); }
    const bare = full.replace(/\s*\([^)]*\)/g, '').replace(/\s*[–-]\s*(?:Drive|Offre \d+)$/i, '').trim();
    const [, before, shop] = bare.match(/^(.*)\schez\s(.+)$/) || [], head = bare.match(/^(.+?)(?:\s&\s.*?)?\s?:\s(.+)$/);
    const store = storeName(shop) || storeName(head?.[1]?.replace(/ E-Coupon$/i, ''));
    return {
      id: 'ac-' + url.replace(/\/$/, '').split('/').pop().slice(0, 90), source: 'anticrise', url, store, everywhere: /\(partout\)/i.test(full),
      title: (before || head?.[2] || bare).trim(), brand: clean(x.match(/<strong>([\s\S]*?)<\/strong>/)?.[1]), from, until, drive: /drive/i.test(full),
    };
  }).filter(Boolean);
}
const APPS = [[/^edbm/i, 'Envie de Bien Manger'], [/^edp\b/i, 'Envie de Plus'], [/^fidme/i, 'FidMe'], [/^shopmium/i, 'Shopmium'], [/^(coupon network|challenges cn)/i, 'Coupon Network']];
export const appName = s => APPS.find(([r]) => r.test(s))?.[1] || s.replace(/\s*\((?:Remb|ODR|\d+\s*%)\)/gi, '').replace(/\s+(?:PC|Appli).*$/i, '').trim();
export function anticriseFiche(html, item, now) {
  const rows = [...html.matchAll(/<h4 class="title">([\s\S]*?)<\/h4>\s*<div class="div_info">([\s\S]*?)<\/div>/g)].map(m => [clean(m[1]).replace(/\s*:$/, ''), clean(m[2]), m[2]]);
  const value = n => rows.find(r => r[0].toLowerCase() === n)?.[1] || '';
  const promo = value('promotion'), prices = value('prix du produit').match(/([\d.,]+)\s*€ avant remise(?:\s*-\s*([\d.,]+)\s*€ après)?/);
  const before = prices ? euros(prices[1]) : null, after = prices?.[2] ? euros(prices[2]) : before;
  const extras = [], seen = new Set();
  for (const [name, text, raw] of rows) {
    const kind = /^bon de réduction/i.test(name) ? 'bon' : /^offre de remboursement/i.test(name) ? 'odr' : null;
    const what = text.match(/([\d.,]+)\s*(€|%)\s*de (?:réduction|remboursement)/i), per = +(text.match(/achat de (\d+) produit/i)?.[1] || 1);
    if (!kind || !what || !(euros(what[1]) > 0)) continue;
    const app = name.match(/\ssur\s(?!PC|Application)(.+)$/i)?.[1]?.replace(/^(?:PC et Application|PC|Application)\s+sur\s+/i, '').trim() || (kind === 'bon' ? 'Bon à prendre en magasin' : 'Remboursement sur ticket');
    const extra = { kind, app: appName(app), amount: what[2] === '€' ? euros(what[1]) : null, percent: what[2] === '%' ? euros(what[1]) : null, per, url: raw.match(/href="(https:\/\/[^"]+)"/)?.[1] || item.url };
    const key = [kind, app, extra.amount, extra.percent, per].join();
    if (!seen.has(key)) { seen.add(key); extras.push(extra); }
  }
  const product = value('produit'), card = /fidélité|avantage carte|cagnott/i.test(promo) && before > after ? Math.round((before - after) * 100) / 100 : 0;
  const best = extras.filter(x => x.kind === 'bon' && x.amount).sort((a, b) => b.amount - a.amount)[0];
  const { everywhere, ...rest } = item;
  const kind = item.store ? after ? 'promo' : 'rayon' : everywhere && best ? 'bon' : 'promo';
  const title = kind !== 'rayon' && product ? `${product} ${rest.brand}`.trim() : item.title;
  return { ...rest, title, kind, price: kind === 'promo' ? after : null, card, voucher: 0, odr: 0, app: kind === 'bon' ? best.app : null, off: kind === 'bon' ? best.amount : 0, extras, promo, published: now, checked: now, stock: true };
}

// Cartes cadeaux remboursées, lues chez trois sites : on garde le meilleur taux par enseigne.
export function ebuyclub(html) {
  const text = decode(html.replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, '|'));
  return [...text.matchAll(/D'ACHAT\s+([^|]{3,40})\|[\s|]*CASHBACK EN BON D'ACHAT[\s|]*([\d,]+)\s*%/g)].filter(m => !/belgique|voyage/i.test(m[1]))
    .map(m => ({ store: storeName(m[1]), rate: euros(m[2]), app: 'eBuyClub', where: 'en magasin', url: 'https://www.ebuyclub.com/bons-d-achat' })).filter(g => g.store && g.rate > 0 && g.rate < 30);
}
export function igraal(html) {
  return [...html.replace(/\\"/g, '"').matchAll(/"name":"([^"]+)","logo":"[^"]*","activeVouchersCount":\d+,"activeGiftCard":\{"userCashbackPercentValue":([\d.]+)/g)]
    .map(m => ({ store: storeName(m[1]), rate: +m[2], app: 'iGraal', where: 'selon les conditions', url: 'https://fr.igraal.com/bon-achat' })).filter(g => g.store && g.rate > 0 && g.rate < 30);
}
export function bestGifts(all) {
  const best = new Map();
  for (const g of all) if (!best.has(g.store) || best.get(g.store).rate < g.rate) best.set(g.store, g);
  return [...best.values()].sort((a, b) => b.rate - a.rate);
}
