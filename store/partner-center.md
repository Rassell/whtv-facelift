# Ficha para Microsoft Edge Add-ons (Partner Center)

Material listo para copiar/pegar en Partner Center. Ajusta lo que quieras antes de enviar.

## Estado del envío (19 dic 2026)

- **Versión live:** `1.1.1` (comprobado en el endpoint público de detalles de Edge Add-ons; sustituye a `1.0.0`). La búsqueda pública de Edge Add-ons todavía no devuelve la ficha al buscar «whtv facelift»; el enlace directo sí funciona. Revisar **Availability** en Partner Center si se quiere que aparezca en búsquedas.
- **URL de la ficha:** https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp
- **Store ID:** `0RDCKCM94TFQ` · **CRX ID:** `hfkmihajkdkoeopmojidehciihpdbnpp` · **Product ID:** `d0acee2e-d66b-4536-8e8d-3556abb5af4b`.
- **Publisher display name:** `RassellDev` (cuenta individual, España; el nombre `Rassell` no estaba disponible).
- **Datos del envío inicial:** paquete `whtv-facelift-extension-1.0.0.zip` verificado sin avisos; descripción y logo en English (US), 5 capturas 1280×800, 7 términos de búsqueda (`whtv`, `library`, `catalog`, `episodes`, `progress`, `player`, `search`); Privacy sin checkboxes de datos (no se recogen), las 3 certificaciones marcadas y URL de privacidad publicada; notas de certificación (1817/2000) explicando prueba sin cuenta y funciones premium.
- **Actualizaciones automatizadas (GitHub Actions + release-please):** Publish API activada en Partner Center; secretos del repositorio `EDGE_CLIENT_ID`, `EDGE_API_KEY` y `EDGE_PRODUCT_ID` configurados. El workflow `Release` (`.github/workflows/release.yml`) se ejecuta al empujar a `main`: release-please abre/actualiza una Release PR con el bump de versión (`package.json`, `package-lock.json` y `extension/manifest.json` vía `extra-files`) y el CHANGELOG generado desde Conventional Commits. Al mergear esa PR se crea el tag `vX.Y.Z` y el GitHub Release; el mismo workflow construye el zip y el userscript, los adjunta al release y llama a `Publish Edge Add-on` (`.github/workflows/publish-edge.yml`), que sube el paquete y lo envía a certificación con `tools/publish-edge.mjs` (Publish API v1.1 con API key). Los artefactos generados (`dist/` y `extension/content.js`) ya no se commitean: se construyen en CI/release. También se puede lanzar `Publish Edge Add-on` a mano con `workflow_dispatch` indicando el tag.
- **Versión 1.1.1:** publicada como GitHub Release `v1.1.1` (zip + userscript) y enviada el 19 de diciembre de 2026 (sustituye al envío `1.1.0` que estaba en revisión). Incluye el fix de montaje de la UI tras la hidratación de React y el seguimiento de rutas SPA (`/oauth` → `/#/home` tras iniciar sesión). Ya está **live** en la tienda (el endpoint público sirve `1.1.1`).
- **Versión 1.1.0:** multiidioma (Español/English, detección del idioma del navegador y selector en Ajustes) y tema Sistema/Oscuro/Claro. Enviada a revisión el 19 dic 2026 con visibilidad **Public** (se canceló el envío previo con visibilidad Hidden y se reenvió el borrador con Public); reemplazada en revisión por la 1.1.1.
- **Siguientes pasos:** el workflow programado `Store status` (`.github/workflows/store-status.yml`, cada 6 horas) comprueba las versiones publicadas en Edge y Chrome con `tools/store-status.mjs`, actualiza `store/status.json`, README y la web, y hace commit/push + deploy cuando cambian. Para futuras versiones: mergear cambios con Conventional Commits en `main` (`feat:` minor, `fix:` patch, breaking major), revisar y mergear la Release PR de release-please; el resto (tag, GitHub Release, assets y envío a Edge) es automático. Para forzar una versión concreta: commit vacío con footer `Release-As: x.y.z`.

## Antes de enviar: marca y visibilidad

El nombre del proyecto está estandarizado como **WHTV Facelift** (`name` del manifest) con
`short_name` `WHTV` (Edge limita `short_name` a 12 caracteres), un nombre neutro que no incluye la
marca "Warhammer". Aun así, la descripción y las capturas mencionan y muestran Warhammer TV y su
catálogo, que son contenido y marcas de Games Workshop. La política 2.2 de Edge Add-ons exige que
los nombres, logos y contenido del listado sean propios o estén licenciados, y la 1.1.2 prohíbe
sugerir representación de otra entidad sin permiso.

Recomendaciones para reducir riesgo de rechazo o de retirada por parte de Games Workshop:

- Publicar como **Hidden** (no listado públicamente, solo accesible por enlace) en lugar de
  Public, al menos al principio.
- Mantener el descargo "Proyecto no oficial, no afiliado a Games Workshop" en la descripción del
  listado (ya incluido abajo) y en la web del proyecto.
- Usar el logo neutro actual (monograma "W") y no incluir arte oficial en tiles promocionales.
- Las capturas muestran la interfaz de la extensión sobre `warhammertv.com` con pósters del
  catálogo; son necesarias para describir la funcionalidad.
- En caso de reclamación de Games Workshop, retirar la extensión de la tienda y el repositorio.

## Datos de la ficha (español)

- **Nombre de la extensión (manifest):** `WHTV Facelift` · `short_name`: `WHTV` (límite de Edge: 12 caracteres)
- **Descripción corta (manifest, 131/132 car.):**
  `Biblioteca ordenada para warhammertv.com: catálogo, búsqueda, series, episodios y progreso. Usa tu sesión y el reproductor oficial.`
- **Idioma:** Español (es-ES). Opcional: añadir English (en-US) con la sección English de abajo.
- **Categoría sugerida:** Entretenimiento (o Productividad si no está disponible).
- **Contenido para adultos / Mature content:** Sí (casilla marcada en Partner Center). La extensión
  es una interfaz, pero muestra el catálogo y enlaces a contenido de Warhammer TV con
  clasificaciones MA15+/M (violencia fantástica, etc.); se marcó «This item contains content that
  might not be suitable for all ages» por coherencia con la política 2.12.
- **Sitio web:** `https://rassell.github.io/whtv-facelift/` · **Soporte:** `sordesos@gmail.com`
- **Términos de búsqueda (máx. 7 términos, máx. 21 palabras, cada uno ≤ 30 car.):**
  `whtv`, `biblioteca`, `catálogo`, `episodios`, `progreso`, `reproductor`, `búsqueda`
- **Logo (300×300):** `store/assets/logo-300.png`
- **Capturas (1280×800):** `store/screenshots/01-inicio.png`, `02-series.png`, `03-ficha.png`,
  `04-busqueda.png` (máx. 6; opcional subir también `05-continuar.png`)
- **URL de política de privacidad:** `https://rassell.github.io/whtv-facelift/privacy.html`

### Descripción larga (ES) — mínimo 250 caracteres

```text
WHTV Facelift es una interfaz alternativa y no oficial para suscriptores de Warhammer TV. Convierte warhammertv.com en una biblioteca ordenada y fácil de usar, manteniendo tu sesión y el reproductor oficial de Warhammer TV.

¿Qué puedes hacer?
• Inicio tipo plataforma de streaming: Continúa viendo, Mi lista, Nuevos estrenos, Top 10 de la semana, Exclusivos Warhammer+, Animaciones originales, Episodios de animación, Charlas y programas, Gratis para todos y Tráilers.
• Catálogo completo indexado y ordenado en 6 categorías: Animaciones, Pintura y modelismo, Batallas y partidas, Lore y libros, Charlas y programas y Bandas sonoras.
• Búsqueda instantánea de series y episodios (pulsa "/" para buscar).
• Fichas de serie con póster, sinopsis, año, clasificación por edad, pestañas de temporada y lista de episodios con miniatura, duración, descripción y progreso.
• Retoma lo que estabas viendo: "Continuar viendo" y "Mi lista" leen tu progreso y tus favoritos reales de Warhammer TV y abren el reproductor oficial en el punto guardado.
• En el reproductor oficial se añaden solo dos botones discretos: "Biblioteca" y "Episodios".
• Interfaz en español e inglés (detecta el idioma del navegador y se puede cambiar en Ajustes) y tema claro, oscuro o del sistema.

Qué NO hace:
• No descarga vídeos ni elude el sistema de suscripción, DRM o paywall. Para ver contenido premium necesitas tu propia suscripción activa de Warhammer TV.
• No recopila, transmite ni vende datos personales. No hay anuncios, analítica ni rastreadores.
• No modifica tu cuenta, tus favoritos ni tu suscripción.

La extensión solo actúa en warhammertv.com, lee el catálogo y tus datos de usuario directamente de la propia web con tu sesión (igual que la web original) y guarda una caché local en tu navegador para abrir al instante. La primera sincronización tarda unos segundos.

Proyecto personal no oficial. No está afiliado, patrocinado ni respaldado por Games Workshop. "Warhammer", "Warhammer TV" y sus logotipos son marcas de sus respectivos propietarios.
```

### English listing (optional, for en-US)

**Short description (manifest, 129/132 chars):**
`Organized library UI for warhammertv.com: catalog, search, series, episodes and progress. Keeps your session and official player.`

**Long description (EN):**

```text
WHTV Facelift is an unofficial companion interface for Warhammer TV subscribers. It turns warhammertv.com into a clean, organized streaming-style library while keeping your existing session and the official Warhammer TV player.

What you can do:
• Home with Continue watching, My list, New releases, Top 10, Exclusive Warhammer+ shows, Original animations, Animation episodes, Talk shows, Free to watch and Trailers.
• The whole catalog organized in 6 categories: Animation, Painting & hobby, Battles & tabletop, Lore & books, Talk shows and Soundtracks.
• Instant search across series and episodes (press "/").
• Rich series pages with poster, synopsis, year, age rating, season tabs and episode lists with thumbnails, duration, description and progress.
• Pick up where you left off: Continue watching and My list read your real Warhammer TV progress and favorites, and resume in the official player at the saved position.
• On the official player, two discreet buttons are added: Library and Episodes.
• Interface in Spanish and English (auto-detects the browser language and can be switched in Settings) and light, dark or system theme.

What it does NOT do:
• It does not download videos or bypass the subscription, DRM or paywall. Premium playback requires your own active Warhammer TV subscription.
• It does not collect, transmit or sell personal data. No ads, analytics or trackers.
• It does not change your account, favorites or subscription.

The extension only runs on warhammertv.com, reads the catalog and your user data directly from the site using your existing session (just like the original site), and caches the catalog locally in your browser for instant loading.

Unofficial personal project. Not affiliated with, sponsored or endorsed by Games Workshop. Warhammer, Warhammer TV and their logos are trademarks of their respective owners.
```

## Privacidad (página Privacy de Partner Center)

- **Single Purpose (EN):**
  `Provide an alternative, organized library interface for Warhammer TV (catalog browsing by category, search, series pages with seasons and episodes, and shortcuts for the user's own Continue Watching and favorites) while keeping Warhammer TV's official session and video player.`
- **Permission justification:** la extensión no declara `permissions` ni `host_permissions`; solo
  un content script con `matches` en `https://warhammertv.com/*` y `https://www.warhammertv.com/*`.
  Justificación: `Required to run the replacement UI on Warhammer TV, read its public catalog and the user's own watch progress and favorites through the site's same-origin API, and open the official player. No other websites are accessed.`
- **Are you using remote code?** `No, I am not using remote code.` (todo el JS va en
  `content.js`; las peticiones de datos al sitio no son código remoto).
- **Data usage:** la extensión no envía datos al desarrollador; todo el procesamiento es local.
  Si Partner Center obliga a declarar categorías de datos a las que accede, las más honestas son
  contenido del sitio / actividad del usuario / información de autenticación (solo para las
  peticiones same-origin con la sesión del usuario), dejando claro en la política que **no se
  recopilan ni transmiten**. Certifica las casillas de no venta/transferencia y uso limitado.
- **Privacy policy URL:** `https://rassell.github.io/whtv-facelift/privacy.html`

## Availability

- **Visibility:** `Hidden` (recomendado inicialmente; no aparece en búsquedas, solo por enlace)
  o `Public`.
- **Markets:** todos (o España y mercados donde opere Warhammer TV).

## Packages

- El workflow de release genera y sube automáticamente `dist/whtv-facelift-extension-<version>.zip`
  (con `manifest.json` en la raíz, `content.js` e `icons/`) mediante la Publish API.
- Para una subida manual: actualizar `version` en `extension/manifest.json`, reconstruir con
  `npm run package` y subir el zip nuevo en Partner Center. La versión anterior se sustituye.
- La API key de Publish API solo se muestra una vez al crearla; si se pierde o caduca, regenerar
  una en Partner Center → Publish API y actualizar el secreto `EDGE_API_KEY` en GitHub.

## Notes for certification (EN — puede ir en inglés)

```text
WHTV Facelift is an unofficial UI layer for https://warhammertv.com. It does not bypass the site's subscription, authentication, DRM or player; it only reorganizes catalog browsing with the site's own same-origin API and existing session cookies.

How to test (no account needed for most features):
1. Open https://warhammertv.com/ in Microsoft Edge; the extension replaces the page with its library UI. No login is needed for the public catalog.
2. Browse "Series" (46 series / 869 episodes), use category filters and search (press "/" or use the top bar, e.g. "astartes").
3. Open a series page, switch season tabs and inspect episodes.
4. For playback, use the "Gratis para todos" (Free to watch) row on Home or a free episode: it opens the official Warhammer TV player. On the player page the extension only adds two floating buttons ("Biblioteca" / "Episodios").
5. "Ver la web original" (sidebar, bottom) returns to the original site; the "Activar Facelift" button brings the extension UI back.

Account features:
- "Continuar viendo" and "Mi lista" read the user's own progress and favorites via the site's user-data endpoints with the existing session; they stay empty when logged out.
- Premium playback and account features require an active subscription. We cannot share a paid test account; the extension never bypasses login or paywall. All catalog browsing, search, filters, series pages and free playback can be tested without credentials.

Other details:
- No remote code: all JavaScript is in content.js. No analytics, ads or trackers.
- No data is sent to the developer; processing and caching happen locally in the browser.
- Only runs on https://warhammertv.com/* (content script matches).
- Single purpose: alternative library UI for Warhammer TV.
- Unofficial personal project, not affiliated with or endorsed by Games Workshop. Warhammer and Warhammer TV are trademarks of their respective owners.
```

## Lista de comprobación final

- [x] Cuenta de Partner Center (Microsoft Edge program) verificada — gratis.
- [x] Política de privacidad publicada en `https://rassell.github.io/whtv-facelift/privacy.html` y puesta en Partner Center.
- [x] `dist/whtv-facelift-extension-1.1.1.zip` generado y enviado automáticamente con el tag `v1.1.1` (sustituye al envío 1.1.0).
- [x] Logo 300×300 y capturas 1280×800 subidos.
- [x] Descripción ES (≥250 caracteres) y short description del manifest (≤132) revisadas.
- [x] Notas para certificación rellenadas (test sin cuenta + explicación de cuenta premium).
- [x] Actualización `1.1.1` publicada (live) en Edge Add-ons; comprobar en Partner Center la visibilidad si se quiere que aparezca en la búsqueda pública (la ficha sigue accesible por enlace directo).
