# game-detail Specification

## Purpose

Mostrar la ficha completa de un videojuego elegido por el usuario, con su descripción y datos principales, de forma segura.

## Requirements

### Requirement: Ficha de detalle
El sistema SHALL mostrar, al abrir un juego, su portada, nombre, descripción en texto plano, fecha de lanzamiento, Metacritic, valoración media, géneros, plataformas, desarrolladores, editores y web oficial si existe.

#### Scenario: Abrir ficha
- **WHEN** el usuario activa la tarjeta de un juego
- **THEN** la URL cambia a `#/game/<id>` y se muestra la ficha con los datos de `/api/game?id=<id>`

#### Scenario: Enlace directo
- **WHEN** el usuario abre directamente una URL con `#/game/<id>`
- **THEN** se muestra la ficha de ese juego

#### Scenario: Volver al listado
- **WHEN** el usuario pulsa "Volver" o el botón atrás del navegador
- **THEN** vuelve al listado con la búsqueda, filtros y página que tenía

### Requirement: Errores en la ficha
El sistema SHALL informar cuando la ficha no se puede cargar.

#### Scenario: Juego inexistente
- **WHEN** `/api/game` responde 404
- **THEN** se muestra "Juego no encontrado" y el botón "Volver"

#### Scenario: Identificador inválido en la URL
- **WHEN** la URL es `#/game/abc`
- **THEN** no se hace ninguna petición y se muestra "Juego no encontrado"
