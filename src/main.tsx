import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { byStore, eur, freshness, live, localDay, matchProduct, search, totals, when, type Feed, type Offer, type Voucher } from './core';
import './style.css';

const REMOTE = 'https://raw.githubusercontent.com/je-tu-il/Bonplan/main/public/offers.json';
const TICKET_APPS = [
  ['Shopmium', 'https://www.shopmium.com/fr'], ['Coupon Network', 'https://www.couponnetwork.fr'],
  ['FidMarques', 'https://fidmarques.com'], ['Envie de Plus', 'https://www.enviedeplus.com/bon-de-reduction-et-coupons'],
];

function useStored<T>(key: string, start: T) {
  const [v, set] = useState<T>(() => { try { return JSON.parse(localStorage.getItem(key)!) ?? start; } catch { return start; } });
  const last = useRef(v);
  const save = (change: T | ((old: T) => T)) => {
    const next = typeof change === 'function' ? (change as (old: T) => T)(last.current) : change;
    try { localStorage.setItem(key, JSON.stringify(next)); last.current = next; set(next); return true; } catch { return false; }
  };
  return [v, save] as const;
}
const load = async (url: string) => {
  const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(String(r.status));
  const d = await r.json() as Feed;
  if (!Array.isArray(d.offers) || !d.updated) throw new Error('format');
  return d;
};

function App() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<'offres' | 'courses'>('offres');
  const [q, setQ] = useState('');
  const [store, setStore] = useState('');
  const [open, setOpen] = useState<Offer | null>(null);
  const [scan, setScan] = useState(false);
  const [found, setFound] = useState<{ name: string; ids: string[]; busy?: boolean } | null>(null);
  const [about, setAbout] = useState(false);
  const [list, setList] = useStored<string[]>('liste', []);
  const [done, setDone] = useStored<string[]>('pris', []);
  const [hidden, setHidden] = useStored<string[]>('refusees', []);
  const today = localDay();

  useEffect(() => {
    // Copie livrée avec l'app d'abord, puis la version du jour si le réseau répond.
    Promise.allSettled([load('./offers.json'), load(REMOTE)]).then(rs => {
      const ok = rs.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
      ok.sort((a, b) => b.updated.localeCompare(a.updated));
      ok[0] ? setFeed(ok[0]) : setFailed(true);
    });
  }, []);

  const offers = useMemo(() => feed ? live(feed.offers, hidden, today) : [], [feed, hidden, today]);
  const stores = [...new Set(offers.map(o => o.store).filter(Boolean) as string[])].sort();
  const shown = found ? offers.filter(o => found.ids.includes(o.id)) : search(offers, q, store);
  const mine = offers.filter(o => list.includes(o.id));
  const fresh = feed && freshness(feed.updated);
  const toggle = (id: string) => setList(l => l.includes(id) ? l.filter(x => x !== id) : [...l, id]);

  const scanned = async (code: string) => {
    setScan(false); setTab('offres'); setQ(''); setStore(''); setFound({ name: 'Recherche du produit…', ids: [], busy: true });
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands&product_type=all`, { signal: AbortSignal.timeout(10000) });
      const p = (await r.json()).product;
      if (!p?.brands && !p?.product_name) return setFound({ name: 'Produit inconnu', ids: [] });
      setFound({ name: p.product_name || p.brands, ids: matchProduct(offers, p.brands || '', p.product_name || '').map(o => o.id) });
    } catch { setFound({ name: 'Pas de réseau pour lire ce produit', ids: [] }); }
  };

  return <>
    <header>
      <div className="bar"><h1>Bonplan</h1>
        {fresh && <button className={'fresh' + (fresh.ok ? '' : ' old')} onClick={() => setAbout(true)}>{fresh.text}</button>}</div>
      {tab === 'offres' && <div className="search">
        <input type="search" aria-label="Chercher une offre" placeholder="Lessive, café, saumon…" value={q} onChange={e => { setFound(null); setQ(e.target.value); }} />
        <button onClick={() => setScan(true)} aria-label="Scanner un produit"><Bars /></button>
      </div>}
    </header>
    <main>
      {tab === 'offres' ? <>
        {found ? <div className="found"><strong>{found.name}</strong><button onClick={() => setFound(null)}>Voir toutes les offres</button></div>
          : stores.length > 1 && <div className="stores">
            {['', ...stores].map(s => <button key={s} aria-pressed={store === s} onClick={() => setStore(s)}>{s || 'Tous'}</button>)}</div>}
        {!feed && !failed && <p className="empty">Chargement des offres…</p>}
        {failed && <p className="empty">Impossible de charger les offres. Vérifie ta connexion puis rouvre l'application.</p>}
        {feed && !shown.length && !found?.busy && <p className="empty">{found ? 'Aucune offre vérifiée pour ce produit en ce moment.' : 'Aucune offre vérifiée ici en ce moment.'}</p>}
        <ul className="labels">{shown.map(o => <li key={o.id}><Label o={o} today={today} on={list.includes(o.id)} open={() => setOpen(o)} toggle={() => toggle(o.id)} /></li>)}</ul>
      </> : <Shopping mine={mine} done={done} setDone={setDone} open={setOpen} back={() => setTab('offres')} />}
    </main>
    <nav>
      <button aria-current={tab === 'offres'} onClick={() => setTab('offres')}>Offres</button>
      <button aria-current={tab === 'courses'} onClick={() => setTab('courses')}>Mes courses{mine.length > 0 && <b>{mine.length}</b>}</button>
    </nav>
    {open && <Sheet close={() => setOpen(null)}>
      <p className="where">{open.store || open.brand}</p><h2>{open.title}</h2>
      <Price o={open} />
      {open.card > 0 && <p>Tu paies {eur((open.price || 0) + open.card)} en caisse. {eur(open.card)} reviennent sur ta carte de fidélité.</p>}
      <p className="note">{when(open, today)}. Trouvé sur {feed!.sources.find(s => s.id === open.source)?.name}, publié le {new Date(open.published).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.</p>
      <button className="main" onClick={() => { toggle(open.id); setOpen(null); }}>{list.includes(open.id) ? 'Retirer de mes courses' : 'Ajouter à mes courses'}</button>
      <a className="second" href={open.url} target="_blank" rel="noreferrer">Voir les conditions</a>
      <button className="quiet" onClick={() => { setHidden([...hidden, open.id]); setOpen(null); }}>Cette offre ne marche pas</button>
    </Sheet>}
    {about && feed && <Sheet close={() => setAbout(false)}>
      <h2>Comment les offres sont vérifiées</h2>
      <p>Une offre expirée, épuisée, sans prix ou trop ancienne n'est jamais affichée.</p>
      {feed.sources.map(s => <div className="source" key={s.id}><strong>{s.name}</strong>
        <span>{s.ok ? `${s.kept} gardées sur ${s.read} lues` : 'Lecture impossible'}</span></div>)}
      <p className="note">Dernier contrôle : {new Date(feed.updated).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}. Le magasin peut encore modifier ou arrêter une offre.</p>
    </Sheet>}
    {scan && <Scanner close={() => setScan(false)} got={scanned} />}
  </>;
}

const Price = ({ o }: { o: Offer }) => {
  const [a, b] = (o.kind === 'bon' ? o.off : o.price || 0).toFixed(2).split('.');
  return <div className={'price ' + o.kind} aria-label={(o.kind === 'bon' ? 'Moins ' : '') + eur(o.kind === 'bon' ? o.off : o.price || 0)}>
    {o.kind === 'bon' && '−'}{a}<sup>€{b}</sup></div>;
};
function Label({ o, today, on, open, toggle }: { o: Offer; today: string; on: boolean; open: () => void; toggle: () => void }) {
  return <article className="label">
    <button className="body" onClick={open}>
      <span className="where">{o.store || o.brand}</span><span className="title">{o.title}</span>
      <span className="when">{when(o, today)}</span></button>
    <div className="side"><Price o={o} />{o.card > 0 && <span className="card">avec la carte</span>}
      <button className="add" aria-pressed={on} aria-label={on ? 'Retirer de mes courses' : 'Ajouter à mes courses'} onClick={toggle}>{on ? 'Ajouté' : 'Ajouter'}</button></div>
  </article>;
}

function Shopping({ mine, done, setDone, open, back }: { mine: Offer[]; done: string[]; setDone: (d: string[]) => void; open: (o: Offer) => void; back: () => void }) {
  const [vouchers, setVouchers] = useStored<Voucher[]>('bons', []);
  const [show, setShow] = useState<Voucher | null>(null);
  const [draft, setDraft] = useState<Voucher | null>(null);
  const [error, setError] = useState('');
  const t = totals(mine), today = localDay();
  const pick = async (f?: File) => {
    if (!f) return;
    try { setError(''); setDraft({ id: String(Date.now()), name: '', until: '', image: await shrink(f) }); }
    catch { setError("Cette image n'a pas pu être lue."); }
  };
  return <>
    {mine.length ? <>
      <div className="total"><span>À payer en caisse</span><strong>{eur(t.till)}</strong>
        {t.card > 0 && <em>puis {eur(t.card)} de retour sur ta carte</em>}{t.off > 0 && <em>avant {eur(t.off)} de bons</em>}</div>
      {byStore(mine).map(([s, os]) => <section key={s}><h2>{s}</h2><ul className="list">{os.map(o => <li key={o.id}>
        <label><input type="checkbox" checked={done.includes(o.id)} onChange={() => setDone(done.includes(o.id) ? done.filter(x => x !== o.id) : [...done, o.id])} /><span>{o.title}</span></label>
        <button onClick={() => open(o)}>{o.kind === 'bon' ? '−' + eur(o.off) : eur((o.price || 0) + o.card)}</button></li>)}</ul></section>)}
    </> : <div className="empty"><p>Ajoute des offres, elles se rangent ici par magasin.</p><button className="main" onClick={back}>Voir les offres</button></div>}

    <section><h2>Mes bons à montrer en caisse</h2>
      <div className="vouchers">{vouchers.map(v => <button key={v.id} onClick={() => setShow(v)} className={v.until && v.until < today ? 'gone' : ''}>
        <img src={v.image} alt="" /><span>{v.name || 'Bon'}</span>{v.until && <small>{v.until < today ? 'Expiré' : when({ until: v.until, from: null } as Offer, today)}</small>}</button>)}
        <label className="new"><input type="file" accept="image/*" onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} />Ajouter un bon</label></div>
      {error && <p className="error" role="alert">{error}</p>}</section>

    {mine.length > 0 && <section><h2>Après la caisse</h2><p className="note">Ton ticket peut aussi être remboursé ici. Garde-le jusqu'au virement.</p>
      <div className="apps">{TICKET_APPS.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}</div></section>}

    {draft && <Sheet close={() => setDraft(null)}><h2>Nouveau bon</h2><img className="preview" src={draft.image} alt="Aperçu du bon" />
      <label className="field">Nom<input value={draft.name} placeholder="Café, 1,50 €" onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
      <label className="field">Valable jusqu'au<input type="date" value={draft.until} onChange={e => setDraft({ ...draft, until: e.target.value })} /></label>
      <button className="main" onClick={() => { setVouchers([...vouchers, draft]) ? setDraft(null) : (setDraft(null), setError('Plus de place : supprime un ancien bon.')); }}>Enregistrer</button></Sheet>}
    {show && <div className="full" role="dialog" aria-label={show.name || 'Bon'}><img src={show.image} alt={show.name || 'Bon'} />
      <div><button onClick={() => { setVouchers(vouchers.filter(v => v.id !== show.id)); setShow(null); }}>Supprimer</button><button className="main" onClick={() => setShow(null)}>Fermer</button></div></div>}
  </>;
}

async function shrink(f: File) {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .82);
  } finally { URL.revokeObjectURL(url); }
}

function Scanner({ close, got }: { close: () => void; got: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null), [code, setCode] = useState(''), [msg, setMsg] = useState('Vise le code-barres du produit');
  useEffect(() => {
    let stop: (() => void) | undefined, over = false;
    (async () => {
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        const c = await new BrowserMultiFormatReader().decodeFromConstraints({ video: { facingMode: 'environment' } }, video.current!, r => {
          if (r && !over && /^\d{8,14}$/.test(r.getText())) { over = true; got(r.getText()); }
        });
        over ? c.stop() : stop = () => c.stop();
      } catch { if (!over) setMsg('Caméra indisponible. Tape les chiffres du code-barres.'); }
    })();
    return () => { over = true; stop?.(); };
  }, []);
  return <Sheet close={close}><h2>Scanner un produit</h2><video ref={video} muted playsInline /><p className="note">{msg}</p>
    <form className="search" onSubmit={e => { e.preventDefault(); if (/^\d{8,14}$/.test(code)) got(code); else setMsg('Un code-barres compte 8 à 14 chiffres.'); }}>
      <input inputMode="numeric" aria-label="Code-barres" placeholder="3017620422003" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /><button>OK</button></form></Sheet>;
}
function Sheet({ close, children }: { close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current!.showModal(); }, []);
  return <dialog ref={ref} onCancel={close} onClick={e => { if (e.target === ref.current) close(); }}><div className="sheet"><button className="x" onClick={close} aria-label="Fermer">×</button>{children}</div></dialog>;
}
const Bars = () => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 5v14M7 5v14M10 5v14M14.500 5v14M17.500 5v14M21 5v14" stroke="currentColor" strokeWidth="2" /></svg>;

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
