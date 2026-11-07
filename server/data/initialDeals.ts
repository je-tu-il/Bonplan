import { CombinedCumulDeal, RawDeal } from '../types.js';

export const INITIAL_COMBINED_DEALS: CombinedCumulDeal[] = [
  {
    id: 'cumul-ariel-carrefour-01',
    title: 'Ariel All-in-1 Pods Lessive Capsules Original (38 lavages)',
    brand: 'Ariel',
    category: 'Entretien & Lessive',
    imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80',
    ean: '8001090123456',
    store: 'Carrefour',
    basePrice: 15.90,
    storeDiscount: {
      source: 'Carrefour Catalogue',
      label: '70% cagnotté sur Carte Carrefour',
      type: 'cagnotte',
      amount: 11.13
    },
    coupons: [
      {
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus',
        type: 'printable',
        label: 'Bon de réduction imprimable P&G Ariel',
        amount: 3.00,
        url: 'https://www.enviedeplus.com'
      }
    ],
    cashbacks: [
      {
        source: 'shopmium',
        sourceName: 'Shopmium',
        label: 'Offre remboursement capsule Ariel',
        amount: 2.00,
        url: 'https://www.shopmium.com/fr'
      },
      {
        source: 'coupon_network',
        sourceName: 'Coupon Network',
        label: 'Remboursement sur ticket Ariel',
        amount: 1.50,
        url: 'https://www.couponnetwork.fr'
      }
    ],
    totalDiscount: 17.63,
    netPrice: -1.73,
    discountPercent: 111,
    isProfitable: true,
    isFree: true,
    profitAmount: 1.73,
    difficulty: 'Facile',
    popularityScore: 99,
    expirationDate: '2026-11-20',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer le bon de réduction de 3,00 €',
        tip: 'Rendez-vous sur enviedeplus.com, connectez-vous et imprimez le bon Ariel All-in-1 Pods.',
        badge: 'Envie de Plus'
      },
      {
        step: 2,
        phase: 'avant_magasin',
        action: 'Activer l’offre dans Shopmium',
        tip: 'Ouvrez l’application Shopmium et cliquez sur le bouton de réservation de l’offre pour bloquer votre quota.',
        badge: 'Shopmium'
      },
      {
        step: 3,
        phase: 'en_magasin',
        action: 'Acheter le paquet et scanner la carte de fidélité',
        tip: 'Prenez la boîte exacte de 38 doses. Donnez le bon papier de 3€ en caisse et présentez votre carte Carrefour. Vous cagnottez 11,13 €.',
        badge: 'En Caisse'
      },
      {
        step: 4,
        phase: 'apres_magasin',
        action: 'Scanner le ticket sur Shopmium et Coupon Network',
        tip: 'Scannez le code-barre de la boîte puis photographiez votre ticket de caisse. Vous recevez 2,00 € (Shopmium) et 1,50 € (Coupon Network) par virement bancaire.',
        badge: 'Remboursement'
      }
    ]
  },
  {
    id: 'cumul-lenor-leclerc-02',
    title: 'Lenor Adoucissant Souffle Précieux Parfum Durable (48 lavages)',
    brand: 'Lenor',
    category: 'Entretien & Lessive',
    imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=600&q=80',
    ean: '8001841345678',
    store: 'E.Leclerc',
    basePrice: 4.85,
    storeDiscount: {
      source: 'E.Leclerc Prospectus',
      label: '50% en Ticket E.Leclerc',
      type: 'cagnotte',
      amount: 2.43
    },
    coupons: [
      {
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus',
        type: 'printable',
        label: 'Bon de réduction imprimable Lenor',
        amount: 1.50,
        url: 'https://www.enviedeplus.com'
      }
    ],
    cashbacks: [
      {
        source: 'shopmium',
        sourceName: 'Shopmium',
        label: 'Remboursement Shopmium Adoucissant',
        amount: 1.50,
        url: 'https://www.shopmium.com/fr'
      }
    ],
    totalDiscount: 5.43,
    netPrice: -0.58,
    discountPercent: 112,
    isProfitable: true,
    isFree: true,
    profitAmount: 0.58,
    difficulty: 'Facile',
    popularityScore: 94,
    expirationDate: '2026-11-22',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer le coupon de 1,50 € sur Envie de Plus',
        tip: 'Coupon valable 1 mois dès impression.',
        badge: 'Envie de Plus'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Passer la carte E.Leclerc en caisse',
        tip: 'Le ticket E.Leclerc de 2,43 € est crédité instantanément sur votre carte.',
        badge: 'E.Leclerc'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Demander le remboursement Shopmium',
        tip: 'Photo du ticket + scan du flacon. Remboursement de 1,50 € viré en 48h.',
        badge: 'Shopmium'
      }
    ]
  },
  {
    id: 'cumul-oralb-intermarche-03',
    title: 'Oral-B Dentifrice Pro-Expert Protection Professionnelle (75ml)',
    brand: 'Oral-B',
    category: 'Hygiène & Beauté',
    imageUrl: 'https://images.unsplash.com/photo-1559591937-e62fb330bc1f?auto=format&fit=crop&w=600&q=80',
    ean: '4015600876543',
    store: 'Intermarché',
    basePrice: 2.95,
    storeDiscount: {
      source: 'Intermarché Prospectus',
      label: '50% crédités sur la Carte Intermarché',
      type: 'cagnotte',
      amount: 1.48
    },
    coupons: [
      {
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus',
        type: 'printable',
        label: 'Bon Oral-B Envie de Plus',
        amount: 1.50,
        url: 'https://www.enviedeplus.com'
      }
    ],
    cashbacks: [
      {
        source: 'coupon_network',
        sourceName: 'Coupon Network',
        label: 'Remboursement Oral-B soin complet',
        amount: 1.00,
        url: 'https://www.couponnetwork.fr'
      }
    ],
    totalDiscount: 3.98,
    netPrice: -1.03,
    discountPercent: 135,
    isProfitable: true,
    isFree: true,
    profitAmount: 1.03,
    difficulty: 'Facile',
    popularityScore: 97,
    expirationDate: '2026-11-25',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer le bon 1,50 € sur Envie de Plus',
        tip: 'Rubrique hygiène buccodentaire.',
        badge: 'Envie de Plus'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Caisse Intermarché avec carte avantage',
        tip: 'Le bon de 1.50€ est déduit du prix à payer, et 1.48€ arrive dans votre cagnotte.',
        badge: 'Intermarché'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Scan Coupon Network',
        tip: 'Scannez le code-barre du tube pour 1.00€ remboursé.',
        badge: 'Coupon Network'
      }
    ]
  },
  {
    id: 'cumul-granola-carrefour-04',
    title: 'LU Granola Chocolat au Lait (Lot de 2 x 200g)',
    brand: 'LU',
    category: 'Alimentaire',
    imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80',
    ean: '7622210123456',
    store: 'Carrefour',
    basePrice: 2.79,
    storeDiscount: {
      source: 'Carrefour Semaine Économique',
      label: 'Remise fidélité immédiate 34%',
      type: 'immediate',
      amount: 0.95
    },
    coupons: [
      {
        source: 'ma_vie_en_couleurs',
        sourceName: 'Ma Vie En Couleurs',
        type: 'printable',
        label: 'Bon de réduction imprimable LU Granola',
        amount: 1.00,
        url: 'https://www.mavieencouleurs.fr'
      }
    ],
    cashbacks: [
      {
        source: 'shopmium',
        sourceName: 'Shopmium',
        label: 'Cashback Granola Biscuit Gourmand',
        amount: 1.00,
        url: 'https://www.shopmium.com/fr'
      }
    ],
    totalDiscount: 2.95,
    netPrice: -0.16,
    discountPercent: 106,
    isProfitable: true,
    isFree: true,
    profitAmount: 0.16,
    difficulty: 'Facile',
    popularityScore: 92,
    expirationDate: '2026-11-28',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer le coupon Ma Vie En Couleurs (1€)',
        tip: 'Disponible dans la section Biscuits & Gâteaux.',
        badge: 'MVEC'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Passage en caisse Carrefour',
        tip: 'La remise immédiate de 0.95€ s’applique, vous donnez le bon de 1€. Vous ne payez que 0.84€.',
        badge: 'Carrefour'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Demande remboursement Shopmium 1.00€',
        tip: 'Shopmium vous rembourse 1.00€ sous 24h, vous gagnez 0.16€ net.',
        badge: 'Shopmium'
      }
    ]
  },
  {
    id: 'cumul-pampers-carrefour-05',
    title: 'Pampers Harmonie Couches Bébé Taille 4 (46 couches)',
    brand: 'Pampers',
    category: 'Bébé & Enfant',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
    ean: '8001841789012',
    store: 'Carrefour',
    basePrice: 22.90,
    storeDiscount: {
      source: 'Carrefour Prospectus Bébé',
      label: '70% cagnottés sur la Carte Carrefour',
      type: 'cagnotte',
      amount: 16.03
    },
    coupons: [
      {
        source: 'envie_de_plus',
        sourceName: 'Envie de Plus',
        type: 'printable',
        label: 'Bon de réduction imprimable Pampers Harmonie',
        amount: 4.00,
        url: 'https://www.enviedeplus.com'
      }
    ],
    cashbacks: [
      {
        source: 'shopmium',
        sourceName: 'Shopmium',
        label: 'Offre Pampers Découverte',
        amount: 3.00,
        url: 'https://www.shopmium.com/fr'
      }
    ],
    totalDiscount: 23.03,
    netPrice: -0.13,
    discountPercent: 101,
    isProfitable: true,
    isFree: true,
    profitAmount: 0.13,
    difficulty: 'Moyen',
    popularityScore: 98,
    expirationDate: '2026-11-24',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer le coupon 4€ sur Envie de Plus',
        tip: 'Le plus gros bon disponible de la plateforme !',
        badge: 'Envie de Plus'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Caisse Carrefour avec présentation de la carte',
        tip: 'Vous réglez 18.90€ et vous recevez 16.03€ crédités sur la carte de fidélité.',
        badge: 'Carrefour'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Scan Shopmium pour 3€',
        tip: 'Gain total supérieur au prix du paquet !',
        badge: 'Shopmium'
      }
    ]
  },
  {
    id: 'cumul-carte-noire-auchan-06',
    title: 'Carte Noire Café Moulu Pur Arabica Expresso (Lot 2 x 250g)',
    brand: 'Carte Noire',
    category: 'Boissons',
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80',
    ean: '3662123456789',
    store: 'Auchan',
    basePrice: 6.80,
    storeDiscount: {
      source: 'Auchan Waaoh',
      label: '50% cagnottés sur le compte Waaoh',
      type: 'cagnotte',
      amount: 3.40
    },
    coupons: [
      {
        source: 'ma_vie_en_couleurs',
        sourceName: 'Ma Vie En Couleurs',
        type: 'printable',
        label: 'Bon imprimable Carte Noire',
        amount: 2.00,
        url: 'https://www.mavieencouleurs.fr'
      }
    ],
    cashbacks: [
      {
        source: 'shopmium',
        sourceName: 'Shopmium',
        label: 'Remboursement Shopmium Arabica',
        amount: 1.50,
        url: 'https://www.shopmium.com/fr'
      }
    ],
    totalDiscount: 6.90,
    netPrice: -0.10,
    discountPercent: 101,
    isProfitable: true,
    isFree: true,
    profitAmount: 0.10,
    difficulty: 'Facile',
    popularityScore: 91,
    expirationDate: '2026-11-21',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer bon de 2€ MVEC',
        tip: 'Valable sur le lot de 2 paquets.',
        badge: 'MVEC'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Scanner la carte Waaoh Auchan',
        tip: '3.40€ cagnottés pour vos prochaines courses.',
        badge: 'Auchan'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Scan ticket sur Shopmium',
        tip: '1.50€ reversés directement sur votre compte bancaire.',
        badge: 'Shopmium'
      }
    ]
  },
  {
    id: 'cumul-dove-leclerc-07',
    title: 'Dove Gel Douche Nutrition Intense Peau Sèche (400ml)',
    brand: 'Dove',
    category: 'Hygiène & Beauté',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
    ean: '8710447234567',
    store: 'E.Leclerc',
    basePrice: 3.49,
    storeDiscount: {
      source: 'E.Leclerc Ticket E.Leclerc',
      label: '34% Ticket E.Leclerc',
      type: 'cagnotte',
      amount: 1.19
    },
    coupons: [
      {
        source: 'ma_vie_en_couleurs',
        sourceName: 'Ma Vie En Couleurs',
        type: 'printable',
        label: 'Bon de réduction Dove',
        amount: 1.20,
        url: 'https://www.mavieencouleurs.fr'
      }
    ],
    cashbacks: [
      {
        source: 'quoty',
        sourceName: 'Quoty',
        label: 'Offre Quoty Hygiène Corporelle',
        amount: 1.00,
        url: 'https://www.quoty.net'
      }
    ],
    totalDiscount: 3.39,
    netPrice: 0.10,
    discountPercent: 97,
    isProfitable: false,
    isFree: true,
    profitAmount: 0,
    difficulty: 'Facile',
    popularityScore: 89,
    expirationDate: '2026-11-26',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer le coupon 1.20€ sur MVEC',
        tip: 'Bon valide sur les flacons 400ml et plus.',
        badge: 'MVEC'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Passage en caisse chez E.Leclerc',
        tip: 'Donnez le bon et bipez la carte pour toucher le ticket E.Leclerc.',
        badge: 'E.Leclerc'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Photo de ticket sur Quoty',
        tip: 'Le flacon de 400ml vous revient à seulement 0.10€ !',
        badge: 'Quoty'
      }
    ]
  },
  {
    id: 'cumul-activia-carrefour-08',
    title: 'Danone Activia Yaourt Nature au Bifidus (Pack x 8 pots)',
    brand: 'Danone',
    category: 'Alimentaire',
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80',
    ean: '3033490123456',
    store: 'Carrefour',
    basePrice: 3.20,
    storeDiscount: {
      source: 'Carrefour Carte',
      label: '50% cagnottés Carte Carrefour',
      type: 'cagnotte',
      amount: 1.60
    },
    coupons: [],
    cashbacks: [
      {
        source: 'fidmarques',
        sourceName: 'Fidmarques',
        label: 'Palier Fidmarques Club Danone',
        amount: 1.00,
        url: 'https://fidmarques.com'
      },
      {
        source: 'dix_pourcent',
        sourceName: '10% (Dix Pour Cent)',
        label: '10% remboursés sur marques partenaires',
        amount: 0.32,
        url: 'https://dixpourcent.app'
      }
    ],
    totalDiscount: 2.92,
    netPrice: 0.28,
    discountPercent: 91,
    isProfitable: false,
    isFree: false,
    profitAmount: 0,
    difficulty: 'Facile',
    popularityScore: 88,
    expirationDate: '2026-11-27',
    steps: [
      {
        step: 1,
        phase: 'en_magasin',
        action: 'Prendre le pack Activia x8 chez Carrefour',
        tip: 'Scannez la carte Carrefour en caisse (1.60€ cagnotté).',
        badge: 'Carrefour'
      },
      {
        step: 2,
        phase: 'apres_magasin',
        action: 'Scanner le ticket sur Fidmarques',
        tip: '1.00€ débloqué sur le club Danone.',
        badge: 'Fidmarques'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Scanner le ticket sur 10%',
        tip: '0.32€ supplémentaires crédités.',
        badge: '10%'
      }
    ]
  },
  {
    id: 'cumul-puget-leclerc-09',
    title: 'Puget Huile d’Olive Vierge Extra Bio Équilibrée (75cl)',
    brand: 'Puget',
    category: 'Alimentaire',
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    ean: '3124480123456',
    store: 'E.Leclerc',
    basePrice: 8.90,
    storeDiscount: {
      source: 'E.Leclerc Promo Bio',
      label: '34% en Ticket E.Leclerc',
      type: 'cagnotte',
      amount: 3.03
    },
    coupons: [],
    cashbacks: [
      {
        source: 'fidmarques',
        sourceName: 'Fidmarques',
        label: 'Offre Fidmarques Puget',
        amount: 2.50,
        url: 'https://fidmarques.com'
      },
      {
        source: 'coupon_network',
        sourceName: 'Coupon Network',
        label: 'Remboursement Huile Puget Bio',
        amount: 1.50,
        url: 'https://www.couponnetwork.fr'
      },
      {
        source: 'dix_pourcent',
        sourceName: '10% (Dix Pour Cent)',
        label: 'Cashback 10% Courses',
        amount: 0.89,
        url: 'https://dixpourcent.app'
      }
    ],
    totalDiscount: 7.92,
    netPrice: 0.98,
    discountPercent: 89,
    isProfitable: false,
    isFree: false,
    profitAmount: 0,
    difficulty: 'Moyen',
    popularityScore: 90,
    expirationDate: '2026-11-23',
    steps: [
      {
        step: 1,
        phase: 'en_magasin',
        action: 'Achat de la bouteille Puget Bio chez Leclerc',
        tip: 'Bipez votre carte Leclerc en caisse.',
        badge: 'E.Leclerc'
      },
      {
        step: 2,
        phase: 'apres_magasin',
        action: 'Scan Coupon Network',
        tip: 'Remboursement de 1.50€.',
        badge: 'Coupon Network'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Scan Fidmarques & 10%',
        tip: 'Fidmarques vous crédite 2.50€ et 10% vous crédite 0.89€. Une bouteille d’huile bio pour moins de 1€ !',
        badge: 'Multi-Apps'
      }
    ]
  },
  {
    id: 'cumul-purina-intermarche-10',
    title: 'Purina ONE Croquettes Chat Stérilisé Saumon (1.5kg)',
    brand: 'Purina',
    category: 'Animaux',
    imageUrl: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=600&q=80',
    ean: '7613035123456',
    store: 'Intermarché',
    basePrice: 7.95,
    storeDiscount: {
      source: 'Intermarché Avantage Carte',
      label: '50% cagnottés sur carte Intermarché',
      type: 'cagnotte',
      amount: 3.98
    },
    coupons: [
      {
        source: 'coupon_network',
        sourceName: 'Coupon Network',
        type: 'printable',
        label: 'Bon de réduction imprimable Purina',
        amount: 2.00,
        url: 'https://www.couponnetwork.fr'
      }
    ],
    cashbacks: [
      {
        source: 'shopmium',
        sourceName: 'Shopmium',
        label: 'Remboursement Shopmium Animalerie',
        amount: 2.00,
        url: 'https://www.shopmium.com/fr'
      }
    ],
    totalDiscount: 7.98,
    netPrice: -0.03,
    discountPercent: 100.4,
    isProfitable: true,
    isFree: true,
    profitAmount: 0.03,
    difficulty: 'Facile',
    popularityScore: 93,
    expirationDate: '2026-11-26',
    steps: [
      {
        step: 1,
        phase: 'avant_magasin',
        action: 'Imprimer bon Purina de 2€ sur Coupon Network',
        tip: 'Catégorie Animalerie / Animaux.',
        badge: 'Coupon Network'
      },
      {
        step: 2,
        phase: 'en_magasin',
        action: 'Passage en caisse Intermarché',
        tip: 'Donnez le bon de 2€ et bipez la carte (3.98€ cagnottés).',
        badge: 'Intermarché'
      },
      {
        step: 3,
        phase: 'apres_magasin',
        action: 'Scan Shopmium pour 2€',
        tip: 'Le sac de 1.5kg de croquettes de marque vous revient gratuit avec 3 centimes de bénéfice !',
        badge: 'Shopmium'
      }
    ]
  }
];
