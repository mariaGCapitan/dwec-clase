-- Base de datos «torneo»: la práctica del torneo de pares o nones.
-- MySQL ejecuta los .sql de esta carpeta, por orden, la primera vez que
-- arranca el contenedor db.
-- Para volver a estos datos: docker compose down -v  y  docker compose up -d

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS torneo DEFAULT CHARACTER SET utf8mb4;
USE torneo;
GRANT ALL PRIVILEGES ON torneo.* TO 'dwec'@'%';

-- Los países de los luchadores.
CREATE TABLE paises (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
) DEFAULT CHARSET = utf8mb4;

INSERT INTO paises (nombre) VALUES
  ('Japón'), ('Estados Unidos'), ('Brasil'), ('China');

-- Los luchadores. imagen es el nombre del archivo, que está en la carpeta
-- img/ de la práctica.
CREATE TABLE personajes (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  nombre  VARCHAR(30) NOT NULL UNIQUE,
  pais_id INT NOT NULL,
  imagen  VARCHAR(40) NOT NULL,
  FOREIGN KEY (pais_id) REFERENCES paises (id)
) DEFAULT CHARSET = utf8mb4;

INSERT INTO personajes (nombre, pais_id, imagen) VALUES
  ('Ryu',      1, 'ryu.png'),
  ('E. Honda', 1, 'ehonda.png'),
  ('Ken',      2, 'ken.png'),
  ('Guile',    2, 'guile.png'),
  ('Blanka',   3, 'blanka.png'),
  ('Chun-Li',  4, 'chunli.png');

-- Los combates terminados: quién jugó, contra quién y quién ganó.
-- fecha se rellena sola al guardar, y se actualiza si hay revancha.
CREATE TABLE combates (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  jugador  VARCHAR(30) NOT NULL,
  oponente VARCHAR(30) NOT NULL,
  ganador  VARCHAR(30) NOT NULL,
  fecha    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) DEFAULT CHARSET = utf8mb4;

INSERT INTO combates (jugador, oponente, ganador, fecha) VALUES
  ('Ryu',     'Ken',    'Ken',     '2026-12-01 12:50:00'),
  ('Chun-Li', 'Blanka', 'Chun-Li', '2026-12-02 13:10:00');
