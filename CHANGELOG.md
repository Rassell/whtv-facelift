# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

### Added

- Estandarización del entorno Node/npm y del estilo de código: `.nvmrc`, `.node-version`, `.npmrc`, `.editorconfig`, `.gitattributes` y `package.json` con scripts y versiones fijadas.
- Configuración de Prettier, ESLint y Stylelint para formatear y validar JS, CSS, JSON y Markdown.
- Commits convencionales forzados con Commitlint, Husky y lint-staged; plantilla de mensaje `.gitmessage` y guía `CONTRIBUTING.md`.
- `CHANGELOG.md` siguiendo Keep a Changelog.
- Página web pública del proyecto en GitHub Pages (`docs/`) con presentación, funcionalidades, instalación, privacidad y aviso legal de no afiliación con Games Workshop / Warhammer TV.
- Repositorio hecho público y enlazado desde `package.json` y la documentación.
- Envío de la versión `1.0.0` a Microsoft Edge Add-ons con visibilidad `Hidden` (en revisión desde el 19 de diciembre de 2026; Store ID `0RDCKCM94TFQ`, CRX ID `hfkmihajkdkoeopmojidehciihpdbnpp`, publisher `RassellDev`).

### Changed

- Nombre del proyecto estandarizado a **WHTV Facelift** en el manifest de la extensión, el userscript, la interfaz, el empaquetado y la documentación; se mantiene el slug `whtv-facelift`.
- Descripción de la extensión y del userscript orientada al dominio `warhammertv.com` para evitar el uso de la marca en el nombre y en la descripción corta.
- `short_name` del manifest reducido a `WHTV` para cumplir el límite de 12 caracteres de Microsoft Edge Add-ons.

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
