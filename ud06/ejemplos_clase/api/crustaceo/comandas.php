<?php
// API de las comandas del Crustáceo Crujiente: http://localhost:8000/api/crustaceo/comandas.php
//
//   GET    comandas.php          → 200 y la lista de comandas. No pide sesión.
//   GET    comandas.php?id=3     → 200 y la comanda 3, o 404 si no existe.
//   POST   comandas.php          → 201 y la comanda creada. Pide sesión.
//                                  Cuerpo: { "cliente": "Patricio", "plato": "Cangreburger" }
//                                  Las comandas nuevas empiezan como "pendiente".
//   PUT    comandas.php?id=3     → 200 y la comanda cambiada. Pide sesión.
//                                  Cuerpo: { "estado": "servida" }
//   DELETE comandas.php?id=3     → 200 y un mensaje. Pide sesión.
//   cualquier otro método        → 405
//
// Las operaciones que piden sesión necesitan la cabecera
//   Authorization: Bearer <token>
// con el token de crustaceo/sesion.php. Sin ella, contestan 401.
//
// Los datos no valen (400) si el cliente o el plato no son de las listas de
// abajo, o si el estado no es "pendiente" ni "servida".
// Los errores llegan siempre como { "error": "texto del error" }.

require_once __DIR__ . '/../conexion.php';
$pdo = conectar('crustaceo');

$metodo = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int) $_GET['id'] : null;

$clientes = ['Patricio', 'Arenita', 'Larry', 'Plankton', 'Señora Puff', 'Perlita'];
$platos   = ['Cangreburger', 'Cangreburger doble', 'Patatas fritas', 'Refresco de algas'];
$estados  = ['pendiente', 'servida'];

// Devuelve la comanda con ese id, o false si no existe.
function buscar(PDO $pdo, int $id)
{
    $consulta = $pdo->prepare('SELECT * FROM comandas WHERE id = ?');
    $consulta->execute([$id]);
    return $consulta->fetch();
}

// Lee el cuerpo de la petición y lo convierte de JSON a un array de PHP.
function leerCuerpo(): array
{
    $datos = json_decode(file_get_contents('php://input'), true);
    if (!is_array($datos)) {
        responder(400, ['error' => 'El cuerpo de la petición no es un JSON válido']);
    }
    return $datos;
}

// Para editar y borrar: el id tiene que venir y existir.
function comandaDeLaDireccion(PDO $pdo, ?int $id): array
{
    if ($id === null) {
        responder(400, ['error' => 'Falta el id en la dirección: comandas.php?id=…']);
    }
    $comanda = buscar($pdo, $id);
    if (!$comanda) {
        responder(404, ['error' => "No existe ninguna comanda con el id $id"]);
    }
    return $comanda;
}

switch ($metodo) {

    case 'GET':
        if ($id === null) {
            responder(200, $pdo->query('SELECT * FROM comandas ORDER BY id')->fetchAll());
        }
        $comanda = buscar($pdo, $id);
        if (!$comanda) {
            responder(404, ['error' => "No existe ninguna comanda con el id $id"]);
        }
        responder(200, $comanda);

    case 'POST':
        exigirSesion($pdo);
        $datos   = leerCuerpo();
        $cliente = $datos['cliente'] ?? '';
        $plato   = $datos['plato'] ?? '';
        if (!in_array($cliente, $clientes, true)) {
            responder(400, ['error' => 'Ese cliente no está en la lista del Crustáceo']);
        }
        if (!in_array($plato, $platos, true)) {
            responder(400, ['error' => 'Ese plato no está en la carta']);
        }
        $pdo->prepare('INSERT INTO comandas (cliente, plato) VALUES (?, ?)')->execute([$cliente, $plato]);
        responder(201, buscar($pdo, (int) $pdo->lastInsertId()));

    case 'PUT':
        exigirSesion($pdo);
        $comanda = comandaDeLaDireccion($pdo, $id);
        $estado  = leerCuerpo()['estado'] ?? $comanda['estado'];
        if (!in_array($estado, $estados, true)) {
            responder(400, ['error' => 'El estado tiene que ser pendiente o servida']);
        }
        $pdo->prepare('UPDATE comandas SET estado = ? WHERE id = ?')->execute([$estado, $id]);
        responder(200, buscar($pdo, $id));

    case 'DELETE':
        exigirSesion($pdo);
        comandaDeLaDireccion($pdo, $id);
        $pdo->prepare('DELETE FROM comandas WHERE id = ?')->execute([$id]);
        responder(200, ['mensaje' => "Comanda $id borrada"]);

    default:
        responder(405, ['error' => "Método $metodo no permitido"]);
}
