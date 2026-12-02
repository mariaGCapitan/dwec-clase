<?php
// Aventuras guardadas: http://localhost:8000/api/mario/aventuras.php
//
// CÓMO SE PIDE
//
//   Leer todas
//     GET aventuras.php
//     → 200 y un array con las aventuras:
//       [ { "id": 1, "nombreMundo": "Reino Champiñón", "heroe1": "Mario",
//           "heroe2": "Luigi", "enemigo": "Goomba" }, … ]
//
//   Guardar una nueva
//     POST aventuras.php
//     Cabecera: Content-Type: application/json
//     Cuerpo, en JSON:
//       { "nombreMundo": "Mundo Helado", "heroe1": "Mario",
//         "heroe2": "Peach", "enemigo": "Bowser" }
//     → 201 y la aventura guardada, con su id.
//     → 400 si los datos no valen:
//         - el nombre del mundo tiene menos de 5 caracteres;
//         - heroe1 o heroe2 no es un personaje de tipo Héroe;
//         - los dos héroes son el mismo;
//         - enemigo no es un personaje de tipo Enemigo.
//
//   Eliminar una
//     DELETE aventuras.php?id=3
//     El id va en la dirección. No lleva cuerpo.
//     → 200 y { "mensaje": "Aventura 3 eliminada" }
//     → 400 si falta el id, y 404 si no existe ninguna aventura con ese id.
//
//   Cualquier otro método contesta 405.
//
// Los errores llegan siempre en JSON:  { "error": "texto del error" }

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('mario');

$metodo = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int) $_GET['id'] : null;

// Devuelve la aventura con ese id, o false si no existe.
function buscar(PDO $pdo, int $id)
{
    $consulta = $pdo->prepare('SELECT * FROM aventuras WHERE id = ?');
    $consulta->execute([$id]);
    return $consulta->fetch();
}

// true si existe un personaje con ese nombre y ese tipo.
function esDelTipo(PDO $pdo, string $nombre, string $tipo): bool
{
    $consulta = $pdo->prepare('SELECT 1 FROM personajes WHERE nombre = ? AND tipo = ?');
    $consulta->execute([$nombre, $tipo]);
    return (bool) $consulta->fetch();
}

switch ($metodo) {

    case 'GET':
        responder(200, $pdo->query('SELECT * FROM aventuras ORDER BY id')->fetchAll());

    case 'POST':
        $datos = json_decode(file_get_contents('php://input'), true);
        if (!is_array($datos)) {
            responder(400, ['error' => 'El cuerpo de la petición no es un JSON válido']);
        }
        $nombreMundo = trim((string) ($datos['nombreMundo'] ?? ''));
        $heroe1      = (string) ($datos['heroe1'] ?? '');
        $heroe2      = (string) ($datos['heroe2'] ?? '');
        $enemigo     = (string) ($datos['enemigo'] ?? '');

        if (mb_strlen($nombreMundo) < 5) {
            responder(400, ['error' => 'El nombre del mundo tiene que tener al menos 5 caracteres']);
        }
        if (mb_strlen($nombreMundo) > 60) {
            responder(400, ['error' => 'El nombre del mundo admite como mucho 60 caracteres']);
        }
        if (!esDelTipo($pdo, $heroe1, 'Héroe') || !esDelTipo($pdo, $heroe2, 'Héroe')) {
            responder(400, ['error' => 'Hacen falta dos héroes de la lista']);
        }
        if ($heroe1 === $heroe2) {
            responder(400, ['error' => 'Los dos héroes no pueden ser el mismo']);
        }
        if (!esDelTipo($pdo, $enemigo, 'Enemigo')) {
            responder(400, ['error' => 'Hace falta un enemigo de la lista']);
        }

        $pdo->prepare('INSERT INTO aventuras (nombreMundo, heroe1, heroe2, enemigo) VALUES (?, ?, ?, ?)')
            ->execute([$nombreMundo, $heroe1, $heroe2, $enemigo]);
        responder(201, buscar($pdo, (int) $pdo->lastInsertId()));

    case 'DELETE':
        if ($id === null) {
            responder(400, ['error' => 'Falta el id en la dirección: aventuras.php?id=…']);
        }
        if (!buscar($pdo, $id)) {
            responder(404, ['error' => "No existe ninguna aventura con el id $id"]);
        }
        $pdo->prepare('DELETE FROM aventuras WHERE id = ?')->execute([$id]);
        responder(200, ['mensaje' => "Aventura $id eliminada"]);

    default:
        responder(405, ['error' => "Método $metodo no permitido"]);
}
