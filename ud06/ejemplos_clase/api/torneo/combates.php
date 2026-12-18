<?php
// Combates terminados: http://localhost:8000/api/torneo/combates.php
//
// CÓMO SE PIDE
//
//   Leer todos (el historial)
//     GET combates.php
//     → 200 y un array con los combates, del más reciente al más antiguo:
//       [ { "id": 2, "jugador": "Chun-Li", "oponente": "Blanka",
//           "ganador": "Chun-Li", "fecha": "2026-12-02 13:10:00" }, … ]
//
//   Guardar uno nuevo, al terminar el combate
//     POST combates.php
//     Cabecera: Content-Type: application/json
//     Cuerpo, en JSON:
//       { "jugador": "Ryu", "oponente": "Guile", "ganador": "Ryu" }
//     La fecha la pone el servidor.
//     → 201 y el combate guardado, con su id y su fecha.
//     → 400 si los datos no valen:
//         - jugador u oponente no es un luchador de la lista;
//         - jugador y oponente son el mismo;
//         - el ganador no es ni el jugador ni el oponente.
//
//   Cambiar el ganador, al terminar la revancha
//     PUT combates.php?id=3
//     El id va en la dirección.
//     Cabecera: Content-Type: application/json
//     Cuerpo, en JSON:
//       { "ganador": "Guile" }
//     La fecha pasa a ser la de la revancha.
//     → 200 y el combate con el ganador y la fecha nuevos.
//     → 400 si falta el id o el ganador no es uno de los dos luchadores de ese combate.
//     → 404 si no existe ningún combate con ese id.
//
//   Eliminar uno
//     DELETE combates.php?id=3
//     El id va en la dirección. No lleva cuerpo.
//     → 200 y { "mensaje": "Combate 3 eliminado" }
//     → 400 si falta el id, y 404 si no existe ningún combate con ese id.
//
//   Cualquier otro método contesta 405.
//
// Los errores llegan siempre en JSON:  { "error": "texto del error" }

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('torneo');

$metodo = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int) $_GET['id'] : null;

// Devuelve el combate con ese id, o false si no existe.
function buscar(PDO $pdo, int $id)
{
    $consulta = $pdo->prepare('SELECT * FROM combates WHERE id = ?');
    $consulta->execute([$id]);
    return $consulta->fetch();
}

// true si existe un luchador con ese nombre.
function esLuchador(PDO $pdo, string $nombre): bool
{
    $consulta = $pdo->prepare('SELECT 1 FROM personajes WHERE nombre = ?');
    $consulta->execute([$nombre]);
    return (bool) $consulta->fetch();
}

// Lee el cuerpo de la petición como JSON. Si no es un JSON válido, contesta 400.
function leerCuerpo(): array
{
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'El cuerpo de la petición no es un JSON válido']);
    }
    return $datos;
}

switch ($metodo) {

    case 'GET':
        responder(200, $pdo->query('SELECT * FROM combates ORDER BY fecha DESC, id DESC')->fetchAll());

    case 'POST':
        $datos    = leerCuerpo();
        $jugador  = (string) ($datos['jugador'] ?? '');
        $oponente = (string) ($datos['oponente'] ?? '');
        $ganador  = (string) ($datos['ganador'] ?? '');

        if (!esLuchador($pdo, $jugador) || !esLuchador($pdo, $oponente)) {
            responder(400, ['error' => 'El jugador y el oponente tienen que ser luchadores de la lista']);
        }
        if ($jugador === $oponente) {
            responder(400, ['error' => 'El jugador y el oponente no pueden ser el mismo']);
        }
        if ($ganador !== $jugador && $ganador !== $oponente) {
            responder(400, ['error' => 'El ganador tiene que ser el jugador o el oponente']);
        }

        $pdo->prepare('INSERT INTO combates (jugador, oponente, ganador) VALUES (?, ?, ?)')
            ->execute([$jugador, $oponente, $ganador]);
        responder(201, buscar($pdo, (int) $pdo->lastInsertId()));
        

    case 'PUT':
        if ($id === null) {
            responder(400, ['error' => 'Falta el id en la dirección: combates.php?id=…']);
        }
        $combate = buscar($pdo, $id);
        if (!$combate) {
            responder(404, ['error' => "No existe ningún combate con el id $id"]);
        }
        $datos   = leerCuerpo();
        $ganador = (string) ($datos['ganador'] ?? '');
        if ($ganador !== $combate['jugador'] && $ganador !== $combate['oponente']) {
            responder(400, ['error' => 'El ganador tiene que ser uno de los dos luchadores del combate']);
        }

        $pdo->prepare('UPDATE combates SET ganador = ?, fecha = NOW() WHERE id = ?')
            ->execute([$ganador, $id]);
        responder(200, buscar($pdo, $id));

    case 'DELETE':
        if ($id === null) {
            responder(400, ['error' => 'Falta el id en la dirección: combates.php?id=…']);
        }
        if (!buscar($pdo, $id)) {
            responder(404, ['error' => "No existe ningún combate con el id $id"]);
        }
        $pdo->prepare('DELETE FROM combates WHERE id = ?')->execute([$id]);
        responder(200, ['mensaje' => "Combate $id eliminado"]);

    default:
        responder(405, ['error' => "Método $metodo no permitido"]);
}
