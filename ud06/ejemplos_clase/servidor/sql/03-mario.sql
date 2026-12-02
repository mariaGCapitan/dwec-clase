-- Base de datos «mario»: la práctica de las aventuras de Super Mario.
-- MySQL ejecuta los .sql de esta carpeta, por orden, la primera vez que
-- arranca el contenedor db.
-- Para volver a estos datos: docker compose down -v  y  docker compose up -d

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS mario DEFAULT CHARACTER SET utf8mb4;
USE mario;
GRANT ALL PRIVILEGES ON mario.* TO 'dwec'@'%';

-- Los personajes que se pueden elegir. imagen es el nombre del archivo,
-- que está en la carpeta img/ de la práctica.
CREATE TABLE personajes (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE,
  tipo   ENUM('Héroe', 'Enemigo') NOT NULL,
  imagen VARCHAR(40) NOT NULL
) DEFAULT CHARSET = utf8mb4;

INSERT INTO personajes (nombre, tipo, imagen) VALUES
  ('Mario',  'Héroe',   'mario.webp'),
  ('Luigi',  'Héroe',   'luigi.webp'),
  ('Peach',  'Héroe',   'peach.webp'),
  ('Toad',   'Héroe',   'toad.webp'),
  ('Bowser', 'Enemigo', 'bowser.webp'),
  ('Goomba', 'Enemigo', 'goomba.webp');

-- Las aventuras guardadas: un mundo, dos héroes y un enemigo.
CREATE TABLE aventuras (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombreMundo VARCHAR(60) NOT NULL,
  heroe1      VARCHAR(30) NOT NULL,
  heroe2      VARCHAR(30) NOT NULL,
  enemigo     VARCHAR(30) NOT NULL
) DEFAULT CHARSET = utf8mb4;

INSERT INTO aventuras (nombreMundo, heroe1, heroe2, enemigo) VALUES
  ('Reino Champiñón', 'Mario', 'Luigi', 'Goomba'),
  ('Castillo de Bowser', 'Peach', 'Toad', 'Bowser');
