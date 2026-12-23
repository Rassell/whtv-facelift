# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [Semantic Versioning](https://semver.org/lang/es/).

## [1.2.0](https://github.com/Rassell/whtv-facelift/compare/v1.1.2...v1.2.0) (2026-12-23)


### Added

* **ui:** add persistent watched toggle and link home hero title ([6a66c32](https://github.com/Rassell/whtv-facelift/commit/6a66c328b3380ea85e9400a6f5f0204f30c4ead1))
* **ui:** make sidebar collapsible ([2c9ec9f](https://github.com/Rassell/whtv-facelift/commit/2c9ec9f99b9699d0dbcc43b8f448fe725b5036fa))

## [1.1.2](https://github.com/Rassell/whtv-facelift/compare/v1.1.1...v1.1.2) (2026-12-20)


### Fixed

* **extension:** refresh watched progress when returning to the app ([d6d8d1a](https://github.com/Rassell/whtv-facelift/commit/d6d8d1a8ff95b7ee86bf61584e90e77063037930))

## [1.1.1](https://github.com/Rassell/whtv-facelift/compare/v1.1.0...v1.1.1) (2026-12-19)

### Fixed

- **extension:** mount UI after React hydration and follow SPA routes ([e1993ac](https://github.com/Rassell/whtv-facelift/commit/e1993ac345641416cbfb5b229b65820cd81fcc0c))

## [Unreleased]

## [1.1.0] - 2026-12-19

### Added

- Interfaz multiidioma **Español / English**: detecta el idioma del navegador (`navigator.languages`), permite cambiarlo al vuelo desde el nuevo menú **Ajustes** (⚙) de la barra superior, recuerda la elección en `localStorage` y escucha `languagechange` mientras no haya overriding manual. Incluye el ayudante del reproductor y las etiquetas de accesibilidad.
- Selector de **tema Sistema / Oscuro / Claro** en Ajustes, persistido en `localStorage`: el modo Sistema sigue `prefers-color-scheme` en vivo (incluido el fondo durante la carga) y se añade una paleta clara completa con tokens semánticos (`--surface-*`, `--field-bg`, `--sidebar-bg`, `--boot-bg`, etc.) manteniendo la legibilidad sobre arte en heroes, tarjetas y reproductor.
- Web pública (`docs/`) multiidioma **Español / English**: detecta el idioma del navegador (`navigator.languages`), selector ES/EN en la cabecera con preferencia guardada en `localStorage`, seguimiento de `languagechange` mientras no haya elección manual y traducción de textos, títulos, metaetiquetas, `aria-label` y textos alternativos. Incluye enlace a la ficha de Edge Add-ons.
- Automatización con GitHub Actions: CI (`.github/workflows/ci.yml`), despliegue de la web en GitHub Pages (`.github/workflows/pages.yml`), publicación de releases con zip, userscript y notas del CHANGELOG al empujar un tag `vX.Y.Z` (`.github/workflows/release.yml`) y envío automático a Microsoft Edge Add-ons mediante la Publish API (`.github/workflows/publish-edge.yml` y `tools/publish-edge.mjs`).
- Scripts `tools/check-version.mjs` (coherencia de versión entre `package.json`, `extension/manifest.json`, `src/meta.txt` y el tag) y `tools/release-notes.mjs` (notas de release desde el CHANGELOG); `build.mjs` usa una cabecera determinista para verificar los artefactos generados en CI.
- Extensión `1.0.0` publicada en Microsoft Edge Add-ons con visibilidad `Hidden` desde el 19 de diciembre de 2026: https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp (Store ID `0RDCKCM94TFQ`, CRX ID `hfkmihajkdkoeopmojidehciihpdbnpp`, publisher `RassellDev`).
- Estandarización del entorno Node/npm y del estilo de código: `.nvmrc`, `.node-version`, `.npmrc`, `.editorconfig`, `.gitattributes` y `package.json` con scripts y versiones fijadas.
- Configuración de Prettier, ESLint y Stylelint para formatear y validar JS, CSS, JSON y Markdown.
- Commits convencionales forzados con Commitlint, Husky y lint-staged; plantilla de mensaje `.gitmessage` y guía `CONTRIBUTING.md`.
- `CHANGELOG.md` siguiendo Keep a Changelog.
- Página web pública del proyecto en GitHub Pages (`docs/`) con presentación, funcionalidades, instalación, privacidad y aviso legal de no afiliación con Games Workshop / Warhammer TV.
- Repositorio hecho público y enlazado desde `package.json` y la documentación.

### Changed

- `README.md` traducido íntegramente al inglés y actualizado con la URL de la tienda, la automatización con GitHub Actions y el flujo de release.
- Corregido el desbordamiento horizontal en móvil de la sección de instalación de la web (bloques `pre` dentro de tarjetas en rejilla).
- Nombre del proyecto estandarizado a **WHTV Facelift** en el manifest de la extensión, el userscript, la interfaz, el empaquetado y la documentación; se mantiene el slug `whtv-facelift`.
- Descripción de la extensión y del userscript orientada al dominio `warhammertv.com` para evitar el uso de la marca en el nombre y en la descripción corta.
- `short_name` del manifest reducido a `WHTV` para cumplir el límite de 12 caracteres de Microsoft Edge Add-ons.
- CSS refactorizado a tokens de tema (superficies, campos, sidebar, boot, scrollbars, números de episodio) para soportar claro/oscuro sin duplicar reglas; gráficos sobre imagen (badges, barras de progreso, flechas) usan colores fijos para mantener contraste.
- Versión del proyecto actualizada a `1.1.0` en `package.json`, `extension/manifest.json` y `src/meta.txt`.

## [1.0.0] - 2026-12-19

### Added

- Interfaz alternativa "Warhammer TV Facelift" para `warhammertv.com` como extensión local de Edge (Manifest V3) y como userscript para Tampermonkey/Violentmonkey.
- Inicio con hero "Continuar viendo", Mi lista, Nuevos estrenos, Top 10 de la semana, Exclusivos Warhammer+, Animaciones originales, Episodios de animación, Charlas y programas, Gratis para todos y Tráilers cinematográficos.
- Catálogo sincronizado desde la API interna del sitio: 48 fichas semilla, 46 series con episodios (869 episodios, 72 temporadas con contenido) organizadas en 6 categorías.
- Búsqueda instantánea local de series y episodios (atajo `/`), filtros por categoría/título y ordenación A–Z, por año y por número de episodios.
- Fichas de serie con póster, fondo, sinopsis, metadatos, pestañas de temporada y lista de episodios con miniatura, duración, edad, descripción y progreso.
- "Continuar viendo" y "Mi lista" usando bookmarks y favoritos reales de la cuenta; botón "Reanudar" que abre el reproductor oficial en el punto guardado.
- Caché local del catálogo en IndexedDB (`whtvfx-db`), refresco automático en segundo plano y botón "Actualizar catálogo".
- Ayudante en `/player` (reproductor oficial intacto): botones flotantes "Biblioteca" y "Episodios".
- Vuelta a la web original desde la interfaz ("Ver la web original") y botón "Activar Facelift" en la web nativa.
- Paquete de publicación para Microsoft Edge Add-ons: `dist/whtv-facelift-extension-1.0.0.zip`, iconos 16/48/128, logo 300×300, capturas 1280×800, `PRIVACY.md`, textos para Partner Center y notas de certificación.
- Scripts `build.mjs`, `tools/dev-server.mjs`, `tools/package-extension.sh` y `tools/make_icon.py`; documentación en `README.md`.

### Security

- La extensión no recopila ni transmite datos al desarrollador: sin analítica, anuncios, rastreadores ni código remoto; todas las peticiones son same-origin a `warhammertv.com` con la sesión del usuario y la caché es local.
