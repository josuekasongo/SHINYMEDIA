<?php
/**
 * Script privé d'initialisation / mise à jour de l'Admin Principal (CLI uniquement).
 * Aucun mot de passe ni identifiant n'est enregistré dans le code source.
 *
 * Usage :
 *   php backend/setup_admin.php <email> <mot_de_passe> [nom_complet]
 *   ou via backend/.env (SHINY_INIT_ADMIN_EMAIL, SHINY_INIT_ADMIN_PASSWORD, SHINY_INIT_ADMIN_NAME)
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("Accès interdit : ce script s'exécute uniquement en ligne de commande (CLI).\n");
}

require_once __DIR__ . '/config/database.php';

$email = strtolower(trim((string)($argv[1] ?? getenv('SHINY_INIT_ADMIN_EMAIL') ?: '')));
$password = (string)($argv[2] ?? getenv('SHINY_INIT_ADMIN_PASSWORD') ?: '');
$name = trim((string)($argv[3] ?? getenv('SHINY_INIT_ADMIN_NAME') ?: 'Administrateur Principal'));

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Erreur : veuillez fournir une adresse e-mail valide.\n");
    fwrite(STDERR, "Usage : php backend/setup_admin.php <email> <mot_de_passe_min_10_car> [Nom]\n");
    exit(1);
}

if (strlen($password) < 10) {
    fwrite(STDERR, "Erreur : le mot de passe doit contenir au moins 10 caractères.\n");
    exit(1);
}

try {
    $pdo = getDbConnection();
    $hash = password_hash($password, PASSWORD_BCRYPT);

    $existingSuper = $pdo->query("SELECT id FROM users WHERE role = 'super_admin' LIMIT 1")->fetch();
    if ($existingSuper) {
        $stmt = $pdo->prepare(
            "UPDATE users
             SET name = :name,
                 email = :email,
                 password_hash = :hash,
                 is_active = 1,
                 must_change_password = 0,
                 token_version = token_version + 1
             WHERE id = :id"
        );
        $stmt->execute([
            'name' => $name,
            'email' => $email,
            'hash' => $hash,
            'id' => (int)$existingSuper['id'],
        ]);
        echo "Admin Principal mis à jour avec succès (ID #{$existingSuper['id']}).\n";
    } else {
        $stmt = $pdo->prepare(
            "INSERT INTO users (name, email, password_hash, role, must_change_password, is_active)
             VALUES (:name, :email, :hash, 'super_admin', 0, 1)"
        );
        $stmt->execute([
            'name' => $name,
            'email' => $email,
            'hash' => $hash,
        ]);
        echo "Admin Principal créé avec succès (ID #" . $pdo->lastInsertId() . ").\n";
    }
    echo "Pensez à supprimer les variables temporaires de backend/.env après l'initialisation.\n";
} catch (Throwable $e) {
    fwrite(STDERR, "Erreur MySQL : " . $e->getMessage() . "\n");
    exit(1);
}
