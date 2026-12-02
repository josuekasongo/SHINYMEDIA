const FALLBACK_IMAGES = {
  economie: 'https://placehold.co/800x500/1e3a5f/ffffff?text=Economie',
  politique: 'https://placehold.co/800x500/1a1a2e/ffffff?text=Politique',
  culture:   'https://placehold.co/800x500/4a0e8f/ffffff?text=Culture',
  sport:     'https://placehold.co/800x500/1a472a/ffffff?text=Sport',
  societe:   'https://placehold.co/800x500/2c3e50/ffffff?text=Societe',
  autres:    'https://placehold.co/800x500/7f1d1d/ffffff?text=Autres',
};

export const mockArticles = [
  {
    id: '1',
    title: "L'économie numérique en pleine expansion en Afrique centrale",
    summary: "De nouvelles startups émergent et transforment le paysage technologique de la région. Un focus sur les initiatives récentes au RDC.",
    content: "L'économie numérique en Afrique centrale connaît une croissance sans précédent. Les investissements dans le secteur technologique ont doublé au cours de la dernière année, portés par une jeunesse dynamique et l'accès grandissant à internet.\n\nPlusieurs incubateurs ont vu le jour à Kinshasa, offrant des opportunités de financement et de mentorat aux jeunes entrepreneurs. Les secteurs de la FinTech, de l'AgriTech et de la HealthTech sont particulièrement prometteurs.\n\nCependant, des défis demeurent, notamment en matière d'infrastructures et de réglementation. Le gouvernement a récemment annoncé un plan numérique national visant à accélérer la transformation digitale du pays d'ici 2030.",
    category: "Economie",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.economie,
    author: "Jean Dupont",
    date: "2024-05-12T10:00:00Z",
    isFeatured: true
  },
  {
    id: '2',
    title: "Les enjeux politiques de la prochaine décennie",
    summary: "Analyse des tendances politiques actuelles et de leur impact sur le développement social.",
    content: "Les enjeux politiques de la prochaine décennie sont cruciaux pour la stabilité de la région. Avec les élections à venir dans plusieurs pays limitrophes, la dynamique géopolitique pourrait connaître des bouleversements majeurs.\n\nLes experts soulignent l'importance de renforcer les institutions démocratiques et de promouvoir la transparence gouvernementale pour assurer un développement durable et équitable.",
    category: "Politique",
    imageUrl: "https://images.unsplash.com/photo-1541872526868-b7fdb2ebc413?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.politique,
    author: "Marie Claire",
    date: "2024-05-11T14:30:00Z",
    isFeatured: false
  },
  {
    id: '3',
    title: "Festival de la culture urbaine : Une édition mémorable",
    summary: "Retour sur les moments forts du festival qui a rassemblé des milliers de passionnés d'art et de musique.",
    content: "Le festival de la culture urbaine s'est clôturé hier sur une note très positive. Pendant trois jours, la capitale a vibré au rythme des concerts, des expositions d'art de rue et des compétitions de danse.\n\nL'événement a non seulement mis en lumière les talents locaux, mais a également attiré des artistes internationaux, faisant de cette édition la plus grande à ce jour.",
    category: "Culture",
    imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.culture,
    author: "Paul Alain",
    date: "2024-05-10T09:15:00Z",
    isFeatured: false
  },
  {
    id: '4',
    title: "Nouveau record dans l'athlétisme national",
    summary: "Une performance historique lors des championnats nationaux de cette année.",
    content: "C'est un nouveau record qui vient d'être battu lors des championnats nationaux d'athlétisme. Le jeune prodige a pulvérisé le précédent temps de référence sur le 100m, s'imposant comme le favori pour les prochaines compétitions internationales.\n\nCette victoire est le fruit de plusieurs années d'entraînement intensif et d'une détermination sans faille.",
    category: "Sport",
    imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.sport,
    author: "Sophie Martin",
    date: "2024-05-09T16:45:00Z",
    isFeatured: false
  },
  {
    id: '5',
    title: "Innovation écologique : Les nouveaux défis",
    summary: "Comment les entreprises s'adaptent aux nouvelles normes environnementales.",
    content: "L'innovation écologique est au coeur des débats actuels. De nombreuses entreprises repensent leurs modèles de production pour réduire leur empreinte carbone et répondre aux exigences croissantes des consommateurs en matière de durabilité.\n\nDes initiatives telles que l'économie circulaire et l'utilisation des énergies renouvelables se multiplient, ouvrant la voie à une transition écologique nécessaire.",
    category: "Société",
    imageUrl: "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.societe,
    author: "Lucas Tremblay",
    date: "2024-05-08T11:20:00Z",
    isFeatured: false
  },
  {
    id: '6',
    title: "Intelligence artificielle et médias locaux : quelles opportunités ?",
    summary: "Comment les rédactions indépendantes adoptent de nouveaux outils numériques pour enrichir l'information de proximité.",
    content: "La transformation numérique ouvre de nouvelles perspectives pour les médias africains. De la production audio automatisée à l'archivage intelligent, les rédactions explorent des outils capables d'amplifier la voix des communautés locales.\n\nChez SHINY MÉDIA, l'innovation reste au service de la rigueur journalistique et de la vérification des faits.",
    category: "Autres",
    imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.autres,
    author: "Rédaction SHINY",
    date: "2024-05-13T08:30:00Z",
    isFeatured: false
  },
  {
    id: '7',
    title: "Lancement de la nouvelle saison de podcasts SHINY Studio",
    summary: "Des échanges sans filtre avec des entrepreneurs, artistes et acteurs du changement à travers la RDC.",
    content: "Notre studio ouvre ses micros pour une série hebdomadaire dédiée aux parcours inspirants. Chaque épisode met en lumière des initiatives concrètes dans l'éducation, la tech, l'art et l'entrepreneuriat.\n\nRetrouvez nos formats audio et découvrez nos solutions de production depuis la page Services.",
    category: "Autres",
    imageUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&h=500&fit=crop&auto=format",
    fallbackImage: FALLBACK_IMAGES.autres,
    author: "Rédaction SHINY",
    date: "2024-05-14T12:00:00Z",
    isFeatured: false
  }
];

export const getArticleById = (id) => mockArticles.find(a => a.id === id);
export const getArticlesByCategory = (category) => mockArticles.filter(a => a.category.toLowerCase() === category.toLowerCase());
export const getFeaturedArticle = () => mockArticles.find(a => a.isFeatured) || mockArticles[0];
export const getLatestArticles = (limit = 4) => [...mockArticles].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
