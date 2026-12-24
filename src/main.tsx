import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { byStore, colors, eur, freshness, live, localDay, matchProduct, search, stack, till, totals, when, type Feed, type Gift, type Offer, type Voucher } from './core';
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
  const [tab, setTab] = useState<'cumuls' | 'offres' | 'courses'>('cumuls');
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

  const [busy, setBusy] = useState(false);
  const refresh = () => {
    setBusy(true);
    // Copie livrée avec l'app d'abord, puis la version du jour si le réseau répond.
    Promise.allSettled([load('./offers.json'), load(REMOTE)]).then(rs => {
      const ok = rs.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
      ok.sort((a, b) => b.updated.localeCompare(a.updated));
      if (ok[0]) { setFeed(ok[0]); setFailed(false); } else setFailed(true);
      setBusy(false);
    });
  };
  useEffect(() => {
    refresh();
    // Au retour dans l'application, on relit la liste du moment
    let last = Date.now();
    const back = () => { if (!document.hidden && Date.now() - last > 9e5) { last = Date.now(); refresh(); } };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);

  const offers = useMemo(() => feed ? live(feed.offers, hidden, today) : [], [feed, hidden, today]);
  const stores = [...new Set(offers.map(o => o.store).filter(Boolean) as string[])].sort();
  const shown = found ? offers.filter(o => found.ids.includes(o.id)) : search(offers, q, store);
  const gifts = feed?.gifts || [];
  const plans = useMemo(() => offers.map(o => ({ o, p: stack(o, offers, feed?.gifts) })).filter(x => x.p.steps.length).sort((a, b) => b.p.percent - a.p.percent), [offers, feed]);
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
      {tab === 'cumuls' ? <>
        <div className="lead"><h2>Le même produit, moins cher deux fois</h2><p>Promo, carte, bon et remboursement : on les additionne pour toi.</p></div>
        {!feed && !failed && <p className="empty">Chargement des offres…</p>}
        {failed && <p className="empty">Impossible de charger les offres. Vérifie ta connexion puis rouvre l'application.</p>}
        <ul className="labels">{plans.map(({ o, p }) => <li key={o.id}><button className="plan" onClick={() => setOpen(o)}>
          <Store o={o} /><span className="title">{o.title}</span>
          <span className="fall"><s>{eur(p.start)}</s><strong>{eur(p.end)}</strong><em>−{p.percent} %</em></span>
          <span className="tags">{p.steps.map(x => <i key={x.label}>{x.label} −{eur(x.amount)}</i>)}</span></button></li>)}</ul>
        {gifts.length > 0 && <section><h2>Sur tout ton caddie</h2><p className="note">Achète une carte cadeau du montant de tes courses juste avant de passer en caisse. L'argent rendu s'ajoute aux promos.</p>
          <div className="gifts">{gifts.map(g => { const [bg, fg] = colors(g.store); return <a key={g.store} href={g.url} target="_blank" rel="noreferrer" style={{ background: bg, color: fg }}><b>{String(g.rate).replace('.', ',')} %</b>{g.store}<small>{g.where}, avec {g.app}</small></a>; })}</div></section>}
        {offers.some(o => o.kind === 'rayon') && <section><h2>Sur tout un rayon</h2><ul className="labels">{offers.filter(o => o.kind === 'rayon').map(o => <li key={o.id}><button className="plan" onClick={() => setOpen(o)}><Store o={o} /><span className="title">{o.title}</span><span className="when">{when(o, today)}</span></button></li>)}</ul></section>}
      </> : tab === 'offres' ? <>
        {found ? <div className="found"><strong>{found.name}</strong><button onClick={() => setFound(null)}>Voir toutes les offres</button></div>
          : stores.length > 1 && <div className="stores">
            {['', ...stores].map(s => <button key={s} aria-pressed={store === s} style={s ? { background: colors(s)[0], color: colors(s)[1] } : undefined} onClick={() => setStore(store === s ? '' : s)}>{s || 'Tous'}</button>)}</div>}
        {!feed && !failed && <p className="empty">Chargement des offres…</p>}
        {failed && <p className="empty">Impossible de charger les offres. Vérifie ta connexion puis rouvre l'application.</p>}
        {feed && !shown.length && !found?.busy && <p className="empty">{found ? 'Aucune offre vérifiée pour ce produit en ce moment.' : 'Aucune offre vérifiée ici en ce moment.'}</p>}
        <ul className="labels">{shown.map(o => <li key={o.id}><Label o={o} today={today} on={list.includes(o.id)} open={() => setOpen(o)} toggle={() => toggle(o.id)} /></li>)}</ul>
      </> : <Shopping mine={mine} done={done} setDone={setDone} open={setOpen} gifts={gifts} back={() => setTab('cumuls')} />}
    </main>
    <nav>
      <button aria-current={tab === 'cumuls'} onClick={() => setTab('cumuls')}>Cumuls</button>
      <button aria-current={tab === 'offres'} onClick={() => setTab('offres')}>Offres</button>
      <button aria-current={tab === 'courses'} onClick={() => setTab('courses')}>Mes courses{mine.length > 0 && <b>{mine.length}</b>}</button>
    </nav>
    {open && <Sheet close={() => setOpen(null)}>
      <Store o={open} /><h2>{open.title}</h2>
      <Plan o={open} offers={offers} gifts={gifts} />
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
      <button className="second" disabled={busy} onClick={refresh}>{busy ? 'Lecture en cours…' : 'Actualiser maintenant'}</button>
      <p className="note">Relevé quatre fois par jour. Dernier contrôle : {new Date(feed.updated).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}. Le magasin peut encore modifier ou arrêter une offre.</p>
    </Sheet>}
    {scan && <Scanner close={() => setScan(false)} got={scanned} />}
  </>;
}

const Store = ({ o }: { o: Offer }) => { const [bg, fg] = colors(o.store); return <span className="store" style={{ background: bg, color: fg }}>{o.store || o.brand || 'Toutes enseignes'}</span>; };
/* Le prix descend marche après marche */
function Plan({ o, offers, gifts }: { o: Offer; offers: Offer[]; gifts: Gift[] }) {
  const p = stack(o, offers, gifts);
  const others = (o.extras || []).filter(x => !p.steps.some(s => s.url === x.url));
  if (o.kind === 'rayon') return <><p>Avantage valable sur plusieurs produits. Le détail et la liste sont dans les conditions.</p>
    {others.length > 0 && <div className="others"><b>Ces applis remboursent en plus</b>{others.map((x, i) => <a key={i} href={x.url} target="_blank" rel="noreferrer"><span>{x.app}</span><em>{x.amount ? '−' + eur(x.amount) : `−${x.percent} %`}</em></a>)}</div>}</>;
  if (!p.steps.length) return <><Price o={o} />{o.kind === 'bon' && o.app && <p>{o.app}.</p>}</>;
  return <><ol className="steps">
    <li><span>Prix en caisse</span><b>{eur(p.start)}</b></li>
    {p.steps.map(x => <li key={x.label}><span><a href={x.url} target="_blank" rel="noreferrer">{x.label}</a><small>{x.how}{x.sure ? '' : '. À vérifier'}</small></span><b>−{eur(x.amount)}</b></li>)}
    <li className="end"><span>Te revient à</span><b>{eur(p.end)}</b></li></ol>
    {others.length > 0 && <div className="others"><b>Aussi proposé, à choisir à la place</b>{others.map((x, i) => <a key={i} href={x.url} target="_blank" rel="noreferrer"><span>{x.app}</span><em>{x.amount ? '−' + eur(x.amount) : `−${x.percent} %`}{x.per > 1 ? ` pour ${x.per}` : ''}</em></a>)}</div>}
    {p.steps.some(x => !x.sure) && <p className="note">« À vérifier » : rapprochement fait par Bonplan. Lis les conditions du bon, certaines marques refusent le cumul.</p>}</>;
}
const Price = ({ o }: { o: Offer }) => {
  const [a, b] = (o.kind === 'bon' ? o.off : o.price || 0).toFixed(2).split('.');
  return <div className={'price ' + o.kind} aria-label={(o.kind === 'bon' ? 'Moins ' : '') + eur(o.kind === 'bon' ? o.off : o.price || 0)}>
    {o.kind === 'bon' && '−'}{a}<sup>€{b}</sup></div>;
};
function Label({ o, today, on, open, toggle }: { o: Offer; today: string; on: boolean; open: () => void; toggle: () => void }) {
  return <article className="label" style={{ borderColor: colors(o.store)[0] }}>
    <button className="body" onClick={open}>
      <Store o={o} /><span className="title">{o.title}</span>
      <span className="when">{when(o, today)}</span></button>
    <div className="side">{o.kind !== 'rayon' && <Price o={o} />}{till(o) > (o.price || 0) && <span className="card">après retour</span>}
      <button className="add" aria-pressed={on} aria-label={on ? 'Retirer de mes courses' : 'Ajouter à mes courses'} onClick={toggle}>{on ? 'Ajouté' : 'Ajouter'}</button></div>
  </article>;
}

function Shopping({ mine, gifts, done, setDone, open, back }: { mine: Offer[]; gifts: Gift[]; done: string[]; setDone: (d: string[]) => void; open: (o: Offer) => void; back: () => void }) {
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
        {t.card > 0 && <em>puis {eur(t.card)} de retour sur ta carte ou en bons</em>}{t.odr > 0 && <em>puis {eur(t.odr)} remboursés avec le ticket</em>}{t.off > 0 && <em>avant {eur(t.off)} de bons</em>}</div>
      {byStore(mine).map(([s, os]) => <section key={s}><h2><Store o={os[0]} /></h2>{gifts.filter(g => g.store === s).map(g => <p className="tip" key={g.app}>Paie avec une carte cadeau {g.app} : <b>{eur(totals(os).till * g.rate / 100)}</b> rendus.</p>)}<ul className="list">{os.map(o => <li key={o.id}>
        <label><input type="checkbox" checked={done.includes(o.id)} onChange={() => setDone(done.includes(o.id) ? done.filter(x => x !== o.id) : [...done, o.id])} /><span>{o.title}</span></label>
        <button onClick={() => open(o)}>{o.kind === 'bon' ? '−' + eur(o.off) : eur(till(o))}</button></li>)}</ul></section>)}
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
