# Bonplan : connexions et modèle économique

## Ce qui est branché aujourd'hui

| Source | Accès | Constat du 23/12/2026 |
|---|---|---|
| Dealabs | Flux RSS public | 150 annonces lues, une douzaine gardées |
| Ma Vie en Couleurs | Page publique, autorisée par son robots.txt | 36 lignes lues, 0 gardée : 21 expirées depuis le 30/11 mais encore affichées par le site, 15 épuisées |
| Envie de Bien Manger | Page publique, autorisée par son robots.txt | 9 bons lisibles sur 27, imprimables ou remboursés (24/12/2026) |
| Anti-Crise | Liste et fiches publiques, autorisées par son robots.txt (sauf ses flux) | 105 offres lues, 95 gardées. Chaque fiche dit ce que Shopmium, Coupon Network, FidMe, 10pourcent, La Belle Adresse, Envie de Bien Manger ajoutent sur le produit (24/12/2026) |
| eBuyClub, iGraal | Pages publiques des cartes cadeaux | Meilleur taux gardé par enseigne : Carrefour 4 %, Monoprix 3,5 %, Auchan 3 % (24/12/2026) |
| Poulpeo | Page d'accueil publique, autorisée | Cashback sur cartes cadeaux : Carrefour 3,6 %, Auchan 3 %, Intermarché 2,5 % (24/12/2026) |
| Open Food Facts | API ouverte | Reconnaît un produit scanné |

## Ce qui ne peut pas être aspiré

- **Shopmium en direct** : son robots.txt interdit la lecture automatique des offres. Ses remboursements arrivent quand même dans Bonplan par les fiches Anti-Crise, produit par produit.
- **Coupon Network** : les offres n'apparaissent qu'après chargement dans leur application. Il faut passer par leur programme d'affiliation (lien « Devenez affilié » du site, géré par Effinity).
- **Envie de Plus** : page autorisée, mais offres chargées après connexion.
- **FidMarques** : pas d'offres publiques.
- **Comptes personnels** : demander les mots de passe des utilisateurs pour se connecter à leur place est à exclure, pour leur sécurité et parce que les comptes risquent d'être fermés.

Je n'ai pas pu établir la liste exacte des applications utilisées par nelson_mrq. À compléter depuis son compte.

## Le cumul : comment une promo s'ajoute à une promo

Deux avantages s'additionnent quand ils ne sont pas payés par la même personne :

| Couche | Qui paie | Dans Bonplan |
|---|---|---|
| Promo du magasin | l'enseigne | oui |
| Carte de fidélité, bon d'achat | l'enseigne, plus tard | oui |
| Bon de réduction en caisse | la marque | oui, rapproché par marque |
| Carte cadeau avec cashback | le site de cashback | oui, par enseigne |
| Remboursement sur ticket (Shopmium, Coupon Network…) | la marque | oui si l'annonce le cite ; la liste complète demande un accord |
| Cashback bancaire (Joko, cartes bancaires) | le commerçant | à ajouter : dépend du compte de chacun |

Limites : certains bons refusent le cumul, et deux avantages de la même carte de fidélité ne s'ajoutent pas toujours. L'application écrit « À vérifier » quand le rapprochement vient d'elle.

## Actualiser vite

- Aujourd'hui : relevé quatre fois par jour, relecture à chaque retour dans l'application, bouton « Actualiser maintenant ».
- Avec des partenaires : ils envoient l'offre dès qu'elle change (flux Awin, Effinity ou Kwanko), donc quelques minutes de délai.
- Avec un serveur : trois signalements « ne marche pas » retirent l'offre pour tout le monde.

## Garder l'utilisateur dans l'application

- Fait : offres, liste de courses, scan et bons photographiés à montrer en caisse restent dans l'app.
- Pas encore possible : activer un bon ou envoyer le ticket d'un partenaire. Chaque bon a un code unique émis par la marque, l'afficher sans accord ferait refuser le bon en caisse.
- Étape suivante : un seul ticket photographié chez nous, transmis aux partenaires qui acceptent.

## Vérification des offres

Fait : date de fin, stock, prix présent, vrai supermarché, ancienneté, doublons, avec quatre contrôles par jour puis un second dans l'app.
À ajouter avec un serveur : compter les signalements « ne marche pas ». Aujourd'hui, ce bouton masque l'offre seulement sur le téléphone.

## Quel modèle est viable

1. **Affiliation (départ).** Commission quand un utilisateur s'inscrit ou active une offre chez un partenaire. Aucun stock d'argent à gérer. À négocier en premier : Coupon Network via Effinity, puis Shopmium.
2. **Offres payées par les marques (cible).** Une marque finance un remboursement et paie par produit réellement vendu, prouvé par le ticket. C'est le plus rentable, mais il faut une audience et de quoi lire les tickets et détecter la fraude.
3. **Abonnement (complément).** Alertes sur ses produits, meilleur panier par magasin. À tester seulement une fois les offres assez nombreuses.

À éviter : vendre les données de courses. Cela casserait la confiance et exige un consentement strict.

Exemple à vérifier avec de vrais chiffres : 10 000 utilisateurs actifs × 2 offres par mois × 0,20 € de commission = 4 000 € par mois. Le montant de 0,20 € est une hypothèse, pas un tarif constaté.

## Avant un lancement public

- Demander l'accord écrit d'Anti-Crise en premier (c'est la source la plus riche), puis de Dealabs et de Ma Vie en Couleurs : réutiliser une partie importante de leur base sans accord est risqué en droit français, même si la lecture est techniquement ouverte.
- Signaler clairement les offres rémunérées.

## Première démarche conseillée

S'inscrire comme éditeur sur Effinity et demander le programme Coupon Network, avec accès au flux d'offres.
