# Architecture Professionnelle — OptiDeal (Bonplan)

## 1. Architecture Applicative
OptiDeal repose sur une architecture fullstack moderne :
- **Moteur de cumul (cumulEngine.ts)** : Calcule l'intersection légale entre réductions immédiates, coupons imprimables et applications de cashback (Shopmium, EnvieDePlus, CouponNetwork).
- **Optimiseur de panier (basketOptimizerEngine.ts)** : Trie et priorise les produits selon leur reste-à-charge effectif.
- **Frontend React 19 / Tailwind** : Interface ultra-réactive avec scanner de codes-barres embarqué.

## 2. Scalabilité
- Traitement de panier déportable dans un Web Worker.
- Architecture modulaire prête pour le branchement sur les APIs Drive (Carrefour, Auchan, Leclerc).
