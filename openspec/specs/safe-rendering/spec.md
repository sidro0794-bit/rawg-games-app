# safe-rendering Specification

## Purpose

Garantizar que los datos que llegan de una API externa (RAWG) nunca se interpretan como HTML o código en el navegador, evitando ataques XSS.

## Requirements

### Requirement: Texto de la API mostrado como texto
El sistema MUST mostrar nombres, descripciones, géneros, plataformas y cualquier otro texto de RAWG como texto escapado. Está prohibido usar `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` o `dangerouslySetInnerHTML` con esos datos.

#### Scenario: Nombre con HTML malicioso
- **WHEN** un juego llega con el nombre `<img src=x onerror=alert(1)>`
- **THEN** la página muestra literalmente ese texto y no se crea ningún elemento `img` ni se ejecuta código

#### Scenario: Descripción con etiquetas HTML
- **WHEN** la descripción de RAWG contiene etiquetas `<p>` o `<script>`
- **THEN** la ficha usa la versión en texto plano (`description_raw`) y la muestra como texto en párrafos

#### Scenario: Revisión del código
- **WHEN** se ejecuta `npm run audit:secrets`
- **THEN** el script falla si encuentra alguno de los métodos prohibidos en `src/` o `api/`

### Requirement: Enlaces e imágenes controlados
El sistema SHALL abrir enlaces externos solo si usan `http` o `https`, en otra pestaña con `rel="noopener noreferrer"`, y cargar imágenes solo por HTTPS.

#### Scenario: Web oficial con protocolo peligroso
- **WHEN** el campo `website` de un juego empieza por `javascript:`
- **THEN** el enlace no se muestra

#### Scenario: Imagen sin HTTPS
- **WHEN** `background_image` no empieza por `https://`
- **THEN** se trata como juego sin portada

### Requirement: Cabeceras de seguridad HTTP
El despliegue SHALL enviar cabeceras que limiten lo que puede cargar y ejecutar la página.

#### Scenario: Respuesta de la página en producción
- **WHEN** se carga la URL pública
- **THEN** la respuesta incluye `Content-Security-Policy` (scripts solo del propio dominio, imágenes solo del propio dominio y de `media.rawg.io`, `connect-src 'self'`, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff` y `Referrer-Policy: strict-origin-when-cross-origin`
