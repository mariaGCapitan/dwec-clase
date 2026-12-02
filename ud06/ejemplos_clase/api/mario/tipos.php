<?php
// Tipos de personaje: http://localhost:8000/api/mario/tipos.php
//
// CÓMO SE PIDE
//   GET tipos.php
//   No lleva parámetros ni cuerpo.
//
// QUÉ DEVUELVE
//   200 y un array de cadenas con los tipos que hay:
//     ["Héroe", "Enemigo"]
//   Cualquier otro método que no sea GET contesta 405.

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('mario');

$metodo = $_SERVER['REQUEST_METHOD'];
if ($metodo !== 'GET') {
    responder(405, ['error' => "Método $metodo no permitido"]);
}

// FETCH_COLUMN devuelve solo la columna tipo, como un array de cadenas.
$tipos = $pdo->query('SELECT DISTINCT tipo FROM personajes ORDER BY tipo')->fetchAll(PDO::FETCH_COLUMN);
responder(200, $tipos);
