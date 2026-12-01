# rawg-proxy Specification

## Purpose

Ofrecer al frontend unos endpoints propios en `/api` que consultan RAWG desde el servidor, de modo que la clave privada `RAWG_API_KEY` nunca llegue al navegador ni al repositorio.

## Requirements

### Requirement: La clave de RAWG solo existe en el entorno del servidor
El sistema SHALL leer `RAWG_API_KEY` exclusivamente de las variables de entorno del servidor (`.env` en local, panel de Vercel en producción). La clave MUST NOT aparecer en el código fuente, en el repositorio, en el bundle del frontend ni en ninguna respuesta de `/api`.

#### Scenario: Petición normal a un endpoint propio
- **WHEN** el navegador pide `/api/games?page=1`
- **THEN** la petición del navegador no contiene la clave
- **AND** la respuesta JSON no contiene la clave ni la URL completa de RAWG

#### Scenario: Bundle de producción
- **WHEN** se ejecuta `npm run build`
- **THEN** ningún fichero de `dist/` contiene el valor de `RAWG_API_KEY`

#### Scenario: Repositorio
- **WHEN** se revisan los ficheros versionados con git
- **THEN** `.env` no está versionado, `.gitignore` lo excluye y existe `.env.example` con `RAWG_API_KEY=` vacío

### Requirement: Clave no configurada
El sistema SHALL responder con un error controlado cuando `RAWG_API_KEY` no está definida, sin llamar a RAWG.

#### Scenario: Falta la variable de entorno
- **WHEN** se llama a cualquier endpoint de `/api` y `RAWG_API_KEY` está vacía o no existe
- **THEN** la respuesta es HTTP 500 con `{"error": ...}` indicando que el servidor no está configurado
- **AND** no se hace ninguna petición a RAWG

### Requirement: Validación de parámetros de entrada
El sistema SHALL aceptar solo una lista blanca de parámetros y valores válidos antes de reenviarlos a RAWG; cualquier otro parámetro MUST ignorarse.

#### Scenario: Parámetros válidos
- **WHEN** se pide `/api/games?page=2&search=zelda&genres=4&platforms=2`
- **THEN** el servidor reenvía a RAWG solo `page`, `page_size`, `search`, `genres` y `parent_platforms` (que corresponde al filtro `platforms`), más la clave añadida por el propio servidor

#### Scenario: Página fuera de rango o no numérica
- **WHEN** `page` no es un entero entre 1 y 500
- **THEN** la respuesta es HTTP 400 con un mensaje de error

#### Scenario: Búsqueda demasiado larga
- **WHEN** `search` tiene más de 100 caracteres
- **THEN** la respuesta es HTTP 400

#### Scenario: Filtro con formato inválido
- **WHEN** `genres` o `platforms` no es una lista de identificadores numéricos separados por comas
- **THEN** la respuesta es HTTP 400

#### Scenario: Parámetro no permitido
- **WHEN** la petición incluye `key=otra` u otro parámetro no previsto
- **THEN** ese parámetro no se reenvía a RAWG

#### Scenario: Identificador de juego inválido
- **WHEN** se pide `/api/game?id=abc`
- **THEN** la respuesta es HTTP 400

### Requirement: Traducción de errores de RAWG
El sistema SHALL convertir los errores de RAWG en respuestas JSON con un mensaje en español y un código HTTP coherente.

#### Scenario: Clave rechazada por RAWG
- **WHEN** RAWG responde 401 o 403
- **THEN** el endpoint responde HTTP 502 con un mensaje que indica un problema de configuración del servidor, sin revelar la clave

#### Scenario: Límite de peticiones
- **WHEN** RAWG responde 429
- **THEN** el endpoint responde HTTP 429 con un mensaje de "demasiadas peticiones" y reenvía `Retry-After` si existe

#### Scenario: Juego inexistente
- **WHEN** RAWG responde 404 a la ficha de un juego
- **THEN** el endpoint responde HTTP 404

#### Scenario: Fallo de red o de RAWG
- **WHEN** RAWG no responde, responde 5xx o tarda más de 8 segundos
- **THEN** el endpoint responde HTTP 502 o 504 con un mensaje genérico

### Requirement: Respuestas reducidas y cacheables
El sistema SHALL devolver solo los campos que usa el frontend y permitir cachear en el CDN las respuestas correctas.

#### Scenario: Listado de juegos
- **WHEN** `/api/games` responde con éxito
- **THEN** cada juego incluye solo `id`, `slug`, `name`, `released`, `background_image`, `metacritic`, `rating`, `platforms` y `genres`
- **AND** la respuesta lleva `Cache-Control` con `s-maxage`

#### Scenario: Método no permitido
- **WHEN** se llama a un endpoint con un método distinto de GET
- **THEN** la respuesta es HTTP 405
