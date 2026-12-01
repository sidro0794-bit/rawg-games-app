# game-search Specification

## Purpose

Permitir encontrar juegos concretos buscando por nombre y acotar los resultados por género y por plataforma.

## Requirements

### Requirement: Búsqueda por nombre
El sistema SHALL buscar juegos por nombre a partir del texto que escribe el usuario, enviando la búsqueda solo cuando deja de escribir (300 ms) o pulsa Enter.

#### Scenario: Búsqueda con resultados
- **WHEN** el usuario escribe "witcher" y espera
- **THEN** la cuadrícula muestra los resultados de `/api/games?search=witcher` empezando por la página 1

#### Scenario: Búsqueda vacía
- **WHEN** el usuario borra el texto
- **THEN** vuelve a mostrarse el listado de juegos populares

#### Scenario: Texto demasiado largo
- **WHEN** el usuario intenta escribir más de 100 caracteres
- **THEN** el campo no admite más caracteres

### Requirement: Filtros por género y plataforma
El sistema SHALL ofrecer dos desplegables, "Género" y "Plataforma", rellenados con `/api/genres` y `/api/platforms`.

#### Scenario: Filtrar por género
- **WHEN** el usuario elige el género "Action"
- **THEN** la cuadrícula muestra solo juegos de ese género desde la página 1

#### Scenario: Combinar búsqueda y filtros
- **WHEN** hay texto de búsqueda, un género y una plataforma seleccionados
- **THEN** la petición incluye los tres criterios a la vez

#### Scenario: Quitar filtros
- **WHEN** el usuario pulsa "Limpiar filtros"
- **THEN** se vacían búsqueda, género y plataforma y se vuelve al listado popular

#### Scenario: Fallo al cargar las opciones
- **WHEN** `/api/genres` o `/api/platforms` falla
- **THEN** el desplegable afectado queda desactivado con el texto "No disponible" y el resto de la web sigue funcionando

### Requirement: Indicación del listado actual
El sistema SHALL indicar qué se está mostrando (populares o resultados) y cuántos resultados hay.

#### Scenario: Resultados filtrados
- **WHEN** hay búsqueda o filtros activos
- **THEN** se muestra un texto del tipo "N resultados"
