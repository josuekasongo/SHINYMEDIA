<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$currentUser = requireAuth();
if (($currentUser['role'] ?? '') !== 'admin') {
    jsonResponse(['error' => 'Accès réservé aux administrateurs.'], 403);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

if ($method === 'GET') {
    $stmt = $pdo->query('SELECT id, name, email, role, created_at FROM users ORDER BY id ASC');
    $users = array_map(function ($row) {
        return [
            'id' => (string)$row['id'],
            'name' => $row['name'],
            'email' => $row['email'],
            'role' => $row['role'],
            'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['created_at']) ?: time()),
        ];
    }, $stmt->fetchAll());

    jsonResponse(['users' => $users]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $name = trim((string)($input['name'] ?? ''));
    $email = trim((string)($input['email'] ?? ''));
    $password = (string)($input['password'] ?? '');
    $role = (($input['role'] ?? 'redacteur') === 'admin') ? 'admin' : 'redacteur';

    if ($name === '' || $email === '' || strlen($password) < 6) {
        jsonResponse(['error' => 'Nom, email valide et mot de passe (6 caractères min.) requis.'], 422);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonResponse(['error' => 'Adresse email invalide.'], 422);
    }

    $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $check->execute(['email' => $email]);
    if ($check->fetch()) {
        jsonResponse(['error' => 'Un compte utilise déjà cette adresse email.'], 409);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO users (name, email, password_hash, role) VALUES (:name, :email, :password_hash, :role)'
    );
    $stmt->execute([
        'name' => $name,
        'email' => $email,
        'password_hash' => password_hash($password, PASSWORD_BCRYPT),
        'role' => $role,
    ]);

    $newId = (int)$pdo->lastInsertId();
    $fetch = $pdo->prepare('SELECT id, name, email, role, created_at FROM users WHERE id = :id');
    $fetch->execute(['id' => $newId]);
    $created = $fetch->fetch();

    jsonResponse([
        'user' => [
            'id' => (string)$created['id'],
            'name' => $created['name'],
            'email' => $created['email'],
            'role' => $created['role'],
            'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$created['created_at']) ?: time()),
        ],
    ], 201);
}

if ($method === 'DELETE') {
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant utilisateur manquant.'], 422);
    }

    if ($id === (int)$currentUser['id']) {
        jsonResponse(['error' => 'Vous ne pouvez pas supprimer votre propre compte connecté.'], 422);
    }

    $stmt = $pdo->prepare('DELETE FROM users WHERE id = :id');
    $stmt->execute(['id' => $id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Utilisateur introuvable.'], 404);
    }

    jsonResponse(['message' => 'Compte supprimé.', 'id' => (string)$id]);
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
