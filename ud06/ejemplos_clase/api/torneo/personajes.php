<?php
// Luchadores: http://localhost:8000/api/torneo/personajes.php
//
// CÓMO SE PIDE
//
//   Los de un país
//     GET personajes.php?pais_id=1
//     El id del país va en la dirección: es el que devuelve paises.php.
//
//   Todos, de todos los países
//     GET personajes.php
//     Sin parámetros.
//
// QUÉ DEVUELVE
//   200 y un array con los luchadores:
//     [
//       { "id": 1, "nombre": "Ryu", "pais_id": 1, "imagen": "ryu.png" },
//       { "id": 2, "nombre": "E. Honda", "pais_id": 1, "imagen": "ehonda.png" },
//       …
//     ]
//   imagen es el nombre del archivo, que está en la carpeta img/ de la práctica.
//
//   404 si se pide un país que no existe:  { "error": "…" }
//   Cualquier otro método que no sea GET contesta 405.

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('torneo');

$metodo = $_SERVER['REQUEST_METHOD'];
if ($metodo !== 'GET') {
    responder(405, ['error' => "Método $metodo no permitido"]);
}

// Sin pais_id en la dirección: todos los luchadores.
if (!isset($_GET['pais_id'])) {
    responder(200, $pdo->query('SELECT * FROM personajes ORDER BY id')->fetchAll());
}

// Con pais_id: primero se comprueba que el país existe.
$paisId = (int) $_GET['pais_id'];
$consulta = $pdo->prepare('SELECT 1 FROM paises WHERE id = ?');
$consulta->execute([$paisId]);
if (!$consulta->fetch()) {
    responder(404, ['error' => "No existe ningún país con el id $paisId"]);
}

$consulta = $pdo->prepare('SELECT * FROM personajes WHERE pais_id = ? ORDER BY id');
$consulta->execute([$paisId]);
responder(200, $consulta->fetchAll());
