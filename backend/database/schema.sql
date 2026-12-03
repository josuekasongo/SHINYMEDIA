CREATE DATABASE IF NOT EXISTS `shiny_media`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `shiny_media`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('super_admin', 'admin', 'redacteur') NOT NULL DEFAULT 'redacteur',
  `token_version` INT UNSIGNED NOT NULL DEFAULT 1,
  `must_change_password` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `articles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `summary` TEXT NULL,
  `content` LONGTEXT NOT NULL,
  `category` VARCHAR(80) NOT NULL DEFAULT 'Politique',
  `image_url` TEXT NULL,
  `fallback_image` TEXT NULL,
  `author` VARCHAR(120) NOT NULL DEFAULT 'Rédaction SHINY',
  `status` ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `views` INT UNSIGNED NOT NULL DEFAULT 0,
  `user_id` INT UNSIGNED NULL,
  `published_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_articles_category` (`category`),
  KEY `idx_articles_status` (`status`),
  KEY `idx_articles_published_at` (`published_at`),
  CONSTRAINT `fk_articles_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_messages_is_read` (`is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `services` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `long_desc` TEXT NULL,
  `icon_name` VARCHAR(60) NOT NULL DEFAULT 'Video',
  `image_url` TEXT NULL,
  `details_json` JSON NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_services_active_order` (`is_active`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `site_settings` (
  `section_key` VARCHAR(60) NOT NULL,
  `content_json` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`section_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `comments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `article_id` INT UNSIGNED NOT NULL,
  `author_name` VARCHAR(120) NOT NULL,
  `content` TEXT NOT NULL,
  `status` ENUM('approved', 'hidden') NOT NULL DEFAULT 'approved',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comments_article` (`article_id`, `status`),
  CONSTRAINT `fk_comments_article`
    FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL,
  `custom_path` VARCHAR(160) NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `categories` (`id`, `name`, `slug`, `custom_path`, `sort_order`, `is_active`) VALUES
(1, 'À la Une', 'une', '/', 1, 1),
(2, 'Politique', 'politique', NULL, 2, 1),
(3, 'Économie', 'economie', NULL, 3, 1),
(4, 'Société', 'societe', NULL, 4, 1),
(5, 'Culture', 'culture', NULL, 5, 1),
(6, 'Sport', 'sport', NULL, 6, 1),
(7, 'Autres', 'autres', '/autres', 7, 1);

CREATE TABLE IF NOT EXISTS `rate_limits` (
  `rate_key` CHAR(64) NOT NULL,
  `attempts` INT UNSIGNED NOT NULL DEFAULT 1,
  `reset_at` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`rate_key`),
  KEY `idx_rate_reset` (`reset_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `actor_email` VARCHAR(180) NOT NULL,
  `action` VARCHAR(80) NOT NULL,
  `entity` VARCHAR(80) NOT NULL,
  `entity_id` VARCHAR(64) NULL,
  `details` VARCHAR(500) NULL,
  `ip_address` VARCHAR(45) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_created` (`created_at`),
  KEY `idx_audit_user` (`user_id`),
  CONSTRAINT `fk_audit_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pw_reset_user` (`user_id`, `used_at`, `expires_at`),
  CONSTRAINT `fk_pw_reset_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Compte Admin Principal par défaut (email: redaction@shinymedia.com / mot de passe initial: Shiny@2026)
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `must_change_password`) VALUES
(1, 'Rédaction SHINY', 'redaction@shinymedia.com', '$2y$10$5xlMX/m0th/ogWehVbhNAOHHm7LhpxlcPdUQGc3VQDdTOejYtUSbC', 'super_admin', 1);

DROP TRIGGER IF EXISTS `trg_prevent_delete_super_admin`;
DELIMITER //
CREATE TRIGGER `trg_prevent_delete_super_admin`
BEFORE DELETE ON `users`
FOR EACH ROW
BEGIN
  IF OLD.role = 'super_admin' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Admin Principal protege: suppression interdite.';
  END IF;
END//
DELIMITER ;

-- Articles initiaux
INSERT IGNORE INTO `articles` (`id`, `title`, `summary`, `content`, `category`, `image_url`, `fallback_image`, `author`, `status`, `is_featured`, `views`, `user_id`, `published_at`) VALUES
(1, 'L''économie numérique en pleine expansion en Afrique centrale', 'De nouvelles startups émergent et transforment le paysage technologique de la région. Un focus sur les initiatives récentes en RDC.', 'L''économie numérique en Afrique centrale connaît une croissance sans précédent. Les investissements dans le secteur technologique ont doublé au cours de la dernière année, portés par une jeunesse dynamique et l''accès grandissant à internet.\n\nPlusieurs incubateurs ont vu le jour à Kinshasa, offrant des opportunités de financement et de mentorat aux jeunes entrepreneurs. Les secteurs de la FinTech, de l''AgriTech et de la HealthTech sont particulièrement prometteurs.\n\nCependant, des défis demeurent, notamment en matière d''infrastructures et de réglementation. Le gouvernement a récemment annoncé un plan numérique national visant à accélérer la transformation digitale du pays d''ici 2030.', 'Economie', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/1e3a5f/ffffff?text=Economie', 'Jean Dupont', 'published', 1, 128, 1, '2024-05-12 10:00:00'),
(2, 'Les enjeux politiques de la prochaine décennie', 'Analyse des tendances politiques actuelles et de leur impact sur le développement social.', 'Les enjeux politiques de la prochaine décennie sont cruciaux pour la stabilité de la région. Avec les élections à venir dans plusieurs pays limitrophes, la dynamique géopolitique pourrait connaître des bouleversements majeurs.\n\nLes experts soulignent l''importance de renforcer les institutions démocratiques et de promouvoir la transparence gouvernementale pour assurer un développement durable et équitable.', 'Politique', 'https://images.unsplash.com/photo-1541872526868-b7fdb2ebc413?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/1a1a2e/ffffff?text=Politique', 'Marie Claire', 'published', 0, 94, 1, '2024-05-11 14:30:00'),
(3, 'Festival de la culture urbaine : Une édition mémorable', 'Retour sur les moments forts du festival qui a rassemblé des milliers de passionnés d''art et de musique.', 'Le festival de la culture urbaine s''est clôturé hier sur une note très positive. Pendant trois jours, la capitale a vibré au rythme des concerts, des expositions d''art de rue et des compétitions de danse.\n\nL''événement a non seulement mis en lumière les talents locaux, mais a également attiré des artistes internationaux, faisant de cette édition la plus grande à ce jour.', 'Culture', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/4a0e8f/ffffff?text=Culture', 'Paul Alain', 'published', 0, 76, 1, '2024-05-10 09:15:00'),
(4, 'Nouveau record dans l''athlétisme national', 'Une performance historique lors des championnats nationaux de cette année.', 'C''est un nouveau record qui vient d''être battu lors des championnats nationaux d''athlétisme. Le jeune prodige a pulvérisé le précédent temps de référence sur le 100m, s''imposant comme le favori pour les prochaines compétitions internationales.\n\nCette victoire est le fruit de plusieurs années d''entraînement intensif et d''une détermination sans faille.', 'Sport', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/1a472a/ffffff?text=Sport', 'Sophie Martin', 'published', 0, 63, 1, '2024-05-09 16:45:00'),
(5, 'Innovation écologique : Les nouveaux défis', 'Comment les entreprises s''adaptent aux nouvelles normes environnementales.', 'L''innovation écologique est au cœur des débats actuels. De nombreuses entreprises repensent leurs modèles de production pour réduire leur empreinte carbone et répondre aux exigences croissantes des consommateurs en matière de durabilité.\n\nDes initiatives telles que l''économie circulaire et l''utilisation des énergies renouvelables se multiplient, ouvrant la voie à une transition écologique nécessaire.', 'Société', 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/2c3e50/ffffff?text=Societe', 'Lucas Tremblay', 'published', 0, 52, 1, '2024-05-08 11:20:00'),
(6, 'Intelligence artificielle et médias locaux : quelles opportunités ?', 'Comment les rédactions indépendantes adoptent de nouveaux outils numériques pour enrichir l''information de proximité.', 'La transformation numérique ouvre de nouvelles perspectives pour les médias africains. De la production audio automatisée à l''archivage intelligent, les rédactions explorent des outils capables d''amplifier la voix des communautés locales.\n\nChez SHINY MÉDIA, l''innovation reste au service de la rigueur journalistique et de la vérification des faits.', 'Autres', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/7f1d1d/ffffff?text=Autres', 'Rédaction SHINY', 'published', 0, 84, 1, '2024-05-13 08:30:00'),
(7, 'Lancement de la nouvelle saison de podcasts SHINY Studio', 'Des échanges sans filtre avec des entrepreneurs, artistes et acteurs du changement à travers la RDC.', 'Notre studio ouvre ses micros pour une série hebdomadaire dédiée aux parcours inspirants. Chaque épisode met en lumière des initiatives concrètes dans l''éducation, la tech, l''art et l''entrepreneuriat.\n\nRetrouvez nos formats audio et découvrez nos solutions de production depuis la page Services.', 'Autres', 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/7f1d1d/ffffff?text=Autres', 'Rédaction SHINY', 'published', 0, 110, 1, '2024-05-14 12:00:00');

-- Services initiaux
INSERT IGNORE INTO `services` (`id`, `name`, `description`, `long_desc`, `icon_name`, `image_url`, `details_json`, `sort_order`, `is_active`) VALUES
(1, 'Production audiovisuelle', 'Vidéos, documentaires, reportages, clips musicaux et publicitaires de haute qualité.', 'Notre équipe de production audiovisuelle transforme vos idées en œuvres visuelles percutantes. De la conception du scénario au rendu final, nous accompagnons chaque étape avec professionnalisme et créativité.', 'Video', 'https://images.unsplash.com/photo-1601506521937-0121a7fc2a6b?q=80&w=800&auto=format&fit=crop', '["Tournage & réalisation", "Montage professionnel", "Motion design", "Effets spéciaux"]', 1, 1),
(2, 'Photographie professionnelle', 'Couvertures photo pour tous vos événements, portraits et campagnes visuelles.', 'Chaque image raconte une histoire. Nos photographes professionnels capturent l''essence de vos événements, valorisent votre image de marque et subliment vos produits.', 'Camera', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop', '["Portraits & branding", "Événementiel", "Produits & publicité", "Retouche photo"]', 2, 1),
(3, 'Couverture médiatique', 'Présence complète lors de vos événements pour une couverture médiatique professionnelle.', 'SHINY MÉDIA déploie une équipe complète — journalistes, cameramen, photographes et techniciens — pour documenter, diffuser et valoriser chacun de vos moments forts.', 'Presentation', 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=800&auto=format&fit=crop', '["Live reporting", "Conférences & congrès", "Cérémonies & galas", "Événements culturels"]', 3, 1),
(4, 'Communication digitale', 'Gestion de vos réseaux sociaux et stratégie de communication en ligne.', 'Nous gérons vos réseaux sociaux, créons du contenu engageant, animons votre communauté et développons des stratégies qui augmentent votre visibilité.', 'Share2', 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=800&auto=format&fit=crop', '["Gestion des réseaux sociaux", "Création de contenu", "Community management", "Stratégie digitale"]', 4, 1),
(5, 'Identité visuelle', 'Design de logos, chartes graphiques et supports de communication visuels.', 'Nos designers créent des logos mémorables, des chartes graphiques cohérentes et des supports de communication qui reflètent parfaitement vos valeurs.', 'PenTool', 'https://images.unsplash.com/photo-1626785774573-4b799315345d?q=80&w=800&auto=format&fit=crop', '["Logo & charte graphique", "Affiches & flyers", "Infographies", "Supports print & web"]', 5, 1),
(6, 'Marketing digital', 'Campagnes publicitaires ciblées pour maximiser votre visibilité et votre impact.', 'Publicités Meta, Google Ads, SEO, email marketing — nous maîtrisons tous les leviers d''acquisition pour maximiser votre ROI avec des résultats mesurables.', 'Target', 'https://images.unsplash.com/photo-1533750516457-a7f992034fec?q=80&w=800&auto=format&fit=crop', '["Campagnes sponsorisées", "SEO & SEA", "Email marketing", "Analyse & reporting"]', 6, 1),
(7, 'Podcasts & audio', 'Production et diffusion de podcasts et d''émissions audio professionnelles.', 'Notre studio d''enregistrement professionnel et notre équipe de production audio vous accompagnent de la conception au lancement sur Spotify, Apple Podcasts et Deezer.', 'Mic', 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=800&auto=format&fit=crop', '["Enregistrement studio", "Montage audio", "Diffusion multi-plateformes", "Émissions thématiques"]', 7, 1),
(8, 'Formation & médias', 'Formations pratiques pour les jeunes talents dans les métiers des médias.', 'Nos formations pratiques en journalisme, photographie, vidéo et communication digitale permettent aux jeunes professionnels de développer des compétences concrètes.', 'BookOpen', 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=800&auto=format&fit=crop', '["Journalisme & rédaction", "Photographie & vidéo", "Communication digitale", "Création de contenu"]', 8, 1);

-- Contenus dynamiques des pages
INSERT IGNORE INTO `site_settings` (`section_key`, `content_json`) VALUES
('general', '{"topLinkAbout":"À propos","topLinkContact":"Contact","topLinkAdmin":"Espace Rédaction","footerCategoriesTitle":"Rubriques","footerJournalTitle":"Le Journal","footerDesc":"SHINY MÉDIA est votre source d''information indépendante de référence. Nous vous apportons les dernières nouvelles de la RDC et du monde avec rigueur et objectivité.","copyright":"SHINY MÉDIA. Tous droits réservés.","facebookUrl":"https://facebook.com","instagramUrl":"https://instagram.com","twitterUrl":"https://twitter.com","youtubeUrl":"https://youtube.com"}'),
('home', '{"tickerLabel":"En Direct","breakingNews":"","latestTitle":"Les derniers articles","mustReadTitle":"À ne pas manquer"}'),
('apropos', '{"heroBadge":"Notre histoire","heroTitle1":"À propos de","heroTitle2":"nous","heroDesc":"Découvrez l''équipe, la vision et la passion qui animent SHINY MÉDIA pour créer des contenus à fort impact.","whoTitle1":"L''Agence des","whoTitle2":"Talents","whoP1":"est une agence de communication et de production multimédia dédiée à l''information, à la création de contenus et à la valorisation des talents.","whoP2":"Nous mettons notre expertise au service des entreprises, des organisations, des institutions, des artistes et des particuliers afin de produire des contenus innovants, créatifs et à fort impact.","whoP3":"Animée par une vision d''excellence, notre équipe utilise les technologies modernes pour raconter des histoires, promouvoir les initiatives locales et accompagner ses partenaires dans leur stratégie de communication.","whoLinkText":"Rencontrer notre équipe","visionTitle":"Notre vision","visionDesc":"Devenir une référence incontournable en Afrique dans les médias, la communication digitale et la production audiovisuelle, en inspirant le changement à travers des contenus de qualité supérieure.","missionTitle":"Notre mission","missionDesc":"Informer avec rigueur professionnelle, inspirer par une créativité sans limite et produire des contenus qui génèrent un impact positif et durable sur la société.","valuesBadge":"L''ADN Shiny","valuesTitle1":"Nos","valuesTitle2":"valeurs","valuesDesc":"Ces principes fondamentaux guident chacune de nos actions, façonnent notre culture et garantissent l''excellence de nos services.","val1Name":"Excellence","val1Desc":"Nous visons l''excellence dans chaque production et chaque service que nous offrons.","val2Name":"Innovation","val2Desc":"Nous adoptons les technologies modernes pour des solutions créatives et avant-gardistes.","val3Name":"Intégrité","val3Desc":"Nous agissons avec honnêteté et transparence envers nos clients et partenaires.","val4Name":"Impact social","val4Desc":"Nous croyons au rôle des médias dans le développement et la transformation de la société.","quote":"« Chez SHINY MÉDIA, nous croyons que chaque image, chaque son et chaque histoire ont le pouvoir de transformer des vies et de bâtir un avenir meilleur. »","founders":"SHINY COMPANY","partners":"ASDPE-Asbl"}'),
('services', '{"heroBadge":"Nos expertises","heroTitle1":"Des solutions pour","heroTitle2":"inspirer","heroDesc":"De la production audiovisuelle à la communication digitale, nous concevons des stratégies sur mesure pour valoriser votre image et atteindre vos objectifs.","methTitle1":"Notre","methTitle2":"Méthodologie","methDesc":"Une approche structurée et collaborative pour garantir le succès de votre projet de A à Z.","meth1Title":"1. Écoute & Analyse","meth1Desc":"Nous prenons le temps de comprendre vos besoins, votre audience et vos objectifs pour définir la meilleure stratégie.","meth2Title":"2. Création & Production","meth2Desc":"Notre équipe d''experts donne vie à vos idées grâce à des équipements professionnels et une créativité sans limite.","meth3Title":"3. Déploiement & Impact","meth3Desc":"Nous diffusons vos contenus sur les canaux adaptés et mesurons les résultats pour maximiser votre retour sur investissement.","catTitle1":"Catalogue des","catTitle2":"Services","catDesc":"Découvrez en détail ce que SHINY MÉDIA peut accomplir pour vous.","ctaTitle1":"Prêt à lancer votre","ctaTitle2":"projet","ctaDesc":"Contactez-nous dès aujourd''hui. Notre équipe est à votre écoute pour transformer vos idées en réalisations concrètes et impactantes.","ctaBtn":"Obtenir un devis gratuit"}'),
('contact', '{"heroBadge":"Contactez-nous","heroTitle1":"Démarrons un","heroTitle2":"projet","heroDesc":"Une idée, un projet ou besoin de plus d''informations ? Notre équipe est prête à vous accompagner. Discutons-en dès aujourd''hui.","infoTitle":"Nos coordonnées","phoneHours":"Lundi - Vendredi de 8h à 18h","phone1":"+243 808 872 935","phone2":"+243 975 598 860","emailDesc":"Nous vous répondrons dans les 24h","email":"shinymedia@gmail.com","addressLabel":"Siège social","address":"République Démocratique du Congo","formTitle":"Envoyez-nous un message","formDesc":"Remplissez le formulaire ci-dessous et nous vous contacterons rapidement."}'),
('autres', '{"heroBadge":"Rubrique Complémentaire","heroTitle":"Autres & Découvertes","heroDesc":"Retrouvez ici nos dossiers thématiques hors rubriques classiques, nos formats audio et vidéo, ainsi que l''ensemble des services et ressources de SHINY MÉDIA.","articlesSub":"Actualités & Dossiers","articlesTitle":"Publications « Autres »","formatsSub":"Au-delà de l''écrit","formatsTitle":"Formats & Dossiers Spéciaux","format1Title":"Podcasts & Émissions Audio","format1Tag":"Audio","format1Desc":"Entretiens exclusifs, débats de société et chroniques culturelles enregistrés dans notre studio.","format2Title":"Reportages & Vidéos","format2Tag":"Vidéo","format2Desc":"Documentaires de terrain, portraits de talents locaux et couvertures d''événements en images.","format3Title":"Tech, Science & Innovation","format3Tag":"Dossier","format3Desc":"Décryptages sur la transformation numérique, les startups africaines et les nouvelles technologies.","format4Title":"Tribunes & Communiqués","format4Tag":"Éditorial","format4Desc":"Espace d''expression pour les experts, partenaires institutionnels et acteurs associatifs.","universeSub":"Navigation Rapide","universeTitle":"Tout l''univers SHINY MÉDIA","ctaTitle":"Vous avez une information, un événement ou un projet média ?","ctaDesc":"Notre rédaction et notre pôle production accompagnent les initiatives locales, les entreprises et les créateurs."}');
