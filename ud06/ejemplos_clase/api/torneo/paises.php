<?php
// Países: http://localhost:8000/api/torneo/paises.php
//
// CÓMO SE PIDE
//   GET paises.php
//   No lleva parámetros ni cuerpo.
//
// QUÉ DEVUELVE
//   200 y un array con los países, ordenados por nombre:
//     [
//       { "id": 3, "nombre": "Brasil" },
//       { "id": 4, "nombre": "China" },
//       …
//     ]
//   El id es el que se usa después para pedir los luchadores de ese país.
//   Cualquier otro método que no sea GET contesta 405.

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('torneo');

$metodo = $_SERVER['REQUEST_METHOD'];
if ($metodo !== 'GET') {
    responder(405, ['error' => "Método $metodo no permitido"]);
}

responder(200, $pdo->query('SELECT id, nombre FROM paises ORDER BY nombre')->fetchAll());
