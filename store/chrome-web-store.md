# Publicación en Chrome Web Store

Guía para la publicación en Chrome Web Store. La API v2 **no permite crear el primer ítem** ni
cambiar la visibilidad: hay que crear la ficha una vez en la Developer Dashboard (el navegador
también bloquea la automatización de las páginas de `chrome.google.com/webstore`). A partir de
ahí, las actualizaciones se publican automáticamente desde GitHub Actions.

## Estado (19 dic 2026)

- **Estado:** **En revisión** — versión `1.1.1` subida y enviada a revisión el 19 de diciembre de 2026 con publicación automática al aprobarse.
- **Seguimiento automático:** el workflow `Store status` (cada 6 horas) consulta `:fetchStatus`, actualiza `store/status.json`, README y la web cuando cambian las versiones publicadas o pendientes.
- **Historial de envíos:** la `1.1.0` estuvo pendiente de revisión desde el 19 dic 2026; al publicarse la release `v1.1.1` (fix de montaje tras la hidratación de React y rutas SPA), `tools/publish-chrome.mjs` canceló automáticamente esa revisión con `cancelSubmission` y subió/envíó la `1.1.1`.
- **Extension ID:** `ilgbphnfmbodndekpkpcbnbcelkmnnhg`
- **URL de la ficha:** https://chromewebstore.google.com/detail/ilgbphnfmbodndekpkpcbnbcelkmnnhg (pública cuando se apruebe).
- **Publisher ID:** `f6e5e409-64b0-4766-a9af-2bae7e8406e6` (visible en la URL de la Developer Dashboard).
- **Proyecto GCP:** `whtv-facelift-cws` con la **Chrome Web Store API** habilitada.
- **Service account:** `whtv-publisher@whtv-facelift-cws.iam.gserviceaccount.com` (añadida en Configuración → Cuenta de servicio).
- **Secretos de GitHub configurados:** `CHROME_SERVICE_ACCOUNT_JSON`, `CHROME_PUBLISHER_ID` y `CHROME_EXTENSION_ID`.
- **Correo de contacto del editor:** `sordesos@gmail.com` verificado.

El ítem se creó con `dist/whtv-facelift-extension-1.1.0.zip`, ficha en español, categoría Entretenimiento,
icono 128×128, 5 capturas 1280×800, imagen promocional 440×280, URLs de homepage/soporte/privacidad,
campos de privacidad (finalidad única, justificación del permiso de host y certificaciones de uso de
datos), distribución pública/gratuita/todas las regiones e instrucciones de prueba. La release
`v1.1.1` subió después `dist/whtv-facelift-extension-1.1.1.zip` con la misma ficha.

Con los tres secretos (`CHROME_SERVICE_ACCOUNT_JSON`, `CHROME_PUBLISHER_ID`, `CHROME_EXTENSION_ID`) el
workflow `Publish to Chrome Web Store` (`.github/workflows/publish-chrome.yml`) se ejecuta al
publicar una release y sube el zip y lo envía a revisión con `tools/publish-chrome.mjs`. También se
puede lanzar a mano (`workflow_dispatch`) indicando el tag. Si el ítem está en revisión de una
versión anterior, el script llama a `:cancelSubmission`, reintenta la subida y envía la nueva
versión (así se pasó de `1.1.0` a `1.1.1`).

## Primera publicación manual (referencia histórica ya completada)

1. **Añadir la service account:** [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/f6e5e409-64b0-4766-a9af-2bae7e8406e6) → **Account** → pegar
   `whtv-publisher@whtv-facelift-cws.iam.gserviceaccount.com` en el campo de service accounts → guardar.
2. **Crear el ítem:** **Add new item** → subir `dist/whtv-facelift-extension-1.1.0.zip` → **Upload**.
3. **Store listing** (pestaña del ítem):
   - **Idioma:** Español (o English si se prefiere; la descripción corta del manifest está en español).
   - **Categoría:** Entertainment (o Productivity/Fun si no está disponible).
   - **Descripción detallada:** usar el texto de abajo (mínimo 250 caracteres).
   - **Store icon:** `extension/icons/icon128.png` (128×128).
   - **Screenshots:** `store/screenshots/01-inicio.png` a `05-continuar.png` (1280×800, hasta 5).
   - **Small promo tile (opcional):** `store/assets/chrome-promo-440x280.png` (440×280).
   - **Homepage URL:** `https://rassell.github.io/whtv-facelift/`
   - **Support URL:** `https://github.com/Rassell/whtv-facelift/issues`
   - **Privacy policy URL:** `https://rassell.github.io/whtv-facelift/privacy.html`
4. **Privacy:**
   - **Single purpose:** `Provide an alternative, organized library interface for Warhammer TV (catalog browsing by category, search, series pages with seasons and episodes, and shortcuts for the user's own Continue Watching and favorites) while keeping Warhammer TV's official session and video player.`
   - **Permissions:** la extensión no declara `permissions` ni `host_permissions`; solo un content
     script para `https://warhammertv.com/*` y `https://www.warhammertv.com/*`.
     Justificación: `Required to run the replacement UI on Warhammer TV, read its public catalog and the user's own watch progress and favorites through the site's same-origin API, and open the official player. No other websites are accessed.`
   - **Remote code:** `No, I am not using remote code.`
   - **Data use:** no se recopilan ni transmiten datos al desarrollador; marcar las casillas de
     cumplimiento (no venta, uso limitado) y no declarar categorías de datos recopilados.
5. **Distribution:** **Public**, todos los países/regiones, gratis.
6. **Test instructions:** usar las notas de certificación de `store/partner-center.md` (sin cuenta se
   puede probar catálogo, búsqueda, filtros, fichas y reproducción gratuita; las funciones de cuenta
   requieren suscripción real de Warhammer TV).
7. **Submit for Review**.
8. **Extension ID:** copiarlo de la URL de la ficha o de la pestaña Package y añadirlo a GitHub:
   ```bash
   gh secret set CHROME_EXTENSION_ID --body '<extension-id>'
   ```

## Descripción detallada (ES)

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
