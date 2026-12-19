# WHTV Facelift

**WHTV Facelift** es una interfaz alternativa, limpia y ordenada para **Warhammer TV**
(`warhammertv.com`), pensada para suscriptores del servicio. Se instala en Edge como extensión
local (o como userscript en Tampermonkey) y sustituye la UI original por una biblioteca tipo
plataforma de streaming moderna: catálogo completo, búsqueda, categorías, fichas de serie,
temporadas, episodios, progreso y "Continuar viendo".

- **Web del proyecto**: https://rassell.github.io/whtv-facelift/
- **Política de privacidad**: https://rassell.github.io/whtv-facelift/privacy.html

> **Aviso legal**: WHTV Facelift es un proyecto personal **no oficial** y no está afiliado,
> patrocinado, respaldado ni asociado con Games Workshop Ltd. ni con Warhammer TV. "Warhammer",
> "Warhammer TV", "Warhammer+" y sus logotipos son marcas de Games Workshop Ltd. Este proyecto no
> descarga contenido ni elude la suscripción, el DRM ni el reproductor oficial.

**No descarga vídeos ni toca el reproductor oficial**: usa tu sesión ya iniciada de Warhammer TV
y abre el player original de la web para reproducir. Los datos se leen de la propia API interna
del sitio y se cachean en tu navegador (IndexedDB).

![Inicio](preview/home.jpg)

| Series                       | Ficha de serie             |
| ---------------------------- | -------------------------- |
| ![Series](preview/shows.jpg) | ![Ficha](preview/show.jpg) |

![Búsqueda](preview/search.jpg)

## Qué hace

- **Inicio**: hero con "Continuar viendo" (progreso y episodio exacto), filas de Continuar viendo,
  Mi lista, Nuevos estrenos, Top 10 de la semana, Exclusivos Warhammer+, Animaciones originales,
  Episodios de animación, Charlas y programas, Gratis para todos y Tráilers cinematográficos.
- **Catálogo completo indexado**: 46 series con episodios y 869 episodios (72 temporadas con contenido).
  Las 2 fichas de la web que ahora mismo no tienen episodios en la API se ocultan automáticamente.
- **Series**: filtro por categoría (Animaciones, Pintura y modelismo, Batallas y partidas,
  Lore y libros, Charlas y programas, Bandas sonoras), orden A–Z / más recientes / más episodios
  y filtro por título.
- **Búsqueda instantánea local** de series y episodios (atajo `/` para enfocar; `Enter` abre la
  primera serie; `Esc` limpia).
- **Ficha de serie**: sinopsis, año, edad, nº de temporadas/episodios, póster, fondo, botón
  "Reanudar T·E" o "Reproducir", pestañas de temporada, lista de episodios con miniatura,
  duración, edad, descripción, progreso ("En curso · 84%", "Visto") y fila "Más de <categoría>".
- **Continuar viendo / Mi lista**: lee tus bookmarks y favoritos reales de Warhammer TV.
  "Reanudar" abre el reproductor oficial en el punto guardado.
- **Reproductor**: se mantiene el original; solo se añaden dos botones flotantes discretos,
  "Biblioteca" y "Episodios" (este último si el episodio está en el catálogo en caché).
- **Idioma y tema (Ajustes ⚙)**: interfaz disponible en **Español** y **English**. Al abrirse
  detecta el idioma del navegador (`navigator.languages`); se puede cambiar al vuelo desde el menú
  de ajustes de la barra superior y la elección se guarda en `localStorage` (el ayudante del
  reproductor usa el idioma guardado). El tema se puede fijar en **Sistema / Oscuro / Claro**,
  también persistido: en modo Sistema sigue `prefers-color-scheme` en vivo.
- **Caché local**: el catálogo (~1,5 MB) se guarda en IndexedDB. Primera sincronización ≈ 6 s
  (se muestra pantalla de carga con progreso); después la app abre al instante y se refresca
  sola en segundo plano. Botón "Actualizar catálogo" para forzar recarga completa.
- **Vuelta a la web original**: enlace "Ver la web original" en la barra lateral. En la web
  nativa aparece un botón flotante "Activar Facelift" para volver.

## Qué NO hace

- No descarga vídeos ni salta DRM, paywall o límites de suscripción. El playback siempre pasa por
  el reproductor oficial de Warhammer TV con tu sesión.
- No manda datos a servidores propios: todo corre en tu navegador y las peticiones van a
  `warhammertv.com` (proxy interno `/api/client-feed`).
- No toca ajustes de cuenta, suscripción, favoritos ni progreso salvo lo que hace el propio
  reproductor oficial al ver un episodio.

## Instalación

### Opción A (recomendada): extensión local de Edge

1. Abre Edge y ve a `edge://extensions`.
2. Activa **Modo de desarrollador** (interruptor de la izquierda).
3. Pulsa **Cargar descomprimida** y elige la carpeta:
   `~/Documents/programacion/GitHub/whtv-facelift/extension`
4. Recarga `https://warhammertv.com/` (o abre una pestaña nueva).
5. Verás la interfaz nueva. Si quieres desactivarla, apaga la extensión en `edge://extensions`
   o pulsa "Ver la web original" dentro de la app.

> Es una extensión desempaquetada de desarrollo: Edge puede mostrar el aviso habitual de
> "extensiones en modo desarrollador" al arrancar. Es normal y no afecta al funcionamiento.
> La extensión no pide permisos extra: solo se ejecuta en `warhammertv.com`.

### Opción B: Tampermonkey / Violentmonkey

1. Instala **Tampermonkey** (o Violentmonkey) desde las extensiones de Edge. Si Edge muestra un
   aviso, activa "Permitir scripts de usuario" en los detalles de la extensión.
2. Sirve el archivo en local y ábrelo en Edge:
   ```bash
   cd ~/Documents/programacion/GitHub/whtv-facelift
   node tools/dev-server.mjs 8787
   ```
   Abre `http://127.0.0.1:8787/dist/whtv-facelift.user.js` → Tampermonkey mostrará la pantalla
   de instalación → **Instalar**.
   (Alternativa: crea un script nuevo en el panel de Tampermonkey y pega el contenido de
   `dist/whtv-facelift.user.js`.)
3. Recarga `https://warhammertv.com/`.

La extensión y el userscript hacen exactamente lo mismo; instala solo uno de los dos
(el código detecta si ya hay otra instancia activa).

## Uso

- **Navegación**: barra lateral (Inicio, Series, Continuar viendo, Mi lista y las 6 categorías).
  En pantallas estrechas se convierte en menú lateral desplegable.
- **Buscar**: escribe en la barra superior (o pulsa `/`). Resultados separados en Series y
  Episodios; `Enter` abre la primera serie; `Esc` sale de la búsqueda.
- **Ver algo**: pulsa una serie para abrir su ficha; el botón dorado reproduce o reanuda.
  Dentro de la ficha, las pestañas de temporada cambian sin perder el scroll.
- **Reanudar**: en Inicio, las tarjetas de "Continuar viendo" y el botón del hero abren el
  episodio en el reproductor oficial en el minuto guardado.
- **Actualizar catálogo**: botón de la barra lateral; vuelve a leer playlists, progreso,
  favoritos y todas las series/episodios (~6–8 s con progreso en directo).
- **Volver a la web original**: enlace inferior de la barra lateral. En la web nativa aparece
  "Activar Facelift" abajo a la derecha para regresar.

## Estructura del proyecto

```text
whtv-facelift/
├── .husky/                    # Hooks de git (pre-commit y commit-msg)
├── .editorconfig              # Estilo de edición común (UTF-8, LF, 2 espacios)
├── .nvmrc / .node-version     # Node fijado (22.19.0)
├── .npmrc                     # engine-strict, save-exact, fund=false
├── .prettierrc.json           # Formato de código (Prettier)
├── .prettierignore
├── .stylelintrc.json          # Reglas de CSS (Stylelint)
├── .stylelintignore
├── .commitlintrc.json         # Conventional Commits (Commitlint)
├── .lintstagedrc.json         # Comprobaciones de archivos en staging
├── .gitmessage                # Plantilla de mensaje de commit
├── .gitattributes
├── eslint.config.js           # ESLint flat config
├── package.json / package-lock.json
├── CONTRIBUTING.md            # Guía de entorno, estilo, commits y changelog
├── CHANGELOG.md               # Keep a Changelog + SemVer
├── extension/                 # Extensión Edge lista para "Cargar descomprimida"
│   ├── manifest.json          # MV3, content script en document_start (world: MAIN)
│   ├── content.js             # Generado por build.mjs (código + estilos)
│   └── icons/                 # icon16/48/128.png
├── dist/
│   ├── whtv-facelift.user.js  # Userscript autocontenido (Tampermonkey/Violentmonkey)
│   └── whtv-facelift-extension-<version>.zip  # Paquete para la tienda (manifest en la raíz)
├── src/
│   ├── meta.txt               # Cabecera ==UserScript==
│   ├── styles.css             # Diseño (se inyecta en un Shadow DOM aislado)
│   └── app.js                 # Lógica: sync, catálogo, router por hash, vistas, player helper
├── tools/
│   ├── dev-server.mjs         # Servidor estático local con CORS (puerto 8787)
│   ├── make_icon.py           # Genera iconos PNG e icono de tienda 300×300
│   └── package-extension.sh   # Reconstruye y empaqueta el zip de la tienda
├── store/
│   ├── partner-center.md      # Textos y respuestas listas para Partner Center
│   ├── screenshots/           # Capturas 1280×800 para el listado
│   └── assets/logo-300.png    # Logo 300×300 para el listado
├── docs/                      # Web pública (GitHub Pages): index.html, privacy.html y assets
├── preview/                   # Capturas de la interfaz (uso interno)
├── PRIVACY.md                 # Fuente de la política de privacidad (publicada en docs/privacy.html)
├── build.mjs                  # Genera dist/whtv-facelift.user.js y extension/content.js
└── README.md
```

## Publicación en la tienda (Microsoft Edge Add-ons)

**Estado:** versión `1.0.0` **en revisión** en Microsoft Edge Add-ons con visibilidad `Hidden` desde
el 19 de diciembre de 2026 (Store ID `0RDCKCM94TFQ`, CRX ID `hfkmihajkdkoeopmojidehciihpdbnpp`;
publisher `RassellDev`). Cuando pase la certificación, la URL de la ficha aparecerá en Partner
Center y se añadirá aquí.

La versión **1.1.0** (interfaz multiidioma Español/English y temas Sistema/Oscuro/Claro) ya está
construida en `dist/whtv-facelift-extension-1.1.0.zip`; se enviará como actualización cuando termine
la revisión de la 1.0.0.

Guía detallada y textos listos para copiar/pegar: [`store/partner-center.md`](store/partner-center.md).

Resumen:

1. **Cuenta de desarrollador**: entra en
   [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/public/login) con una
   cuenta Microsoft (o GitHub) y regístrate en el programa Microsoft Edge. Es gratis.
2. **Paquete**: `npm run package` (o `bash tools/package-extension.sh`) genera
   `dist/whtv-facelift-extension-1.1.0.zip` con `manifest.json` en la raíz. La descripción del
   manifest está limitada a 132 caracteres para que pase la validación de la tienda.
3. **Política de privacidad**: ya está publicada en
   https://rassell.github.io/whtv-facelift/privacy.html (fuente: `PRIVACY.md`); pégala en
   Partner Center.
4. **Crear extensión** en Partner Center → subir el zip → rellenar Availability (se recomienda
   `Hidden` al principio), Properties, Privacy (single purpose, justificación del content script,
   "no remote code", data usage) y Store listing (descripción ≥250 caracteres, logo 300×300,
   capturas 1280×800, hasta 7 términos de búsqueda).
5. **Notas para certificación** (incluidas en `store/partner-center.md`): explica cómo probar la
   extensión sin cuenta (catálogo, búsqueda, filas "Gratis para todos", reproductor oficial) y
   por qué las funciones de cuenta (Continuar viendo / Mi lista / contenido premium) requieren
   una suscripción real de Warhammer TV.
6. **Enviar** y esperar la certificación (hasta 7 días laborables). Para actualizar: sube
   `version` en `extension/manifest.json`, ejecuta `tools/package-extension.sh` y sube el zip.

> Aviso: "Warhammer TV" y el arte del catálogo son marcas/contenido de Games Workshop. La
> política 2.2 de Edge Add-ons exige contenido propio o licenciado; revisa las recomendaciones
> de `store/partner-center.md` (nombre neutro, visibilidad `Hidden`, descargo de no afiliación)
> antes de publicar en modo público.

## Cómo funciona por dentro

- **Rutas**: la app intercepta `/`, `/series/<id>`, `/search` y "My Selection"
  (`/player` se deja intacto). Las rutas propias usan hash (`/#/home`, `/#/shows`,
  `/#/show/<id>?t=<temporada>`, `/#/search?q=...`, `/#/list`, `/#/continue`) para no recargar
  ni chocar con el router de React de la web.
- **API utilizada** (siempre a través del proxy same-origin que ya usa la web):
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/assets/<id>?overrideType=video`
    → metadatos de serie y lista de temporadas.
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/series/<id>/episodes?seasonNum=<n>&layout_id=363&loadPlaylist=true&include_total=true&limit=100`
    → episodios de cada temporada (título, sinopsis, duración, edad, miniatura, `_webLink` al player).
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/filtered-playlists/<id>/assets?...`
    → filas destacadas (4, 51, 6, 34, 43, 13, 19, 20).
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/user-data/bookmarks?...` y
    `.../user-data/favorites?...` → Continuar viendo y Mi lista.
- **Sincronización**: 48 fichas semilla (descubiertas navegando el catálogo) + lo que aparezca
  en playlists, favoritos y bookmarks. Se descargan en paralelo (6 workers) y se guardan en
  IndexedDB (`whtvfx-db` → `kv/catalog`). El catálogo se refresca en segundo plano si tiene más
  de 3 min (playlists/usuario) o si alguna serie supera 24 h; "Actualizar catálogo" fuerza todo.
- **Progreso**: se mapea por `id` de episodio con los bookmarks de la cuenta; por eso los
  episodios muestran porcentaje aunque el bookmark solo traiga el id del episodio.
- **Aislamiento**: la UI vive en un Shadow DOM (`#whtvfx-host`) con CSS propio; se oculta el
  contenido nativo por CSS y se bloquea el scroll del body. La web original sigue cargando
  detrás (invisible) para no romper cookies/sesión.
- **Reproductor**: los enlaces `_webLink` son exactamente los que usa la web nativa
  (`/player?self-link=...video-preload...&screen-id=...`). El helper de `/player` solo añade
  botones fijos que se autoocultan.

## Desarrollo

Requisitos: **Node 22.19.0** y **npm 10.9.3** (fijados en `.nvmrc`, `.node-version`, `package.json`
y `.npmrc`). La guía completa de entorno, estilo, commits y changelog está en
[`CONTRIBUTING.md`](CONTRIBUTING.md).

```bash
cd ~/Documents/programacion/GitHub/whtv-facelift
nvm use                        # Node 22.19.0
npm ci                         # instala devDependencies y activa los hooks de Husky
npm run dev                    # servidor local (http://127.0.0.1:8787)
npm run build                  # reconstruye dist/ y extension/content.js
npm run package                # build + zip de la tienda
npm run check                  # ESLint + Stylelint + Prettier + node --check
npm run fix                    # arreglos automáticos de estilo
python3 tools/make_icon.py     # regenera iconos PNG y logo 300×300
```

- **Tooling y estilo**: Prettier (`.prettierrc.json`), ESLint (`eslint.config.js`, flat config),
  Stylelint (`.stylelintrc.json`), EditorConfig (`.editorconfig`) y `.gitattributes`.
- **Commits estructurados (forzados)**: Conventional Commits con Commitlint (`.commitlintrc.json`)
  - Husky (`.husky/commit-msg` rechaza cabeceras inválidas) + lint-staged
    (`.husky/pre-commit` pasa ESLint, Stylelint y Prettier a los archivos en staging). Plantilla de
    mensaje opcional: `git config commit.template .gitmessage`.
- **Changelog y versionado**: [`CHANGELOG.md`](CHANGELOG.md) sigue Keep a Changelog + SemVer. Anota
  los cambios en `[Unreleased]`; al publicar una versión actualiza también la versión en
  `package.json`, `extension/manifest.json` y `src/meta.txt`, y regenera con `npm run package`.
- **Generados**: no edites a mano `dist/**` ni `extension/content.js`; se reconstruyen con
  `npm run build` o `npm run package` y se commitean junto a `src/`.
- Para probar sin instalar: abre `warhammertv.com` en Edge, abre DevTools → Console y pega el
  contenido completo de `dist/whtv-facelift.user.js`. El script se puede reinyectar varias veces
  (se limpia solo con `window.__whtvfxTeardown`).
- Endpoints y datos de la web pueden cambiar sin aviso; si Warhammer TV renombra una playlist o
  cambia el formato de `_webLink`, habrá que ajustar `src/app.js`. El catálogo semilla está en
  `SEED_SERIES` y las categorías en `SERIES_CATEGORY`.

## Notas y limitaciones conocidas

- Algunos pósters originales ya traen su propio banner ("EXCLUSIVE", "GRATIS") integrado en la
  imagen; se muestran tal cual.
- "Battle Report ...Report?" y "Blacktalon Original Score" existen como fichas en la web pero su
  API no devuelve episodios; se ocultan del catálogo hasta que tengan contenido.
- "Continuar viendo" depende de lo que Warhammer TV devuelva en `bookmarks`; tras terminar un
  episodio puede tardar unos minutos en reflejarse (el reproductor oficial actualiza el progreso
  y la app lo lee en la siguiente sincronización).
- La app no implementa añadir/quitar favoritos; "Mi lista" muestra los favoritos que ya tengas
  marcados en Warhammer TV.
- Proyecto personal/local, sin relación con Games Workshop. Úsalo solo con tu suscripción y bajo
  los términos de Warhammer TV.
