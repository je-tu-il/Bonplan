// Lit les sources, contrôle chaque offre, écrit public/offers.json. Lancé chaque matin par GitHub.
import { writeFile, mkdir } from 'node:fs/promises';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { dealabs, enviedebienmanger, mavieencouleurs, poulpeo, verify } from './sources.mjs';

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
// Cartes cadeaux : si la page est illisible, on n'affiche aucun taux plutôt qu'un vieux taux.
const gifts = await get('https://www.poulpeo.com/').then(poulpeo).catch(() => []);
sources.push({ id: 'poulpeo', name: 'Poulpeo, cartes cadeaux', ok: gifts.length > 0, read: gifts.length, kept: gifts.length, rejected: {}, failed: gifts.length ? 0 : 1 });
if (!sources.some(s => s.ok)) { console.error('Aucune source lisible : le fichier précédent est conservé.'); process.exit(1); }
offers.sort((a, b) => (a.kind === 'bon') - (b.kind === 'bon') || b.published.localeCompare(a.published));
await mkdir('public', { recursive: true });
await writeFile('public/offers.json', JSON.stringify({ updated: now, sources, gifts, offers }, null, 1) + '\n');
