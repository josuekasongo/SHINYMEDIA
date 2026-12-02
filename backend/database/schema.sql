CREATE DATABASE IF NOT EXISTS `shiny_media`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `shiny_media`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'redacteur') NOT NULL DEFAULT 'redacteur',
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

-- Compte administrateur par défaut (email: redaction@shinymedia.com / mot de passe: Shiny@2026)
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `password_hash`, `role`) VALUES
(1, 'Rédaction SHINY', 'redaction@shinymedia.com', '$2y$10$5xlMX/m0th/ogWehVbhNAOHHm7LhpxlcPdUQGc3VQDdTOejYtUSbC', 'admin');

-- Articles initiaux
INSERT IGNORE INTO `articles` (`id`, `title`, `summary`, `content`, `category`, `image_url`, `fallback_image`, `author`, `status`, `is_featured`, `user_id`, `published_at`) VALUES
(1, 'L''économie numérique en pleine expansion en Afrique centrale', 'De nouvelles startups émergent et transforment le paysage technologique de la région. Un focus sur les initiatives récentes au RDC.', 'L''économie numérique en Afrique centrale connaît une croissance sans précédent. Les investissements dans le secteur technologique ont doublé au cours de la dernière année, portés par une jeunesse dynamique et l''accès grandissant à internet.\n\nPlusieurs incubateurs ont vu le jour à Kinshasa, offrant des opportunités de financement et de mentorat aux jeunes entrepreneurs. Les secteurs de la FinTech, de l''AgriTech et de la HealthTech sont particulièrement prometteurs.\n\nCependant, des défis demeurent, notamment en matière d''infrastructures et de réglementation. Le gouvernement a récemment annoncé un plan numérique national visant à accélérer la transformation digitale du pays d''ici 2030.', 'Economie', 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/1e3a5f/ffffff?text=Economie', 'Jean Dupont', 'published', 1, 1, '2024-05-12 10:00:00'),
(2, 'Les enjeux politiques de la prochaine décennie', 'Analyse des tendances politiques actuelles et de leur impact sur le développement social.', 'Les enjeux politiques de la prochaine décennie sont cruciaux pour la stabilité de la région. Avec les élections à venir dans plusieurs pays limitrophes, la dynamique géopolitique pourrait connaître des bouleversements majeurs.\n\nLes experts soulignent l''importance de renforcer les institutions démocratiques et de promouvoir la transparence gouvernementale pour assurer un développement durable et équitable.', 'Politique', 'https://images.unsplash.com/photo-1541872526868-b7fdb2ebc413?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/1a1a2e/ffffff?text=Politique', 'Marie Claire', 'published', 0, 1, '2024-05-11 14:30:00'),
(3, 'Festival de la culture urbaine : Une édition mémorable', 'Retour sur les moments forts du festival qui a rassemblé des milliers de passionnés d''art et de musique.', 'Le festival de la culture urbaine s''est clôturé hier sur une note très positive. Pendant trois jours, la capitale a vibré au rythme des concerts, des expositions d''art de rue et des compétitions de danse.\n\nL''événement a non seulement mis en lumière les talents locaux, mais a également attiré des artistes internationaux, faisant de cette édition la plus grande à ce jour.', 'Culture', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/4a0e8f/ffffff?text=Culture', 'Paul Alain', 'published', 0, 1, '2024-05-10 09:15:00'),
(4, 'Nouveau record dans l''athlétisme national', 'Une performance historique lors des championnats nationaux de cette année.', 'C''est un nouveau record qui vient d''être battu lors des championnats nationaux d''athlétisme. Le jeune prodige a pulvérisé le précédent temps de référence sur le 100m, s''imposant comme le favori pour les prochaines compétitions internationales.\n\nCette victoire est le fruit de plusieurs années d''entraînement intensif et d''une détermination sans faille.', 'Sport', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/1a472a/ffffff?text=Sport', 'Sophie Martin', 'published', 0, 1, '2024-05-09 16:45:00'),
(5, 'Innovation écologique : Les nouveaux défis', 'Comment les entreprises s''adaptent aux nouvelles normes environnementales.', 'L''innovation écologique est au coeur des débats actuels. De nombreuses entreprises repensent leurs modèles de production pour réduire leur empreinte carbone et répondre aux exigences croissantes des consommateurs en matière de durabilité.\n\nDes initiatives telles que l''économie circulaire et l''utilisation des énergies renouvelables se multiplient, ouvrant la voie à une transition écologique nécessaire.', 'Société', 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/2c3e50/ffffff?text=Societe', 'Lucas Tremblay', 'published', 0, 1, '2024-05-08 11:20:00'),
(6, 'Intelligence artificielle et médias locaux : quelles opportunités ?', 'Comment les rédactions indépendantes adoptent de nouveaux outils numériques pour enrichir l''information de proximité.', 'La transformation numérique ouvre de nouvelles perspectives pour les médias africains. De la production audio automatisée à l''archivage intelligent, les rédactions explorent des outils capables d''amplifier la voix des communautés locales.\n\nChez SHINY MÉDIA, l''innovation reste au service de la rigueur journalistique et de la vérification des faits.', 'Autres', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/7f1d1d/ffffff?text=Autres', 'Rédaction SHINY', 'published', 0, 1, '2024-05-13 08:30:00'),
(7, 'Lancement de la nouvelle saison de podcasts SHINY Studio', 'Des échanges sans filtre avec des entrepreneurs, artistes et acteurs du changement à travers la RDC.', 'Notre studio ouvre ses micros pour une série hebdomadaire dédiée aux parcours inspirants. Chaque épisode met en lumière des initiatives concrètes dans l''éducation, la tech, l''art et l''entrepreneuriat.\n\nRetrouvez nos formats audio et découvrez nos solutions de production depuis la page Services.', 'Autres', 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&h=500&fit=crop&auto=format', 'https://placehold.co/800x500/7f1d1d/ffffff?text=Autres', 'Rédaction SHINY', 'published', 0, 1, '2024-05-14 12:00:00');
