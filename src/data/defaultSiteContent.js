export const DEFAULT_CATEGORIES = [
  { id: '1', name: 'À la Une', slug: 'une', path: '/', sortOrder: 1, isActive: true },
  { id: '2', name: 'Politique', slug: 'politique', path: '/category/politique', sortOrder: 2, isActive: true },
  { id: '3', name: 'Économie', slug: 'economie', path: '/category/economie', sortOrder: 3, isActive: true },
  { id: '4', name: 'Société', slug: 'societe', path: '/category/societe', sortOrder: 4, isActive: true },
  { id: '5', name: 'Culture', slug: 'culture', path: '/category/culture', sortOrder: 5, isActive: true },
  { id: '6', name: 'Sport', slug: 'sport', path: '/category/sport', sortOrder: 6, isActive: true },
  { id: '7', name: 'Autres', slug: 'autres', path: '/autres', sortOrder: 7, isActive: true },
];

export const DEFAULT_SITE_CONTENT = {
  general: {
    topLinkAbout: 'À propos',
    topLinkContact: 'Contact',
    topLinkAdmin: 'Espace Rédaction',
    footerCategoriesTitle: 'Rubriques',
    footerJournalTitle: 'Le Journal',
    footerDesc:
      "SHINY MÉDIA est votre source d'information indépendante de référence. Nous vous apportons les dernières nouvelles de la RDC et du monde avec rigueur et objectivité.",
    copyright: 'SHINY MÉDIA. Tous droits réservés.',
    facebookUrl: 'https://facebook.com',
    instagramUrl: 'https://instagram.com',
    twitterUrl: 'https://twitter.com',
    youtubeUrl: 'https://youtube.com',
  },
  home: {
    tickerLabel: 'En Direct',
    breakingNews: '',
    latestTitle: 'Les derniers articles',
    mustReadTitle: 'À ne pas manquer',
  },
  apropos: {
    heroBadge: 'Notre histoire',
    heroTitle1: 'À propos de',
    heroTitle2: 'nous',
    heroDesc:
      "Découvrez l'équipe, la vision et la passion qui animent SHINY MÉDIA pour créer des contenus à fort impact.",
    whoTitle1: "L'Agence des",
    whoTitle2: 'Talents',
    whoP1:
      "est une agence de communication et de production multimédia dédiée à l'information, à la création de contenus et à la valorisation des talents.",
    whoP2:
      "Nous mettons notre expertise au service des entreprises, des organisations, des institutions, des artistes et des particuliers afin de produire des contenus innovants, créatifs et à fort impact.",
    whoP3:
      "Animée par une vision d'excellence, notre équipe utilise les technologies modernes pour raconter des histoires, promouvoir les initiatives locales et accompagner ses partenaires dans leur stratégie de communication.",
    whoLinkText: 'Rencontrer notre équipe',
    visionTitle: 'Notre vision',
    visionDesc:
      "Devenir une référence incontournable en Afrique dans les médias, la communication digitale et la production audiovisuelle, en inspirant le changement à travers des contenus de qualité supérieure.",
    missionTitle: 'Notre mission',
    missionDesc:
      'Informer avec rigueur professionnelle, inspirer par une créativité sans limite et produire des contenus qui génèrent un impact positif et durable sur la société.',
    valuesBadge: "L'ADN Shiny",
    valuesTitle1: 'Nos',
    valuesTitle2: 'valeurs',
    valuesDesc:
      "Ces principes fondamentaux guident chacune de nos actions, façonnent notre culture et garantissent l'excellence de nos services.",
    val1Name: 'Excellence',
    val1Desc: "Nous visons l'excellence dans chaque production et chaque service que nous offrons.",
    val2Name: 'Innovation',
    val2Desc: 'Nous adoptons les technologies modernes pour des solutions créatives et avant-gardistes.',
    val3Name: 'Intégrité',
    val3Desc: 'Nous agissons avec honnêteté et transparence envers nos clients et partenaires.',
    val4Name: 'Impact social',
    val4Desc: 'Nous croyons au rôle des médias dans le développement et la transformation de la société.',
    quote:
      '« Chez SHINY MÉDIA, nous croyons que chaque image, chaque son et chaque histoire ont le pouvoir de transformer des vies et de bâtir un avenir meilleur. »',
    founders: 'SHINY COMPANY',
    partners: 'ASDPE-Asbl',
  },
  services: {
    heroBadge: 'Nos expertises',
    heroTitle1: 'Des solutions pour',
    heroTitle2: 'inspirer',
    heroDesc:
      'De la production audiovisuelle à la communication digitale, nous concevons des stratégies sur mesure pour valoriser votre image et atteindre vos objectifs.',
    methTitle1: 'Notre',
    methTitle2: 'Méthodologie',
    methDesc:
      'Une approche structurée et collaborative pour garantir le succès de votre projet de A à Z.',
    meth1Title: '1. Écoute & Analyse',
    meth1Desc:
      'Nous prenons le temps de comprendre vos besoins, votre audience et vos objectifs pour définir la meilleure stratégie.',
    meth2Title: '2. Création & Production',
    meth2Desc:
      "Notre équipe d'experts donne vie à vos idées grâce à des équipements professionnels et une créativité sans limite.",
    meth3Title: '3. Déploiement & Impact',
    meth3Desc:
      'Nous diffusons vos contenus sur les canaux adaptés et mesurons les résultats pour maximiser votre retour sur investissement.',
    catTitle1: 'Catalogue des',
    catTitle2: 'Services',
    catDesc: 'Découvrez en détail ce que SHINY MÉDIA peut accomplir pour vous.',
    ctaTitle1: 'Prêt à lancer votre',
    ctaTitle2: 'projet',
    ctaDesc:
      "Contactez-nous dès aujourd'hui. Notre équipe est à votre écoute pour transformer vos idées en réalisations concrètes et impactantes.",
    ctaBtn: 'Obtenir un devis gratuit',
  },
  contact: {
    heroBadge: 'Contactez-nous',
    heroTitle1: 'Démarrons un',
    heroTitle2: 'projet',
    heroDesc:
      "Une idée, un projet ou besoin de plus d'informations ? Notre équipe est prête à vous accompagner. Discutons-en dès aujourd'hui.",
    infoTitle: 'Nos coordonnées',
    phoneHours: 'Lundi - Vendredi de 8h à 18h',
    phone1: '+243 808 872 935',
    phone2: '+243 975 598 860',
    emailDesc: 'Nous vous répondrons dans les 24h',
    email: 'shinymedia@gmail.com',
    addressLabel: 'Siège social',
    address: 'République Démocratique du Congo',
    formTitle: 'Envoyez-nous un message',
    formDesc: 'Remplissez le formulaire ci-dessous et nous vous contacterons rapidement.',
  },
  autres: {
    heroBadge: 'Rubrique Complémentaire',
    heroTitle: 'Autres & Découvertes',
    heroDesc:
      "Retrouvez ici nos dossiers thématiques hors rubriques classiques, nos formats audio et vidéo, ainsi que l'ensemble des services et ressources de SHINY MÉDIA.",
    articlesSub: 'Actualités & Dossiers',
    articlesTitle: 'Publications « Autres »',
    formatsSub: "Au-delà de l'écrit",
    formatsTitle: 'Formats & Dossiers Spéciaux',
    format1Title: 'Podcasts & Émissions Audio',
    format1Tag: 'Audio',
    format1Desc:
      'Entretiens exclusifs, débats de société et chroniques culturelles enregistrés dans notre studio.',
    format2Title: 'Reportages & Vidéos',
    format2Tag: 'Vidéo',
    format2Desc:
      "Documentaires de terrain, portraits de talents locaux et couvertures d'événements en images.",
    format3Title: 'Tech, Science & Innovation',
    format3Tag: 'Dossier',
    format3Desc:
      'Décryptages sur la transformation numérique, les startups africaines et les nouvelles technologies.',
    format4Title: 'Tribunes & Communiqués',
    format4Tag: 'Éditorial',
    format4Desc:
      "Espace d'expression pour les experts, partenaires institutionnels et acteurs associatifs.",
    universeSub: 'Navigation Rapide',
    universeTitle: "Tout l'univers SHINY MÉDIA",
    ctaTitle: 'Vous avez une information, un événement ou un projet média ?',
    ctaDesc:
      'Notre rédaction et notre pôle production accompagnent les initiatives locales, les entreprises et les créateurs.',
  },
};

export const DEFAULT_SERVICES = [
  {
    id: '1',
    name: 'Production audiovisuelle',
    desc: 'Vidéos, documentaires, reportages, clips musicaux et publicitaires de haute qualité.',
    longDesc:
      "Notre équipe de production audiovisuelle transforme vos idées en œuvres visuelles percutantes. De la conception du scénario au rendu final, nous accompagnons chaque étape avec professionnalisme et créativité.",
    iconName: 'Video',
    image: 'https://images.unsplash.com/photo-1601506521937-0121a7fc2a6b?q=80&w=800&auto=format&fit=crop',
    details: ['Tournage & réalisation', 'Montage professionnel', 'Motion design', 'Effets spéciaux'],
    sortOrder: 1,
    isActive: true,
  },
  {
    id: '2',
    name: 'Photographie professionnelle',
    desc: 'Couvertures photo pour tous vos événements, portraits et campagnes visuelles.',
    longDesc:
      "Chaque image raconte une histoire. Nos photographes professionnels capturent l'essence de vos événements, valorisent votre image de marque et subliment vos produits.",
    iconName: 'Camera',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop',
    details: ['Portraits & branding', 'Événementiel', 'Produits & publicité', 'Retouche photo'],
    sortOrder: 2,
    isActive: true,
  },
  {
    id: '3',
    name: 'Couverture médiatique',
    desc: 'Présence complète lors de vos événements pour une couverture médiatique professionnelle.',
    longDesc:
      'SHINY MÉDIA déploie une équipe complète — journalistes, cameramen, photographes et techniciens — pour documenter, diffuser et valoriser chacun de vos moments forts.',
    iconName: 'Presentation',
    image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=800&auto=format&fit=crop',
    details: ['Live reporting', 'Conférences & congrès', 'Cérémonies & galas', 'Événements culturels'],
    sortOrder: 3,
    isActive: true,
  },
  {
    id: '4',
    name: 'Communication digitale',
    desc: 'Gestion de vos réseaux sociaux et stratégie de communication en ligne.',
    longDesc:
      'Nous gérons vos réseaux sociaux, créons du contenu engageant, animons votre communauté et développons des stratégies qui augmentent votre visibilité.',
    iconName: 'Share2',
    image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=800&auto=format&fit=crop',
    details: ['Gestion des réseaux sociaux', 'Création de contenu', 'Community management', 'Stratégie digitale'],
    sortOrder: 4,
    isActive: true,
  },
  {
    id: '5',
    name: 'Identité visuelle',
    desc: 'Design de logos, chartes graphiques et supports de communication visuels.',
    longDesc:
      'Nos designers créent des logos mémorables, des chartes graphiques cohérentes et des supports de communication qui reflètent parfaitement vos valeurs.',
    iconName: 'PenTool',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=800&auto=format&fit=crop',
    details: ['Logo & charte graphique', 'Affiches & flyers', 'Infographies', 'Supports print & web'],
    sortOrder: 5,
    isActive: true,
  },
  {
    id: '6',
    name: 'Marketing digital',
    desc: 'Campagnes publicitaires ciblées pour maximiser votre visibilité et votre impact.',
    longDesc:
      "Publicités Meta, Google Ads, SEO, email marketing — nous maîtrisons tous les leviers d'acquisition pour maximiser votre ROI avec des résultats mesurables.",
    iconName: 'Target',
    image: 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?q=80&w=800&auto=format&fit=crop',
    details: ['Campagnes sponsorisées', 'SEO & SEA', 'Email marketing', 'Analyse & reporting'],
    sortOrder: 6,
    isActive: true,
  },
  {
    id: '7',
    name: 'Podcasts & audio',
    desc: "Production et diffusion de podcasts et d'émissions audio professionnelles.",
    longDesc:
      "Notre studio d'enregistrement professionnel et notre équipe de production audio vous accompagnent de la conception au lancement sur Spotify, Apple Podcasts et Deezer.",
    iconName: 'Mic',
    image: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop',
    details: ['Enregistrement studio', 'Montage audio', 'Diffusion multi-plateformes', 'Émissions thématiques'],
    sortOrder: 7,
    isActive: true,
  },
  {
    id: '8',
    name: 'Formation & médias',
    desc: 'Formations pratiques pour les jeunes talents dans les métiers des médias.',
    longDesc:
      'Nos formations pratiques en journalisme, photographie, vidéo et communication digitale permettent aux jeunes professionnels de développer des compétences concrètes.',
    iconName: 'BookOpen',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop',
    details: ['Journalisme & rédaction', 'Photographie & vidéo', 'Communication digitale', 'Création de contenu'],
    sortOrder: 8,
    isActive: true,
  },
];
