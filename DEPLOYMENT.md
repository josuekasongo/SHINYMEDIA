# Guide de Déploiement en Ligne — SHINY MÉDIA

Ce projet est prêt pour un hébergement en ligne complet (PHP 8.1+ & MySQL 8+ : Hostinger, o2switch, cPanel, VPS Apache/Nginx).

## 1. Base de données MySQL
1. Créez une base de données MySQL (ex. `shiny_media`) et un utilisateur MySQL dédié avec mot de passe fort.
2. Importez le fichier `backend/database/schema.sql`.

## 2. Backend PHP (`backend/`)
1. Copiez le dossier `backend/` sur votre serveur (par exemple dans `/public_html/shiny-backend/`).
2. Copiez `backend/.env.example` vers `backend/.env` et renseignez :
   - `APP_ENV=production`
   - `SHINY_DB_HOST`, `SHINY_DB_PORT`, `SHINY_DB_NAME`, `SHINY_DB_USER`, `SHINY_DB_PASS`
   - `SHINY_JWT_SECRET` (une chaîne aléatoire de 64+ caractères)
   - `SHINY_ALLOWED_ORIGINS` (votre domaine HTTPS final, ex: `https://shinymedia.com,https://www.shinymedia.com`)
3. Vérifiez que le dossier `backend/uploads/` et `backend/storage/` sont accessibles en écriture par PHP (`0755` ou `0750`).
4. Vérifiez l'API en ouvrant `https://votre-domaine.com/shiny-backend/index.php` (doit retourner `"database": "connected"`).

## 3. Frontend React (`dist/`)
1. Si le site est hébergé à la racine (`https://votre-domaine.com/`), ajustez `base: '/'` dans `vite.config.js` (ou laissez `base: '/SHINYMEDIA/'` si hébergé dans un sous-dossier `/SHINYMEDIA/`).
2. Si l'API est sur un autre domaine, définissez `VITE_API_URL=https://api.votre-domaine.com/api` avant de compiler (`npm run build`).
3. Déployez le contenu de `dist/` dans `public_html/`.

## 4. Création privée de l'Admin Principal & Sécurité obligatoire
Aucun mot de passe ni identifiant par défaut n'est stocké dans le code source ou dans `schema.sql`.

1. En SSH/CLI sur votre serveur, créez votre compte Admin Principal de manière privée :
   ```bash
   php backend/setup_admin.php "votre-email@domaine.com" "VotreMotDePasseFort123!" "Nom Admin"
   ```
2. Connectez-vous ensuite via l'URL isolée `https://votre-domaine.com/#Admin`.
3. Activez le certificat SSL (**HTTPS**) sur votre hébergeur et ne publiez jamais `backend/.env` ni `backend/storage/`.
