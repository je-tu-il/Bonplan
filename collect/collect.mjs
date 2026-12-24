// Lit les sources, contrôle chaque offre, écrit public/offers.json. Lancé chaque matin par GitHub.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { anticriseFiche, anticriseListe, bestGifts, dealabs, ebuyclub, enviedebienmanger, igraal, mavieencouleurs, poulpeo, verify } from './sources.mjs';

setDefaultAutoSelectFamilyAttemptTimeout(4000); // connexion lente : Node abandonne sinon après 250 ms
const now = new Date().toISOString();
const DL = g => `https://www.dealabs.com/rss/groupe/${g}`;
const MVC = 'https://www.mavieencouleurs.fr/bons-de-reduction';
const SOURCES = [
  { id: 'dealabs', name: 'Dealabs', read: dealabs, urls: ['epicerie', 'boissons', 'cafe', 'chocolat', 'produits-frais', 'fruits-et-legumes', 'lessive', 'couches', 'animaux', 'beaute'].map(DL) },
  { id: 'mavieencouleurs', name: 'Ma Vie en Couleurs', read: t => mavieencouleurs(t, now), urls: [MVC, `${MVC}?page=1`, `${MVC}?page=2`] },
  { id: 'edbm', name: 'Envie de Bien Manger', read: t => enviedebienmanger(t, now), urls: ['https://www.enviedebienmanger.fr/bons-de-reduction'] },
];
async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Bonplan/2.0' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error('réponse ' + r.status);
  return r.text();
}
const offers = [], sources = [];
for (const s of SOURCES) {
  const pages = await Promise.allSettled(s.urls.map(get));
  const raw = pages.flatMap(p => p.status === 'fulfilled' ? s.read(p.value) : []);
  const { kept, rejected } = verify(raw, now);
  const failed = pages.filter(p => p.status === 'rejected').length;
  // Une page lue mais vide veut dire que le site a changé : c'est un échec, pas un succès.
  sources.push({ id: s.id, name: s.name, ok: raw.length > 0, read: raw.length, kept: kept.length, rejected, failed });
  offers.push(...kept);
  console.log(s.name, { lues: raw.length, gardées: kept.length, pagesEnÉchec: failed, écartées: rejected });
}
// Anti-Crise : une page de liste, puis une fiche par produit, une par seconde. Une fiche lue il y a moins de 20 h est reprise telle quelle.
{
  const before = await readFile('public/offers.json', 'utf8').then(t => JSON.parse(t).offers).catch(() => []);
  const known = new Map(before.filter(o => o.source === 'anticrise').map(o => [o.id, o]));
  const list = await get('https://anti-crise.fr/les-bons-plans-courses/').then(t => anticriseListe(t, now)).catch(() => []);
  const raw = []; let failed = list.length ? 0 : 1, asked = 0;
  for (const item of list.filter(i => i.store || i.everywhere).slice(0, 160)) {
    const old = known.get(item.id);
    if (old && new Date(now) - new Date(old.checked) < 20 * 36e5) { raw.push({ ...old, stock: true }); continue; }
    if (failed > 8) { if (old) raw.push({ ...old, stock: true }); continue; } // le site peine : on n'insiste pas
    if (asked++) await new Promise(r => setTimeout(r, 1000));
    try { raw.push({ ...anticriseFiche(await get(item.url), item, now), published: old?.published || now }); } catch { failed++; if (old) raw.push({ ...old, stock: true }); }
  }
  const { kept, rejected } = verify(raw, now);
  sources.push({ id: 'anticrise', name: 'Anti-Crise', ok: raw.length > 0, read: list.length, kept: kept.length, rejected, failed });
  offers.push(...kept);
  console.log('Anti-Crise', { lues: list.length, fiches: asked, gardées: kept.length, enÉchec: failed, écartées: rejected });
}
// Cartes cadeaux : un site illisible n'affiche aucun taux plutôt qu'un vieux taux.
const cards = [];
for (const [id, name, url, read] of [
  ['poulpeo', 'Poulpeo, cartes cadeaux', 'https://www.poulpeo.com/', poulpeo], ['ebuyclub', 'eBuyClub, cartes cadeaux', 'https://www.ebuyclub.com/bons-d-achat', ebuyclub],
  ['igraal', 'iGraal, cartes cadeaux', 'https://fr.igraal.com/gift-cards', igraal],
]) {
  const found = await get(url).then(read).catch(() => []);
  sources.push({ id, name, ok: found.length > 0, read: found.length, kept: found.length, rejected: {}, failed: found.length ? 0 : 1 });
  cards.push(...found); console.log(name, found.map(g => `${g.store} ${g.rate} %`).join(', '));
}
const gifts = bestGifts(cards);
if (!sources.some(s => s.ok)) { console.error('Aucune source lisible : le fichier précédent est conservé.'); process.exit(1); }
offers.sort((a, b) => (a.kind === 'bon') - (b.kind === 'bon') || b.published.localeCompare(a.published));
await mkdir('public', { recursive: true });
await writeFile('public/offers.json', JSON.stringify({ updated: now, sources, gifts, offers }, null, 1) + '\n');
