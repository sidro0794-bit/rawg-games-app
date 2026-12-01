# game-catalog Specification

## Purpose

Mostrar al usuario un listado paginado de los videojuegos más populares de RAWG en forma de tarjetas modulares y fáciles de leer.

## Requirements

### Requirement: Listado inicial de juegos populares
El sistema SHALL mostrar al abrir la web una cuadrícula con los juegos populares (20 por página) obtenidos a través de `/api/games`.

#### Scenario: Carga correcta
- **WHEN** el usuario abre la página principal
- **THEN** ve un indicador de carga y después una cuadrícula de tarjetas de juegos

#### Scenario: Sin resultados
- **WHEN** la API devuelve una lista vacía
- **THEN** se muestra el mensaje "No se han encontrado juegos"

### Requirement: Tarjeta de juego
Cada tarjeta SHALL mostrar portada, nombre, puntuación Metacritic, plataformas principales, géneros y fecha de lanzamiento, y abrir la ficha de detalle al activarse.

#### Scenario: Juego con todos los datos
- **WHEN** se pinta una tarjeta de un juego con portada y Metacritic
- **THEN** se ven la imagen con texto alternativo igual al nombre, el nombre, la nota Metacritic con un color según su valor (verde ≥ 75, amarillo 50-74, rojo < 50) y las plataformas

#### Scenario: Juego sin portada o sin Metacritic
- **WHEN** falta la imagen o la nota
- **THEN** se muestra un marcador "Sin imagen" y "Metacritic: N/D" sin romper la cuadrícula

#### Scenario: Acceso con teclado
- **WHEN** el usuario navega con Tab hasta una tarjeta y pulsa Enter
- **THEN** se abre la ficha de detalle de ese juego

### Requirement: Paginación básica
El sistema SHALL permitir avanzar y retroceder páginas del listado actual.

#### Scenario: Siguiente página
- **WHEN** el usuario pulsa "Siguiente" y hay más resultados
- **THEN** se cargan los juegos de la página siguiente y se muestra el número de página

#### Scenario: Primera o última página
- **WHEN** el usuario está en la página 1 o la API indica que no hay página siguiente
- **THEN** el botón correspondiente ("Anterior" o "Siguiente") está desactivado

### Requirement: Errores visibles y comprensibles
El sistema SHALL mostrar un mensaje en español cuando falla la carga, con opción de reintentar.

#### Scenario: Límite de peticiones
- **WHEN** `/api/games` responde 429
- **THEN** el usuario ve "Demasiadas peticiones, espera un momento" y un botón "Reintentar"

#### Scenario: Error del servidor
- **WHEN** `/api/games` responde 500, 502 o 504 o no hay conexión
- **THEN** el usuario ve un mensaje de error y un botón "Reintentar"
