import { StrictMode, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { byStore, colors, eur, freshness, live, localDay, matchProduct, search, stack, till, totals, when, type Feed, type Gift, type Offer, type Voucher } from './core';
import {
  ADMOB_BANNER_CONFIG,
  AFFILIATE_DISCLOSURE,
  AUTO_RENEW_TERMS,
  BONPLAN_PRO_FEATURES,
  BONPLAN_PRO_PLANS,
  computeMonthlySavings,
  getExpiringVouchers,
  isPartnerAffiliateUrl,
  loadProEntitlement,
  loadSavingsHistory,
  offerSavingsAmount,
  restoreBonplanPurchases,
  saveSavingsHistory,
  subscribeBonplanPro,
  type BonplanEntitlement,
  type BonplanPlanId,
  type ExpiringVoucherAlert,
  type Lang,
  type MonthlySavingsEntry,
} from './monetization';
import './style.css';

const REMOTE = 'https://raw.githubusercontent.com/je-tu-il/Bonplan/main/public/offers.json';
const TICKET_APPS = [
  ['Shopmium', 'https://www.shopmium.com/fr'], ['Coupon Network', 'https://www.couponnetwork.fr'],
  ['FidMarques', 'https://fidmarques.com'], ['Envie de Plus', 'https://www.enviedeplus.com/bon-de-reduction-et-coupons'],
];

const COPY = {
  fr: {
    tabs: { cumuls: 'Cumuls', offres: 'Offres', courses: 'Mes courses' },
    leadTitle: 'Le même produit, moins cher deux fois',
    leadDesc: 'Promo, carte, bon et remboursement : on les additionne pour toi.',
    loading: 'Chargement des offres…',
    loadErr: "Impossible de charger les offres. Vérifie ta connexion puis rouvre l'application.",
    cartTitle: 'Sur tout ton caddie',
    cartDesc: "Achète une carte cadeau du montant de tes courses juste avant de passer en caisse. L'argent rendu s'ajoute aux promos.",
    aisleTitle: 'Sur tout un rayon',
    searchAria: 'Chercher une offre',
    searchPlaceholder: 'Lessive, café, saumon…',
    scanAria: 'Scanner un produit',
    seeAll: 'Voir toutes les offres',
    allStores: 'Tous',
    noFoundOffer: 'Aucune offre vérifiée pour ce produit en ce moment.',
    noOffer: 'Aucune offre vérifiée ici en ce moment.',
    add: 'Ajouter',
    added: 'Ajouté',
    addList: 'Ajouter à mes courses',
    removeList: 'Retirer de mes courses',
    seeTerms: 'Voir les conditions',
    notWorking: 'Cette offre ne marche pas',
    afterReturn: 'après retour',
    allBrands: 'Toutes enseignes',
    checkoutPrice: 'Prix en caisse',
    finalCost: 'Te revient à',
    toVerify: '. À vérifier',
    toVerifyNote: '« À vérifier » : rapprochement fait par Bonplan. Lis les conditions du bon, certaines marques refusent le cumul.',
    alsoOffered: 'Aussi proposé, à choisir à la place',
    extraApps: 'Ces applis remboursent en plus',
    aisleInfo: 'Avantage valable sur plusieurs produits. Le détail et la liste sont dans les conditions.',
    foundOn: 'Trouvé sur',
    publishedOn: 'publié le',
    aboutTitle: 'Comment les offres sont vérifiées',
    aboutDesc: "Une offre expirée, épuisée, sans prix ou trop ancienne n'est jamais affichée.",
    keptOf: (kept: number, read: number) => `${kept} gardées sur ${read} lues`,
    readFailed: 'Lecture impossible',
    refreshing: 'Lecture en cours…',
    refreshNow: 'Actualiser maintenant',
    aboutFooter: (dt: string) => `Relevé quatre fois par jour. Dernier contrôle : ${dt}. Le magasin peut encore modifier ou arrêter une offre.`,
    payTill: 'À payer en caisse',
    backCard: (v: string) => `puis ${v} de retour sur ta carte ou en bons`,
    backOdr: (v: string) => `puis ${v} remboursés avec le ticket`,
    beforeCoupons: (v: string) => `avant ${v} de bons`,
    giftTip: (app: string, val: string) => `Paie avec une carte cadeau ${app} : `,
    giftReturned: ' rendus.',
    emptyList: 'Ajoute des offres, elles se rangent ici par magasin.',
    seeOffersBtn: 'Voir les offres',
    myCoupons: 'Mes bons à montrer en caisse',
    addCoupon: 'Ajouter un bon',
    couponDefault: 'Bon',
    expired: 'Expiré',
    afterCheckout: 'Après la caisse',
    afterCheckoutDesc: "Ton ticket peut aussi être remboursé ici. Garde-le jusqu'au virement.",
    newCoupon: 'Nouveau bon',
    couponPreview: 'Aperçu du bon',
    couponName: 'Nom',
    couponNamePlaceholder: 'Café, 1,50 €',
    validUntil: "Valable jusqu'au",
    save: 'Enregistrer',
    noSpace: 'Plus de place : supprime un ancien bon.',
    imgReadErr: "Cette image n'a pas pu être lue.",
    delete: 'Supprimer',
    close: 'Fermer',
    scanTitle: 'Scanner un produit',
    scanAim: 'Vise le code-barres du produit',
    scanNoCam: 'Caméra indisponible. Tape les chiffres du code-barres.',
    scanDigitsErr: 'Un code-barres compte 8 à 14 chiffres.',
    scanSearching: 'Recherche du produit…',
    scanUnknown: 'Produit inconnu',
    scanOffline: 'Pas de réseau pour lire ce produit',
    partnerBadge: 'Partenaire',
    legalBtn: 'Légal',
    legalTitle: 'Confidentialité, Légal & Transparence',
    legalLocalTitle: 'Caméra, photos & données 100 % locales',
    legalLocalBody: "Aucun compte requis. Ta liste de courses, tes photos de bons et ton historique d'économies restent uniquement sur ton téléphone. L'appareil photo sert seulement à lire un code-barres ou photographier un bon localement.",
    legalOffTitle: 'Open Food Facts',
    legalOffBody: "Lors d'un scan, seul le code-barres EAN est envoyé à l'API ouverte Open Food Facts (world.openfoodfacts.org) pour reconnaître le produit. Aucun identifiant personnel n'est transmis.",
    legalAffTitle: 'Transparence des liens partenaires',
    legalAffBody: "Certains liens (cartes cadeaux, applications de remboursement) sont signalés « Partenaire ». Bonplan peut percevoir une petite commission sans surcoût pour toi. Le classement reste strictement basé sur tes économies réelles.",
    legalNoSellTitle: 'Aucune vente de données personnelles',
    legalNoSellBody: "Bonplan ne revend jamais tes données personnelles ni tes habitudes de courses. La version gratuite affiche une bannière non personnalisée ; Bonplan+ supprime toutes les publicités.",
    proBtn: 'Bonplan+',
    proActiveBadge: 'Pro ✓',
    proTitle: 'Bonplan+ Pro',
    proLead: 'Économise encore plus, sans aucune publicité.',
    proActiveNotice: 'Ton abonnement Bonplan+ est actif. Merci pour ton soutien !',
    proRestore: 'Restaurer les achats',
    proTryBtn: 'Essayer 3 jours gratuits',
    proLegalLink: 'Voir la politique de confidentialité & mentions légales',
    adTag: 'Annonce',
    adSlotText: 'Bannière non personnalisée — Soutient Bonplan gratuit',
    adRemoveCta: 'Retirer avec Bonplan+',
    savingsTitle: 'Tableau de bord des économies',
    savingsThisMonth: 'Économisés ce mois-ci',
    savingsChecked: (n: number) => `${n} article${n > 1 ? 's' : ''} coché${n > 1 ? 's' : ''}`,
    savingsYearly: (v: string) => `Projection annuelle : ${v}/an`,
    savingsEmpty: 'Coche des articles dans ta liste en passant en caisse pour suivre tes économies du mois.',
    savingsByStore: 'Détail par magasin',
    expiringTitle: 'Alerte bons bientôt expirés',
    expiringToday: "Expire aujourd'hui",
    expiringTomorrow: 'Expire demain',
    expiringInDays: (d: number) => `Expire dans ${d} jours`,
    expiringAlready: 'Bon expiré — pense à le supprimer',
    withApp: 'avec',
    forCount: (n: number) => ` pour ${n}`,
  },
  en: {
    tabs: { cumuls: 'Stacks', offres: 'Deals', courses: 'My list' },
    leadTitle: 'The same product, cheaper twice',
    leadDesc: 'Store promo, loyalty card, brand coupon & rebate: stacked automatically for you.',
    loading: 'Loading verified deals…',
    loadErr: 'Unable to load deals. Check your connection and reopen the app.',
    cartTitle: 'On your entire cart',
    cartDesc: 'Buy a gift card for your checkout total right before paying. Cashback stacks on top of promos.',
    aisleTitle: 'Entire aisle promos',
    searchAria: 'Search deals',
    searchPlaceholder: 'Detergent, coffee, salmon…',
    scanAria: 'Scan a barcode',
    seeAll: 'See all deals',
    allStores: 'All',
    noFoundOffer: 'No verified deals for this product right now.',
    noOffer: 'No verified deals here right now.',
    add: 'Add',
    added: 'Added',
    addList: 'Add to my shopping list',
    removeList: 'Remove from my list',
    seeTerms: 'View offer terms',
    notWorking: "This deal doesn't work",
    afterReturn: 'after cashback',
    allBrands: 'All stores',
    checkoutPrice: 'Price at checkout',
    finalCost: 'Net cost to you',
    toVerify: '. Verify terms',
    toVerifyNote: '"Verify terms": matched automatically by Bonplan. Check coupon rules as some brands restrict stacking.',
    alsoOffered: 'Alternative rebates available',
    extraApps: 'Extra cashback apps',
    aisleInfo: 'Applies across multiple items. Check offer terms for eligible products.',
    foundOn: 'Found on',
    publishedOn: 'published',
    aboutTitle: 'How deals are verified',
    aboutDesc: 'Expired, out-of-stock, unpriced, or stale deals are automatically filtered out.',
    keptOf: (kept: number, read: number) => `${kept} kept out of ${read} checked`,
    readFailed: 'Unavailable',
    refreshing: 'Refreshing…',
    refreshNow: 'Refresh now',
    aboutFooter: (dt: string) => `Checked 4 times daily. Last check: ${dt}. Stores may change or end promotions early.`,
    payTill: 'Due at checkout',
    backCard: (v: string) => `then ${v} back on loyalty card or vouchers`,
    backOdr: (v: string) => `then ${v} refunded via receipt`,
    beforeCoupons: (v: string) => `before ${v} in coupons`,
    giftTip: (app: string, val: string) => `Pay with a ${app} gift card: `,
    giftReturned: ' cashback.',
    emptyList: 'Add deals to organize your shopping list by store.',
    seeOffersBtn: 'Browse deals',
    myCoupons: 'My coupons at checkout',
    addCoupon: 'Add a coupon',
    couponDefault: 'Coupon',
    expired: 'Expired',
    afterCheckout: 'After checkout',
    afterCheckoutDesc: 'Upload your receipt on these partner apps for extra cashback.',
    newCoupon: 'New coupon',
    couponPreview: 'Coupon preview',
    couponName: 'Name',
    couponNamePlaceholder: 'Coffee, €1.50',
    validUntil: 'Valid until',
    save: 'Save',
    noSpace: 'Storage full: delete an older coupon first.',
    imgReadErr: 'Could not read this image.',
    delete: 'Delete',
    close: 'Close',
    scanTitle: 'Scan a product',
    scanAim: 'Point camera at the product barcode',
    scanNoCam: 'Camera unavailable. Enter the barcode digits manually.',
    scanDigitsErr: 'A barcode has 8 to 14 digits.',
    scanSearching: 'Looking up product…',
    scanUnknown: 'Unknown product',
    scanOffline: 'No internet connection to look up this product',
    partnerBadge: 'Partner',
    legalBtn: 'Legal',
    legalTitle: 'Privacy, Legal & Transparency',
    legalLocalTitle: '100% On-Device Camera, Photos & Data',
    legalLocalBody: 'No account needed. Your shopping list, coupon photos, and monthly savings history stay strictly on your device. Camera access is used only to scan barcodes or photograph coupons locally.',
    legalOffTitle: 'Open Food Facts',
    legalOffBody: 'When scanning a barcode, only the numeric EAN code is sent to the open Open Food Facts API (world.openfoodfacts.org) to identify the product. Zero personal identifiers are sent.',
    legalAffTitle: 'Affiliate & Partner Link Transparency',
    legalAffBody: 'Links marked "Partner" (gift cards and receipt rebate apps) may earn Bonplan a small commission at no extra cost to you. Deal rankings always remain 100% objective based on real savings.',
    legalNoSellTitle: 'No Personal Data Sold',
    legalNoSellBody: 'Bonplan never sells your personal data or shopping habits. The free tier displays a non-personalized banner ad; Bonplan+ removes all ads.',
    proBtn: 'Bonplan+',
    proActiveBadge: 'Pro ✓',
    proTitle: 'Bonplan+ Pro',
    proLead: 'Save even more with zero ads.',
    proActiveNotice: 'Your Bonplan+ subscription is active. Thank you for supporting Bonplan!',
    proRestore: 'Restore purchases',
    proTryBtn: 'Start 3-day free trial',
    proLegalLink: 'View Privacy Policy & Legal Disclosures',
    adTag: 'Ad',
    adSlotText: 'Non-personalized banner — Keeps Bonplan free',
    adRemoveCta: 'Remove with Bonplan+',
    savingsTitle: 'Monthly Savings Dashboard',
    savingsThisMonth: 'Saved this month',
    savingsChecked: (n: number) => `${n} item${n === 1 ? '' : 's'} checked off`,
    savingsYearly: (v: string) => `Yearly pace: ${v}/yr`,
    savingsEmpty: 'Check off items as you shop to track your real monthly savings.',
    savingsByStore: 'Savings by store',
    expiringTitle: 'Expiring Coupon Alerts',
    expiringToday: 'Expires today',
    expiringTomorrow: 'Expires tomorrow',
    expiringInDays: (d: number) => `Expires in ${d} days`,
    expiringAlready: 'Expired coupon — consider removing it',
    withApp: 'via',
    forCount: (n: number) => ` for ${n}`,
  },
} as const;

function whenLabel(o: Offer, today: string, lang: Lang): string {
  const fr = when(o, today);
  if (lang === 'fr') return fr;
  if (o.from && o.from > today) return `From ${o.from.slice(8, 10)}/${o.from.slice(5, 7)}`;
  if (!o.until) return 'End date unspecified';
  const n = Math.round((Date.parse(o.until) - Date.parse(today)) / 864e5);
  return n === 0 ? 'Last day' : n === 1 ? 'Ends tomorrow' : `Until ${o.until.slice(8, 10)}/${o.until.slice(5, 7)}`;
}

function freshnessLabel(updated: string, lang: Lang) {
  const base = freshness(updated);
  if (lang === 'fr') return base;
  const h = (Date.now() - Date.parse(updated)) / 36e5;
  if (h < 1) return { ok: true, text: 'Verified just now' };
  if (h < 48) return { ok: true, text: h < 24 ? `Verified ${Math.floor(h)}h ago` : 'Verified yesterday' };
  return { ok: false, text: `Unverified for ${Math.floor(h / 24)} days` };
}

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
  const [lang, setLang] = useStored<Lang>('lang', 'fr');
  const tCopy = COPY[lang];
  const [feed, setFeed] = useState<Feed | null>(null);
  const [failed, setFailed] = useState(false);
  const [tab, setTab] = useState<'cumuls' | 'offres' | 'courses'>('cumuls');
  const [q, setQ] = useState('');
  const [store, setStore] = useState('');
  const [open, setOpen] = useState<Offer | null>(null);
  const [scan, setScan] = useState(false);
  const [found, setFound] = useState<{ name: string; ids: string[]; busy?: boolean } | null>(null);
  const [about, setAbout] = useState(false);
  const [legalOpen, setLegalOpen] = useState(false);
  const [proOpen, setProOpen] = useState(false);
  const [proMessage, setProMessage] = useState('');
  const [proBusy, setProBusy] = useState(false);
  const [entitlement, setEntitlement] = useState<BonplanEntitlement>(() => loadProEntitlement());
  const [list, setList] = useStored<string[]>('liste', []);
  const [done, setDone] = useStored<string[]>('pris', []);
  const [hidden, setHidden] = useStored<string[]>('refusees', []);
  const [vouchers, setVouchers] = useStored<Voucher[]>('bons', []);
  const [savingsHistory, setSavingsHistory] = useState<MonthlySavingsEntry[]>(() => loadSavingsHistory());
  const today = localDay();
  const currentMonth = today.slice(0, 7);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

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
  const checkedOffers = useMemo(() => mine.filter(o => done.includes(o.id)), [mine, done]);
  const monthlySavings = useMemo(
    () => computeMonthlySavings(checkedOffers, offers, gifts, currentMonth, savingsHistory),
    [checkedOffers, offers, gifts, currentMonth, savingsHistory]
  );
  const expiringAlerts = useMemo(() => getExpiringVouchers(vouchers, today, 3), [vouchers, today]);
  const fresh = feed && freshnessLabel(feed.updated, lang);
  const toggle = (id: string) => setList(l => l.includes(id) ? l.filter(x => x !== id) : [...l, id]);

  // Persiste l'historique d'économies lorsque l'utilisateur coche un article en caisse
  const handleToggleDone = (offer: Offer) => {
    const isChecked = done.includes(offer.id);
    const nextDone = isChecked ? done.filter(x => x !== offer.id) : [...done, offer.id];
    setDone(nextDone);
    if (!isChecked) {
      const saved = offerSavingsAmount(offer, offers, gifts);
      if (saved > 0) {
        const nextHistory = [
          ...savingsHistory.filter(h => !(h.offerId === offer.id && h.month === currentMonth)),
          {
            offerId: offer.id,
            title: offer.title,
            store: offer.store || tCopy.allBrands,
            saved,
            month: currentMonth,
            recordedAt: today,
          },
        ];
        setSavingsHistory(nextHistory);
        saveSavingsHistory(nextHistory);
      }
    }
  };

  const handleSubscribe = async (planId: BonplanPlanId) => {
    if (proBusy) return;
    setProBusy(true);
    setProMessage('');
    try {
      const res = await subscribeBonplanPro(planId, lang);
      setEntitlement(res.entitlement);
      setProMessage(res.message);
    } finally {
      setProBusy(false);
    }
  };

  const handleRestore = async () => {
    if (proBusy) return;
    setProBusy(true);
    setProMessage('');
    try {
      const res = await restoreBonplanPurchases(lang);
      setEntitlement(res.entitlement);
      setProMessage(res.message);
    } finally {
      setProBusy(false);
    }
  };

  const scanned = async (code: string) => {
    setScan(false); setTab('offres'); setQ(''); setStore(''); setFound({ name: tCopy.scanSearching, ids: [], busy: true });
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands&product_type=all`, { signal: AbortSignal.timeout(10000) });
      const p = (await r.json()).product;
      if (!p?.brands && !p?.product_name) return setFound({ name: tCopy.scanUnknown, ids: [] });
      setFound({ name: p.product_name || p.brands, ids: matchProduct(offers, p.brands || '', p.product_name || '').map(o => o.id) });
    } catch { setFound({ name: tCopy.scanOffline, ids: [] }); }
  };

  return <>
    <header>
      <div className="bar">
        <div className="brand-group">
          <h1>Bonplan</h1>
          <button
            className={'pro-pill' + (entitlement.isPro ? ' active' : '')}
            onClick={() => { setProMessage(''); setProOpen(true); }}
          >
            {entitlement.isPro ? tCopy.proActiveBadge : tCopy.proBtn}
          </button>
        </div>
        <div className="header-actions">
          {fresh && <button className={'fresh' + (fresh.ok ? '' : ' old')} onClick={() => setAbout(true)}>{fresh.text}</button>}
          <button
            className="icon-pill"
            onClick={() => setLegalOpen(true)}
            aria-label={tCopy.legalTitle}
            title={tCopy.legalTitle}
          >
            ⚖️
          </button>
          <button
            className="icon-pill"
            onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
            aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'}
            title={lang === 'fr' ? 'Switch to English' : 'Passer en français'}
          >
            {lang === 'fr' ? '🇫🇷' : '🇬🇧'}
          </button>
        </div>
      </div>
      {tab === 'offres' && <div className="search">
        <input type="search" aria-label={tCopy.searchAria} placeholder={tCopy.searchPlaceholder} value={q} onChange={e => { setFound(null); setQ(e.target.value); }} />
        <button onClick={() => setScan(true)} aria-label={tCopy.scanAria}><Bars /></button>
      </div>}
    </header>
    <main>
      {expiringAlerts.length > 0 && tab !== 'courses' && (
        <button className="alert-strip" onClick={() => setTab('courses')}>
          <strong>⏰ {tCopy.expiringTitle} ({expiringAlerts.length})</strong>
          <span>{formatAlertLine(expiringAlerts[0], lang)}</span>
        </button>
      )}
      {tab === 'cumuls' ? <>
        <div className="lead"><h2>{tCopy.leadTitle}</h2><p>{tCopy.leadDesc}</p></div>
        {monthlySavings.totalSaved > 0 && (
          <button className="savings-mini" onClick={() => setTab('courses')}>
            <span>{tCopy.savingsThisMonth}</span>
            <strong>+{eur(monthlySavings.totalSaved)}</strong>
          </button>
        )}
        {!feed && !failed && <p className="empty">{tCopy.loading}</p>}
        {failed && <p className="empty">{tCopy.loadErr}</p>}
        <ul className="labels">{plans.map(({ o, p }) => <li key={o.id}><button className="plan" onClick={() => setOpen(o)}>
          <Store o={o} lang={lang} /><span className="title">{o.title}</span>
          <span className="fall"><s>{eur(p.start)}</s><strong>{eur(p.end)}</strong><em>−{p.percent} %</em></span>
          <span className="tags">{p.steps.map(x => <i key={x.label}>{x.label} −{eur(x.amount)}</i>)}</span></button></li>)}</ul>
        {gifts.length > 0 && <section>
          <div className="sec-head"><h2>{tCopy.cartTitle}</h2><span className="partner-tag">{tCopy.partnerBadge}</span></div>
          <p className="note">{tCopy.cartDesc} {AFFILIATE_DISCLOSURE[lang]}</p>
          <div className="gifts">{gifts.map(g => { const [bg, fg] = colors(g.store); return <a key={g.store} href={g.url} target="_blank" rel="noreferrer" style={{ background: bg, color: fg }}><b>{String(g.rate).replace('.', ',')} %</b>{g.store}<small>{g.where}, {tCopy.withApp} {g.app}</small></a>; })}</div></section>}
        {offers.some(o => o.kind === 'rayon') && <section><h2>{tCopy.aisleTitle}</h2><ul className="labels">{offers.filter(o => o.kind === 'rayon').map(o => <li key={o.id}><button className="plan" onClick={() => setOpen(o)}><Store o={o} lang={lang} /><span className="title">{o.title}</span><span className="when">{whenLabel(o, today, lang)}</span></button></li>)}</ul></section>}
      </> : tab === 'offres' ? <>
        {found ? <div className="found"><strong>{found.name}</strong><button onClick={() => setFound(null)}>{tCopy.seeAll}</button></div>
          : stores.length > 1 && <div className="stores">
            {['', ...stores].map(s => <button key={s} aria-pressed={store === s} style={s ? { background: colors(s)[0], color: colors(s)[1] } : undefined} onClick={() => setStore(store === s ? '' : s)}>{s || tCopy.allStores}</button>)}</div>}
        {!feed && !failed && <p className="empty">{tCopy.loading}</p>}
        {failed && <p className="empty">{tCopy.loadErr}</p>}
        {feed && !shown.length && !found?.busy && <p className="empty">{found ? tCopy.noFoundOffer : tCopy.noOffer}</p>}
        <ul className="labels">{shown.map(o => <li key={o.id}><Label o={o} today={today} lang={lang} on={list.includes(o.id)} open={() => setOpen(o)} toggle={() => toggle(o.id)} /></li>)}</ul>
      </> : <Shopping
        mine={mine}
        done={done}
        onToggleDone={handleToggleDone}
        open={setOpen}
        gifts={gifts}
        back={() => setTab('cumuls')}
        vouchers={vouchers}
        setVouchers={setVouchers}
        expiringAlerts={expiringAlerts}
        monthlySavings={monthlySavings}
        isPro={entitlement.isPro}
        openPro={() => { setProMessage(''); setProOpen(true); }}
        lang={lang}
      />}

      {!entitlement.isPro && ADMOB_BANNER_CONFIG.enabled && (
        <aside className="ad-banner" aria-label={tCopy.adTag} data-ad-unit-ios={ADMOB_BANNER_CONFIG.iosUnitId} data-ad-unit-android={ADMOB_BANNER_CONFIG.androidUnitId}>
          <div className="ad-banner-left">
            <span className="ad-tag">{tCopy.adTag}</span>
            <span>{tCopy.adSlotText}</span>
          </div>
          <button className="ad-remove" onClick={() => { setProMessage(''); setProOpen(true); }}>
            {tCopy.adRemoveCta}
          </button>
        </aside>
      )}
    </main>
    <nav>
      <button aria-current={tab === 'cumuls'} onClick={() => setTab('cumuls')}>{tCopy.tabs.cumuls}</button>
      <button aria-current={tab === 'offres'} onClick={() => setTab('offres')}>{tCopy.tabs.offres}</button>
      <button aria-current={tab === 'courses'} onClick={() => setTab('courses')}>{tCopy.tabs.courses}{mine.length > 0 && <b>{mine.length}</b>}</button>
    </nav>
    {open && <Sheet close={() => setOpen(null)} closeLabel={tCopy.close}>
      <Store o={open} lang={lang} /><h2>{open.title}</h2>
      <Plan o={open} offers={offers} gifts={gifts} lang={lang} />
      <p className="note">{whenLabel(open, today, lang)}. {tCopy.foundOn} {feed!.sources.find(s => s.id === open.source)?.name}, {tCopy.publishedOn} {new Date(open.published).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long' })}.</p>
      <button className="main" onClick={() => { toggle(open.id); setOpen(null); }}>{list.includes(open.id) ? tCopy.removeList : tCopy.addList}</button>
      <a className="second" href={open.url} target="_blank" rel="noreferrer">
        {tCopy.seeTerms} {isPartnerAffiliateUrl(open.url) && <span className="partner-tag">{tCopy.partnerBadge}</span>}
      </a>
      {isPartnerAffiliateUrl(open.url) && <p className="note small-disclosure">{AFFILIATE_DISCLOSURE[lang]}</p>}
      <button className="quiet" onClick={() => { setHidden([...hidden, open.id]); setOpen(null); }}>{tCopy.notWorking}</button>
    </Sheet>}
    {about && feed && <Sheet close={() => setAbout(false)} closeLabel={tCopy.close}>
      <h2>{tCopy.aboutTitle}</h2>
      <p>{tCopy.aboutDesc}</p>
      {feed.sources.map(s => <div className="source" key={s.id}><strong>{s.name}</strong>
        <span>{s.ok ? tCopy.keptOf(s.kept, s.read) : tCopy.readFailed}</span></div>)}
      <button className="second" disabled={busy} onClick={refresh}>{busy ? tCopy.refreshing : tCopy.refreshNow}</button>
      <p className="note">{tCopy.aboutFooter(new Date(feed.updated).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'long', timeStyle: 'short' }))}</p>
    </Sheet>}
    {legalOpen && <Sheet close={() => setLegalOpen(false)} closeLabel={tCopy.close}>
      <h2>{tCopy.legalTitle}</h2>
      <div className="legal-block"><strong>📷 {tCopy.legalLocalTitle}</strong><p>{tCopy.legalLocalBody}</p></div>
      <div className="legal-block"><strong>🥫 {tCopy.legalOffTitle}</strong><p>{tCopy.legalOffBody}</p></div>
      <div className="legal-block"><strong>🤝 {tCopy.legalAffTitle}</strong><p>{tCopy.legalAffBody}</p></div>
      <div className="legal-block"><strong>🔒 {tCopy.legalNoSellTitle}</strong><p>{tCopy.legalNoSellBody}</p></div>
      <p className="note">{AUTO_RENEW_TERMS[lang]}</p>
      <button className="main" onClick={() => setLegalOpen(false)}>{tCopy.close}</button>
    </Sheet>}
    {proOpen && <Sheet close={() => setProOpen(false)} closeLabel={tCopy.close}>
      <div className="sec-head"><h2>✨ {tCopy.proTitle}</h2>{entitlement.isPro && <span className="pro-active-chip">{tCopy.proActiveBadge}</span>}</div>
      <p className="note">{entitlement.isPro ? tCopy.proActiveNotice : tCopy.proLead}</p>
      <ul className="pro-features">{BONPLAN_PRO_FEATURES[lang].map(f => <li key={f}>✓ {f}</li>)}</ul>
      {!entitlement.isPro && (
        <div className="pro-plans">
          {BONPLAN_PRO_PLANS.map(plan => (
            <button
              key={plan.id}
              className={'plan-btn' + (plan.billingPeriod === 'yearly' ? ' featured' : '')}
              disabled={proBusy}
              onClick={() => void handleSubscribe(plan.id)}
            >
              <div>
                <strong>{plan.title[lang]} {plan.badge && <em>{plan.badge[lang]}</em>}</strong>
                <small>{plan.subtitle[lang]}</small>
              </div>
              <span className="plan-price"><b>{plan.priceLabel[lang]}</b>{plan.periodLabel[lang]}</span>
            </button>
          ))}
        </div>
      )}
      {proMessage && <p className="pro-status" role="status">{proMessage}</p>}
      <button className="second" disabled={proBusy} onClick={() => void handleRestore()}>{tCopy.proRestore}</button>
      <p className="note legal-terms">{AUTO_RENEW_TERMS[lang]}</p>
      <button className="quiet" onClick={() => { setProOpen(false); setLegalOpen(true); }}>{tCopy.proLegalLink}</button>
    </Sheet>}
    {scan && <Scanner close={() => setScan(false)} got={scanned} lang={lang} />}
  </>;
}

function formatAlertLine(alert: ExpiringVoucherAlert, lang: Lang): string {
  const t = COPY[lang];
  const label = alert.voucher.name || t.couponDefault;
  if (alert.daysLeft < 0) return `${label} — ${t.expiringAlready}`;
  if (alert.daysLeft === 0) return `${label} — ${t.expiringToday}`;
  if (alert.daysLeft === 1) return `${label} — ${t.expiringTomorrow}`;
  return `${label} — ${t.expiringInDays(alert.daysLeft)}`;
}

const Store = ({ o, lang }: { o: Offer; lang: Lang }) => { const [bg, fg] = colors(o.store); return <span className="store" style={{ background: bg, color: fg }}>{o.store || o.brand || COPY[lang].allBrands}</span>; };

/* Le prix descend marche après marche */
function Plan({ o, offers, gifts, lang }: { o: Offer; offers: Offer[]; gifts: Gift[]; lang: Lang }) {
  const t = COPY[lang];
  const p = stack(o, offers, gifts);
  const others = (o.extras || []).filter(x => !p.steps.some(s => s.url === x.url));
  if (o.kind === 'rayon') return <><p>{t.aisleInfo}</p>
    {others.length > 0 && <div className="others"><b>{t.extraApps} <span className="partner-tag">{t.partnerBadge}</span></b>{others.map((x, i) => <a key={i} href={x.url} target="_blank" rel="noreferrer"><span>{x.app}</span><em>{x.amount ? '−' + eur(x.amount) : `−${x.percent} %`}</em></a>)}</div>}</>;
  if (!p.steps.length) return <><Price o={o} />{o.kind === 'bon' && o.app && <p>{o.app}.</p>}</>;
  return <><ol className="steps">
    <li><span>{t.checkoutPrice}</span><b>{eur(p.start)}</b></li>
    {p.steps.map(x => <li key={x.label}><span><a href={x.url} target="_blank" rel="noreferrer">{x.label}</a> {isPartnerAffiliateUrl(x.url) && <span className="partner-tag">{t.partnerBadge}</span>}<small>{x.how}{x.sure ? '' : t.toVerify}</small></span><b>−{eur(x.amount)}</b></li>)}
    <li className="end"><span>{t.finalCost}</span><b>{eur(p.end)}</b></li></ol>
    {others.length > 0 && <div className="others"><b>{t.alsoOffered} <span className="partner-tag">{t.partnerBadge}</span></b>{others.map((x, i) => <a key={i} href={x.url} target="_blank" rel="noreferrer"><span>{x.app}</span><em>{x.amount ? '−' + eur(x.amount) : `−${x.percent} %`}{x.per > 1 ? t.forCount(x.per) : ''}</em></a>)}</div>}
    {p.steps.some(x => !x.sure) && <p className="note">{t.toVerifyNote}</p>}</>;
}

const Price = ({ o }: { o: Offer }) => {
  const [a, b] = (o.kind === 'bon' ? o.off : o.price || 0).toFixed(2).split('.');
  return <div className={'price ' + o.kind} aria-label={(o.kind === 'bon' ? 'Moins ' : '') + eur(o.kind === 'bon' ? o.off : o.price || 0)}>
    {o.kind === 'bon' && '−'}{a}<sup>€{b}</sup></div>;
};

function Label({ o, today, lang, on, open, toggle }: { o: Offer; today: string; lang: Lang; on: boolean; open: () => void; toggle: () => void }) {
  const t = COPY[lang];
  return <article className="label" style={{ borderColor: colors(o.store)[0] }}>
    <button className="body" onClick={open}>
      <Store o={o} lang={lang} /><span className="title">{o.title}</span>
      <span className="when">{whenLabel(o, today, lang)}</span></button>
    <div className="side">{o.kind !== 'rayon' && <Price o={o} />}{till(o) > (o.price || 0) && <span className="card">{t.afterReturn}</span>}
      <button className="add" aria-pressed={on} aria-label={on ? t.removeList : t.addList} onClick={toggle}>{on ? t.added : t.add}</button></div>
  </article>;
}

function Shopping({
  mine, gifts, done, onToggleDone, open, back, vouchers, setVouchers, expiringAlerts, monthlySavings, isPro, openPro, lang,
}: {
  mine: Offer[];
  gifts: Gift[];
  done: string[];
  onToggleDone: (o: Offer) => void;
  open: (o: Offer) => void;
  back: () => void;
  vouchers: Voucher[];
  setVouchers: (v: Voucher[]) => boolean;
  expiringAlerts: ExpiringVoucherAlert[];
  monthlySavings: ReturnType<typeof computeMonthlySavings>;
  isPro: boolean;
  openPro: () => void;
  lang: Lang;
}) {
  const tCopy = COPY[lang];
  const [show, setShow] = useState<Voucher | null>(null);
  const [draft, setDraft] = useState<Voucher | null>(null);
  const [error, setError] = useState('');
  const t = totals(mine), today = localDay();
  const pick = async (f?: File) => {
    if (!f) return;
    try { setError(''); setDraft({ id: String(Date.now()), name: '', until: '', image: await shrink(f) }); }
    catch { setError(tCopy.imgReadErr); }
  };
  return <>
    {/* Tableau de bord d'économies mensuelles */}
    <section className="savings-card">
      <div className="sec-head">
        <h2>💶 {tCopy.savingsTitle}</h2>
        {!isPro && <button className="pro-inline" onClick={openPro}>{tCopy.proBtn}</button>}
      </div>
      {monthlySavings.totalSaved > 0 ? <>
        <div className="savings-hero">
          <div>
            <small>{tCopy.savingsThisMonth}</small>
            <strong>+{eur(monthlySavings.totalSaved)}</strong>
          </div>
          <div className="savings-meta">
            <span>{tCopy.savingsChecked(monthlySavings.checkedCount)}</span>
            <em>{tCopy.savingsYearly(eur(monthlySavings.projectedYearly))}</em>
          </div>
        </div>
        {monthlySavings.byStore.length > 0 && (
          <div className="savings-stores">
            <small>{tCopy.savingsByStore}</small>
            <ul>
              {monthlySavings.byStore.map(row => (
                <li key={row.store}>
                  <span>{row.store} ({row.count})</span>
                  <b>+{eur(row.saved)}</b>
                </li>
              ))}
            </ul>
          </div>
        )}
      </> : <p className="note">{tCopy.savingsEmpty}</p>}
    </section>

    {/* Alertes bons bientôt expirés */}
    {expiringAlerts.length > 0 && (
      <section className="expiry-alerts" role="alert">
        <h2>⏰ {tCopy.expiringTitle} ({expiringAlerts.length})</h2>
        <ul>
          {expiringAlerts.map(a => (
            <li key={a.voucher.id} className={a.severity}>
              <button onClick={() => setShow(a.voucher)}>
                <span>{formatAlertLine(a, lang)}</span>
                <b>›</b>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )}

    {mine.length ? <>
      <div className="total"><span>{tCopy.payTill}</span><strong>{eur(t.till)}</strong>
        {t.card > 0 && <em>{tCopy.backCard(eur(t.card))}</em>}{t.odr > 0 && <em>{tCopy.backOdr(eur(t.odr))}</em>}{t.off > 0 && <em>{tCopy.beforeCoupons(eur(t.off))}</em>}</div>
      {byStore(mine).map(([s, os]) => <section key={s}><h2><Store o={os[0]} lang={lang} /></h2>{gifts.filter(g => g.store === s).map(g => <p className="tip" key={g.app}>{tCopy.giftTip(g.app, eur(totals(os).till * g.rate / 100))}<b>{eur(totals(os).till * g.rate / 100)}</b>{tCopy.giftReturned} <span className="partner-tag">{tCopy.partnerBadge}</span></p>)}<ul className="list">{os.map(o => <li key={o.id}>
        <label><input type="checkbox" checked={done.includes(o.id)} onChange={() => onToggleDone(o)} /><span>{o.title}</span></label>
        <button onClick={() => open(o)}>{o.kind === 'bon' ? '−' + eur(o.off) : eur(till(o))}</button></li>)}</ul></section>)}
    </> : <div className="empty"><p>{tCopy.emptyList}</p><button className="main" onClick={back}>{tCopy.seeOffersBtn}</button></div>}

    <section><h2>{tCopy.myCoupons}</h2>
      <div className="vouchers">{vouchers.map(v => <button key={v.id} onClick={() => setShow(v)} className={v.until && v.until < today ? 'gone' : ''}>
        <img src={v.image} alt="" /><span>{v.name || tCopy.couponDefault}</span>{v.until && <small>{v.until < today ? tCopy.expired : whenLabel({ until: v.until, from: null } as Offer, today, lang)}</small>}</button>)}
        <label className="new"><input type="file" accept="image/*" onChange={e => { pick(e.target.files?.[0]); e.target.value = ''; }} />{tCopy.addCoupon}</label></div>
      {error && <p className="error" role="alert">{error}</p>}</section>

    {mine.length > 0 && <section>
      <div className="sec-head"><h2>{tCopy.afterCheckout}</h2><span className="partner-tag">{tCopy.partnerBadge}</span></div>
      <p className="note">{tCopy.afterCheckoutDesc} {AFFILIATE_DISCLOSURE[lang]}</p>
      <div className="apps">{TICKET_APPS.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}</div></section>}

    {draft && <Sheet close={() => setDraft(null)} closeLabel={tCopy.close}><h2>{tCopy.newCoupon}</h2><img className="preview" src={draft.image} alt={tCopy.couponPreview} />
      <label className="field">{tCopy.couponName}<input value={draft.name} placeholder={tCopy.couponNamePlaceholder} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
      <label className="field">{tCopy.validUntil}<input type="date" value={draft.until} onChange={e => setDraft({ ...draft, until: e.target.value })} /></label>
      <button className="main" onClick={() => { setVouchers([...vouchers, draft]) ? setDraft(null) : (setDraft(null), setError(tCopy.noSpace)); }}>{tCopy.save}</button></Sheet>}
    {show && <div className="full" role="dialog" aria-label={show.name || tCopy.couponDefault}><img src={show.image} alt={show.name || tCopy.couponDefault} />
      <div><button onClick={() => { setVouchers(vouchers.filter(v => v.id !== show.id)); setShow(null); }}>{tCopy.delete}</button><button className="main" onClick={() => setShow(null)}>{tCopy.close}</button></div></div>}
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

function Scanner({ close, got, lang }: { close: () => void; got: (code: string) => void; lang: Lang }) {
  const t = COPY[lang];
  const video = useRef<HTMLVideoElement>(null), [code, setCode] = useState(''), [msg, setMsg] = useState<string>(t.scanAim);
  useEffect(() => {
    let stop: (() => void) | undefined, over = false;
    (async () => {
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/browser');
        const c = await new BrowserMultiFormatReader().decodeFromConstraints({ video: { facingMode: 'environment' } }, video.current!, r => {
          if (r && !over && /^\d{8,14}$/.test(r.getText())) { over = true; got(r.getText()); }
        });
        over ? c.stop() : stop = () => c.stop();
      } catch { if (!over) setMsg(t.scanNoCam); }
    })();
    return () => { over = true; stop?.(); };
  }, []);
  return <Sheet close={close} closeLabel={t.close}><h2>{t.scanTitle}</h2><video ref={video} muted playsInline /><p className="note">{msg}</p>
    <form className="search" onSubmit={e => { e.preventDefault(); if (/^\d{8,14}$/.test(code)) got(code); else setMsg(t.scanDigitsErr); }}>
      <input inputMode="numeric" aria-label="Code-barres" placeholder="3017620422003" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /><button>OK</button></form></Sheet>;
}

function Sheet({ close, closeLabel, children }: { close: () => void; closeLabel: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current!.showModal(); }, []);
  return <dialog ref={ref} onCancel={close} onClick={e => { if (e.target === ref.current) close(); }}><div className="sheet"><button className="x" onClick={close} aria-label={closeLabel}>×</button>{children}</div></dialog>;
}

const Bars = () => <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M3 5v14M7 5v14M10 5v14M14.500 5v14M17.500 5v14M21 5v14" stroke="currentColor" strokeWidth="2" /></svg>;

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
