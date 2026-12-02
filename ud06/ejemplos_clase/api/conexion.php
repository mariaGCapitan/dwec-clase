<?php
// Conexión con MySQL y funciones comunes de la API.
// La usan los demás archivos de la API con: require_once __DIR__ . '/conexion.php';
// y después piden la conexión a su base de datos: $pdo = conectar('portatiles');

header('Content-Type: application/json; charset=utf-8');

// Los avisos de PHP no se escriben en la respuesta: romperían el JSON.
ini_set('display_errors', '0');

// Cualquier error que no esté previsto contesta un 500 en JSON, en vez de una
// página de error en HTML.
set_exception_handler(function (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Error en el servidor'], JSON_UNESCAPED_UNICODE);
});

// Devuelve la conexión con la base de datos que se le pida, del contenedor db.
// Si no se puede conectar, contesta con el código 500 y un JSON con el error.
function conectar(string $base): PDO
{
    try {
        return new PDO(
            "mysql:host=db;dbname=$base;charset=utf8mb4",
            'dwec',
            'dwec',
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                // Para que los números lleguen como números y no como texto.
                PDO::ATTR_EMULATE_PREPARES   => false,
                PDO::ATTR_STRINGIFY_FETCHES  => false,
            ]
        );
    } catch (PDOException $e) {
        responder(500, ['error' => 'No se puede conectar con la base de datos']);
    }
}

// Contesta con un código HTTP y unos datos en JSON, y termina.
function responder(int $codigo, $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}
