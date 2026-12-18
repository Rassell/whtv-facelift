# Warhammer TV Facelift

Una interfaz alternativa, limpia y ordenada para **Warhammer TV** (`warhammertv.com`).
Se instala en Edge como extensión local (o como userscript en Tampermonkey) y sustituye la UI
original por una biblioteca tipo plataforma de streaming moderna: catálogo completo, búsqueda,
categorías, fichas de serie, temporadas, episodios, progreso y "Continuar viendo".

**No descarga vídeos ni toca el reproductor oficial**: usa tu sesión ya iniciada de Warhammer TV
y abre el player original de la web para reproducir. Los datos se leen de la propia API interna
del sitio y se cachean en tu navegador (IndexedDB).

![Inicio](preview/home.jpg)

| Series | Ficha de serie |
| --- | --- |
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
├── extension/                 # Extensión Edge lista para "Cargar descomprimida"
│   ├── manifest.json          # MV3, content script en document_start (world: MAIN)
│   ├── content.js             # Generado por build.mjs (código + estilos)
│   └── icons/                 # icon16/48/128.png
├── dist/
│   └── whtv-facelift.user.js  # Userscript autocontenido (Tampermonkey/Violentmonkey)
├── src/
│   ├── meta.txt               # Cabecera ==UserScript==
│   ├── styles.css             # Diseño (se inyecta en un Shadow DOM aislado)
│   └── app.js                 # Lógica: sync, catálogo, router por hash, vistas, player helper
├── tools/
│   ├── dev-server.mjs         # Servidor estático local con CORS (puerto 8787)
│   └── make_icon.py           # Genera los iconos PNG (stdlib, supersampling)
├── preview/                   # Capturas de la interfaz
├── build.mjs                  # Genera dist/whtv-facelift.user.js y extension/content.js
└── README.md
```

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

```bash
cd ~/Documents/programacion/GitHub/whtv-facelift
node build.mjs                 # reconstruye dist/ y extension/content.js
node --check dist/whtv-facelift.user.js
node tools/dev-server.mjs 8787 # servidor local (http://127.0.0.1:8787)
python3 tools/make_icon.py     # regenera iconos
```

- No hay dependencias npm: todo es JS/CSS plano y Node solo se usa para concatenar y servir.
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
