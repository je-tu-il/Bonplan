# OptiDeal - Agrégateur & Optimiseur de Cumuls de Courses (@nelson_mrq edition)

> **Ne payez plus vos courses : cumulez les applications et faites-vous payer !**  
> Inspiré des stratégies de cumul et d'optimisation extrême partagées par **@nelson_mrq** sur Instagram, TikTok et YouTube.

---

## 💡 Le Problème & La Solution

Sur les réseaux sociaux, des créateurs comme **Nelson Marquès** montrent des caddies remplis de courses payés quelques centimes, 100% gratuits ou même **bénéficiaires** (gain net sur le compte bancaire).

Leur secret repose sur le **croisement simultané de 3 budgets marketing indépendants** :
1. **Les promotions de catalogues des supermarchés** (remise immédiate -34%, 50% ou 70% cagnottés sur carte fidélité Carrefour, E.Leclerc, Intermarché).
2. **Les bons de réduction papier ou numériques des industriels** (1€ à 4€ sur Envie de Plus / P&G, Ma Vie En Couleurs / Mondelez-Unilever).
3. **Les applications de remboursement mobile par scan de ticket de caisse** (Shopmium, Coupon Network, Quoty, Fidmarques, 10%).

**OptiDeal** automatise l'ensemble de ce travail fastidieux : l'application scrape, centralise et fusionne ces sources en continu via un moteur d'arbitrage qui calcule le prix net réel de chaque produit et génère la feuille de route pas-à-pas pour l'utilisateur.

---

## ⚡ Fonctionnalités Clés

- 🔥 **Flux des Pépites Bénéficiaires & 100% Remboursées** : Repérez instantanément les produits qui vous rapportent de l'argent ou reviennent à 0 €.
- 🛒 **Optimiseur de Panier Malin** : Ajoutez vos produits et visualisez la facture brute, les déductions caisse, les virements bancaires attendus et la répartition par enseigne (Carrefour, Leclerc, Intermarché).
- 📋 **Feuille de Route des Courses** : Génération d'une checklist chronologique prête à imprimer (*Avant magasin, En caisse, Après les courses*).
- 🔍 **Vérificateur & Scanner de Code-Barres (EAN)** : Testez n'importe quel code-barres en magasin pour savoir s'il est remboursé sur une ou plusieurs applications.
- 📱 **Annuaire des 8+ Applications** : Guide complet de l'écosystème avec les délais de virement, seuils et l'astuce secrète de Nelson pour chacune.
- ⚙️ **Studio de Scraping & Connecteurs** : Panneau d'administration montrant l'état des scrapers et déclenchement de synchronisation à la demande.

---

## 🛠️ Stack Technique

- **Frontend** : React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons + Canvas-Confetti.
- **Backend & API** : Node.js + Express + TypeScript (`tsx`).
- **Scraping & Parsing** : Axios + Cheerio + Pipeline résilient (anti-bot fallback).
- **Moteur d'Arbitrage** : `CumulEngine` & `BasketOptimizerEngine`.

---

## 🚀 Démarrage Rapide

### 1. Installation des dépendances
```bash
npm install
```

### 2. Lancement en mode développement (Serveur API + Application Web)
```bash
npm run dev
```

- **Application Web** : [http://localhost:5173](http://localhost:5173)
- **API Backend** : [http://localhost:3001](http://localhost:3001)

### 3. Build de production
```bash
npm run build
```

---

## 📱 Applications Référencées

| Application / Site | Type d'avantage | Délai de remboursement |
|---|---|---|
| **Shopmium** | Cashback scan ticket & code-barres | 24h à 48h |
| **Coupon Network** | Bons à imprimer + Remboursement sur ticket | 48h ou auto sur carte |
| **Mon Avis Le Rend Gratuit (MARG)** | 100% remboursé en magasin Carrefour | Immédiat en caisse |
| **Envie de Plus (P&G)** | Bons papier 1€ à 4€ (Ariel, Pampers, Oral-B, Lenor) | Immédiat en caisse |
| **Ma Vie En Couleurs** | Bons papier (Lu, Milka, Dove, Skip, Knorr) | Immédiat en caisse |
| **Fidmarques** | Cartes de fidélité multi-marques | Dès le palier atteint |
| **Quoty** | Cashback & prospectus | 3 à 5 jours |
| **10% (Dix Pour Cent)** | 10% de cashback sur marques partenaires | Cagnotte virement |
| **Catalogues Enseignes** | Cagnottes fidélité Carrefour, Leclerc, Intermarché | Immédiat ou jour ouvré |
