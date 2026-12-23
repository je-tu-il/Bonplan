# Bonplan

Les vraies promos des supermarchés au même endroit, contrôlées chaque matin.

- **Offres** : cherche, filtre par magasin ou scanne un produit.
- **Mes courses** : la liste par magasin, le total en caisse, ce qui revient sur la carte, et tes bons à montrer.

`collect/` lit les sources et écarte ce qui est expiré, épuisé ou sans prix. Le résultat est `public/offers.json`, mis à jour chaque jour par `.github/workflows/offres.yml`. L'application le lit directement, sans serveur.

```
npm install
npm run collect   # met à jour les offres
npm run dev       # lance l'application
npm test
```

Sources, limites et modèle économique : [docs/MODELE.md](docs/MODELE.md).
