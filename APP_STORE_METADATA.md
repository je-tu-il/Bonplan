# Bonplan — App Store & Google Play Submission Metadata

**Bundle ID / Application ID:** `com.jetuil.bonplan`  
**Version:** `1.2.0` (Build `3`)  
**Primary Category:** Shopping (Secondary: Finance / Food & Drink)  
**Age Rating:** 4+ (Everyone)  
**Languages:** Français (FR) & English (EN)  
**Privacy Policy:** `PRIVACY_POLICY.md`

---

## 1. App Store & Google Play Listing — Français (FR)

### Titre (30 car. max)
`Bonplan — Promos & Cumuls`

### Sous-titre iOS (30 car. max)
`Courses, bons & cashback`

### Description courte Google Play (80 car. max)
`Additionne promos supermarché, carte fidélité, bons et remboursements en caisse.`

### Texte promotionnel iOS (170 car. max)
`Nouveau : tableau de bord d'économies mensuelles, alertes bons bientôt expirés, interface FR/EN et Bonplan+ sans publicité (3 jours gratuits) !`

### Description complète (FR)
Paie tes courses moins cher **deux fois sur le même produit** avec **Bonplan** !

Bonplan rassemble et vérifie quatre fois par jour les vraies promotions des supermarchés français (Carrefour, E.Leclerc, Intermarché, Auchan, Lidl, Aldi, Monoprix, Magasins U, Picard…) et calcule automatiquement le **cumul maximal** possible :

- **Cumuls intelligents** : promo magasin + carte de fidélité + bon de réduction marque + carte cadeau cashback + offre de remboursement (Shopmium, Coupon Network, FidMe…)
- **Scanner de code-barres** : scanne un produit en rayon (propulsé par Open Food Facts) pour voir instantanément toutes les offres actives dessus
- **Liste de courses par magasin** : total exact à avancer en caisse, retour carte fidélité et remboursements attendus
- **Porte-bons local & alertes d'expiration** : photographie tes bons de réduction et sois prévenu avant qu'ils n'expirent
- **Tableau de bord d'économies mensuelles** : coche tes articles en caisse et suis les euros réellement économisés chaque mois

**Bonplan+ (Abonnement optionnel — 3 jours d'essai gratuit)**
- **1,99 € / mois** (`com.jetuil.bonplan.pro.monthly`) ou **14,99 € / an** (`com.jetuil.bonplan.pro.yearly`)
- Zéro bannière publicitaire
- Tableau de bord d'économies mensuelles par enseigne et alertes prioritaires sur tes bons expirants
- Renouvellement automatique via Apple ID / Google Play, annulable à tout moment 24h avant l'échéance.

**100 % respectueux de ta vie privée**
Aucun compte obligatoire, aucune vente de données, photos de bons conservées uniquement sur ton téléphone, transparence totale sur nos liens partenaires.

### Mots-clés App Store FR (100 car. max)
`promo,supermarche,courses,bon reduction,cashback,coupons,carrefour,leclerc,intermarche,economie`

---

## 2. App Store & Google Play Listing — English (EN)

### Title (30 chars max)
`Bonplan — Grocery Deals Stack`

### iOS Subtitle (30 chars max)
`Coupons, cashback & shopping`

### Google Play Short Description (80 chars max)
`Stack supermarket promos, loyalty cards, brand coupons & cashback on groceries.`

### iOS Promotional Text (170 chars max)
`New: Monthly Savings Dashboard, Expiring Coupon Alerts, FR/EN switcher & ad-free Bonplan+ (3-day free trial)!`

### Full Description (EN)
Pay less for the **same grocery item twice** with **Bonplan**!

Bonplan verifies French supermarket deals four times a day (Carrefour, E.Leclerc, Intermarché, Auchan, Lidl, Aldi, Monoprix, Magasins U, Picard…) and calculates the exact **stackable final price**:

- **Automatic Deal Stacking**: store promo + loyalty card credit + brand coupon + gift card cashback + receipt rebate apps
- **Barcode Scanner**: scan any grocery barcode in-store (powered by Open Food Facts) to find active deals immediately
- **Smart Shopping List**: grouped by store with exact checkout total, loyalty credit, and expected rebates
- **Local Coupon Wallet & Expiration Alerts**: save photos of your coupons on-device and get alerted before they expire
- **Monthly Savings Dashboard**: check off items as you shop and track total euros saved every month

**Bonplan+ (Optional Subscription — 3-Day Free Trial)**
- **€1.99 / month** (`com.jetuil.bonplan.pro.monthly`) or **€14.99 / year** (`com.jetuil.bonplan.pro.yearly`)
- Zero ad banners
- Store-by-store monthly savings dashboard & priority expiring coupon alerts
- Auto-renewable via Apple ID / Google Play; cancel anytime at least 24 hours before renewal.

**Privacy First**
No account required, no personal data sold, coupon photos stay strictly on your device, and transparent partner link disclosures.

### App Store Keywords EN (100 chars max)
`grocery,deals,coupons,cashback,supermarket,savings,shopping list,barcode,scanner,promo,france`

---

## 3. Privacy Nutrition Labels (App Store) & Data Safety (Google Play)

- **App Store Privacy Manifest (`PrivacyInfo.xcprivacy`):**
  - `NSPrivacyTracking`: `false`
  - `NSPrivacyCollectedDataTypes`: `[]`
  - `NSPrivacyAccessedAPITypes`: `NSPrivacyAccessedAPICategoryUserDefaults` (`CA92.1`)
- **Export Compliance:** `ITSAppUsesNonExemptEncryption = false` (set automatically via `PlistBuddy` in `.github/workflows/mobile.yml`)
- **App Store Privacy Label:** **Data Not Collected** (shopping list, coupon photos, and savings history remain 100% on-device; barcode EAN queries to Open Food Facts are anonymous; optional AdMob banner uses non-personalized requests only).
- **Google Play Data Safety:**
  - Personal data collected: **None**
  - Data shared with third parties: **None**
  - Encryption in transit: **Yes (HTTPS)**

---

## 4. Monetization & Affiliate Roadmap

1. **Phase 1 — Transparent Affiliate Partners (Live Disclosure)**
   - Enroll as publisher on **Effinity** (Coupon Network), **Awin** (Shopmium / Carrefour / Auchan), and **Kwanko** / direct cashback referral programs (iGraal, Poulpeo, eBuyClub).
   - Every partner/cashback link carries a clear `Partenaire` / `Partner` disclosure badge + full explanation in the in-app Legal & Transparency modal.
2. **Phase 2 — Bonplan+ Freemium Subscription**
   - Free tier: full deal stacker + barcode scanner + non-personalized AdMob banner slot.
   - **Bonplan+** (`com.jetuil.bonplan.pro.monthly` €1.99/mo & `com.jetuil.bonplan.pro.yearly` €14.99/yr, 3-day free trial): ad-free experience + detailed store-by-store Monthly Savings Dashboard + priority Expiring Coupon Alerts.
3. **Phase 3 — Brand-Sponsored Rebates & Real-Time Feeds**
   - Partner API feeds for instant promo updates and direct brand-funded coupon campaigns.

---

## 5. Paid Acquisition Hooks (TikTok / Meta / Apple Search Ads)

### TikTok / Reels Hooks (FR)
1. **Choc Ticket de Caisse :** *"Comment j'ai payé mes courses -68 % chez Carrefour en cumulant 4 applis sur le même produit (tout est calculé automatiquement) 🛒💸"*
2. **Anti-Inflation :** *"Tu paies encore tes courses plein pot ? Scanne n'importe quel produit en rayon et cette app te montre les bons + remboursements cachés 📱🔥"*
3. **Bons expirés :** *"J'ai arrêté de perdre 30 €/mois de bons de réduction oubliés grâce à cette astuce sur mon téléphone."*

### Apple Search Ads (ASA) Keywords
- **Exact FR:** `bon plan courses`, `promo supermarche`, `code promo courses`, `optimisation courses`, `catalogue promo`, `anti crise`, `shopmium alternative`
- **Exact EN (Expats in France):** `france grocery deals`, `carrefour coupons`, `supermarket promos france`
