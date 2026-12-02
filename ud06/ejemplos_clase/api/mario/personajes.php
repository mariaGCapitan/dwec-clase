<?php
// Personajes de un tipo: http://localhost:8000/api/mario/personajes.php?tipo=Héroe
//
// CÓMO SE PIDE
//   GET personajes.php?tipo=Héroe
//   GET personajes.php?tipo=Enemigo
//   El tipo va en la dirección y tiene que ser uno de los que devuelve tipos.php.
//
// QUÉ DEVUELVE
//   200 y un array con los personajes de ese tipo:
//     [
//       { "nombre": "Mario", "tipo": "Héroe", "imagen": "mario.webp" },
//       { "nombre": "Luigi", "tipo": "Héroe", "imagen": "luigi.webp" },
//       …
//     ]
//   imagen es el nombre del archivo, que está en la carpeta img/ de la práctica.
//
//   400 si falta el tipo o no existe:  { "error": "…" }
//   Cualquier otro método que no sea GET contesta 405.

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('mario');

$metodo = $_SERVER['REQUEST_METHOD'];
if ($metodo !== 'GET') {
    responder(405, ['error' => "Método $metodo no permitido"]);
}

$tipo = $_GET['tipo'] ?? '';
if (!in_array($tipo, ['Héroe', 'Enemigo'], true)) {
    responder(400, ['error' => 'Falta el tipo o no existe: personajes.php?tipo=Héroe o ?tipo=Enemigo']);
}

$consulta = $pdo->prepare('SELECT nombre, tipo, imagen FROM personajes WHERE tipo = ? ORDER BY id');
$consulta->execute([$tipo]);
responder(200, $consulta->fetchAll());
