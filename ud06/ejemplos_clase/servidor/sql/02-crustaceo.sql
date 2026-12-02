-- Base de datos «crustaceo»: la práctica de las comandas del Crustáceo Crujiente.
-- MySQL ejecuta los .sql de esta carpeta, por orden, la primera vez que
-- arranca el contenedor db.
-- Para volver a estos datos: docker compose down -v  y  docker compose up -d

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS crustaceo DEFAULT CHARACTER SET utf8mb4;
USE crustaceo;
GRANT ALL PRIVILEGES ON crustaceo.* TO 'dwec'@'%';

CREATE TABLE comandas (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  cliente VARCHAR(40) NOT NULL,
  plato   VARCHAR(40) NOT NULL,
  estado  ENUM('pendiente', 'servida') NOT NULL DEFAULT 'pendiente'
) DEFAULT CHARSET = utf8mb4;

INSERT INTO comandas (cliente, plato, estado) VALUES
  ('Patricio',      'Cangreburger doble', 'pendiente'),
  ('Arenita',       'Refresco de algas',  'pendiente'),
  ('Larry',         'Cangreburger',       'servida'),
  ('Señora Puff',   'Patatas fritas',     'pendiente'),
  ('Plankton',      'Cangreburger',       'servida');

-- Quien puede tomar, servir y borrar comandas. La contraseña se guarda
-- cifrada con password_hash de PHP.
--   usuario: calamardo   contraseña: clarinete
CREATE TABLE usuarios (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(30)  NOT NULL UNIQUE,
  clave   VARCHAR(255) NOT NULL,
  nombre  VARCHAR(60)  NOT NULL
) DEFAULT CHARSET = utf8mb4;

INSERT INTO usuarios (usuario, clave, nombre) VALUES
  ('calamardo', '$2y$12$mEvXXAfIPYr55jvtlhEj..exczHOsQDnfylGd8GA07Hq5XHpdGof.', 'Calamardo');

-- Sesiones abiertas: cada inicio de sesión guarda aquí su token.
CREATE TABLE sesiones (
  token      CHAR(64) PRIMARY KEY,
  usuario_id INT NOT NULL,
  creada     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4;
