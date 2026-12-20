# Otros navegadores: estado y viabilidad de publicación

Resumen de la investigación sobre el resto de tiendas de extensiones (diciembre de 2026).

| Tienda                       | Navegadores                                             | Estado en este repo                                                                                              | Automatización posible                                                                                              |
| ---------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Microsoft Edge Add-ons       | Microsoft Edge                                          | **Automatizado** con Publish API v1.1 (`publish-edge.yml`). 1.1.1 Live (`v1.1.1`, endpoint público de detalles). | **Sí**, ya funcionando en cada release.                                                                             |
| Chrome Web Store             | Chrome, Brave, Vivaldi, Arc y demás basados en Chromium | **En revisión** desde el 19 dic 2026 (1.1.1, `ilgbphnfmbodndekpkpcbnbcelkmnnhg`); automatización lista.          | **Sí**, ya configurada en cada release vía API v2 con service account.                                              |
| Firefox Add-ons (AMO)        | Firefox escritorio y Android                            | No implementado; investigación completada.                                                                       | **Sí**, con `web-ext sign --channel listed --amo-metadata` y credenciales API de AMO. Requiere ajustes de manifest. |
| Opera Add-ons                | Opera                                                   | No implementado.                                                                                                 | **No fiable**: sin API pública; solo endpoints internos no documentados y cookies de sesión efímeras.               |
| Safari / Safari iOS          | Safari (macOS/iOS)                                      | No implementado.                                                                                                 | **Complejo**: convertir con Xcode y publicar vía App Store Connect (Apple Developer Program, firma, revisión).      |
| Brave / Vivaldi / Arc / etc. | Navegadores basados en Chromium                         | Cubiertos por Chrome Web Store.                                                                                  | Se instalan desde la ficha de Chrome Web Store; no requieren envío adicional.                                       |
| Samsung Internet             | Samsung Internet (móvil)                                | No aplica al foco de escritorio.                                                                                 | Tienda propia (Galaxy Store); revisión manual aparte.                                                               |

## Chrome Web Store (Chrome y derivados)

- La **API v2** (`chromewebstore.googleapis.com`) no permite crear ítems ni cambiar la visibilidad:
  el primer paquete y la ficha (listing, privacidad, distribución) deben crearse una vez en la
  Developer Dashboard. El navegador además bloquea la automatización de `chrome.google.com/webstore`.
- Una vez existe el ítem, la API v2 con **service account** (sin caducidad de refresh token como en
  OAuth en modo testing) permite subir el zip, esperar la subida y enviar a revisión
  (`DEFAULT_PUBLISH` o `STAGED_PUBLISH`).
- La ficha ya está creada; la service account está añadida en la Developer Dashboard. Estado
  actual: `1.1.1` en revisión desde el 19 dic 2026 (Extension ID
  `ilgbphnfmbodndekpkpcbnbcelkmnnhg`); la revisión de `1.1.0` se canceló con `cancelSubmission`
  antes de subir `1.1.1`. El script `tools/publish-chrome.mjs` repite ese paso automáticamente
  cuando una release nueva coincide con una revisión pendiente.
- El workflow programado `Store status` (`.github/workflows/store-status.yml`, cada 6 horas)
  consulta `fetchStatus` y el endpoint público de Edge, guarda `store/status.json` y actualiza
  README y la web con las versiones publicadas (y el estado pendiente de Chrome).
- Secretos configurados: `CHROME_SERVICE_ACCOUNT_JSON`, `CHROME_PUBLISHER_ID` y
  `CHROME_EXTENSION_ID`.
- Detalles y textos: [`chrome-web-store.md`](chrome-web-store.md).
- Publicar en Chrome Web Store cubre también Brave, Vivaldi, Arc y otros Chromium que usan la
  Chrome Web Store como fuente de extensiones.

## Firefox Add-ons (AMO)

- **API**: AMO v5 + `web-ext sign` (v10; requiere Node 22+, que ya está fijado en `.nvmrc`). Desde
  `web-ext` 8 se puede crear la ficha listada en la primera firma usando `--channel listed` y
  `--amo-metadata=amo-metadata.json` (con al menos `summary`, `categories` y `version.license`),
  además de `--api-key` / `--api-secret` (JWT issuer/secret gratuitos de la cuenta de Mozilla).
  En CI se puede usar `npx web-ext@latest sign --channel listed --source-dir ... --artifacts-dir ... --amo-metadata ...`.
- **Cambios necesarios en el manifest de Firefox** (mejor generar un zip específico para Firefox):
  - `browser_specific_settings.gecko.id`: obligatorio para firmar MV3, p. ej.
    `whtv-facelift@rassell.github.io`.
  - `browser_specific_settings.gecko.data_collection_permissions.required: ["none"]`:
    obligatorio para nuevas extensiones en AMO desde el 3 de noviembre de 2025.
  - `browser_specific_settings.gecko.strict_min_version: "140.0"`: `data_collection_permissions`
    está disponible desde Firefox 140 y `content_scripts.world: "MAIN"` desde Firefox 128 (según
    MDN browser-compat-data), así que el código actual es compatible en versión mínima 140.
  - Chrome ignora `browser_specific_settings`, pero conviene no incluirlo en el zip de Chrome/Edge
    para evitar avisos; el empaquetado puede generar `whtv-facelift-firefox-<version>.zip` a partir
    de una copia del manifest.
- **Licencia**: el proyecto usa **MIT** (`LICENSE`, © 2026 Rassell). Para AMO hay que indicar
  `MIT` en `version.license` de `amo-metadata.json`; la ficha de AMO también puede detectarla desde
  el repositorio.
- **Revisión**: revisión humana de Mozilla; si se sube código empaquetado/generado se puede adjuntar
  el código fuente con `--upload-source-code`. El código actual es JS legible y no minificado.
- **Workflow propuesto**: `publish-firefox.yml` (reusable + `workflow_dispatch`) con secretos
  `FIREFOX_API_KEY` y `FIREFOX_API_SECRET`; construir zip Firefox, ejecutar
  `web-ext lint` y `web-ext sign --channel listed`. Se puede añadir al job de release junto a Edge
  y Chrome cuando estén las credenciales.

## Opera Add-ons

- Opera mantiene su propia tienda (`addons.opera.com`) con revisión propia.
- No hay API pública de publicación; las librerías existentes usan endpoints internos no
  documentados y cookies de sesión que caducan (~24 h), poco fiables para CI/CD.
- Opera permite instalar extensiones de Chrome Web Store con su complemento «Install Chrome
  Extensions», pero eso no crea una ficha en Opera Add-ons.
- Recomendación: envío manual puntual si interesa, o dejarlo fuera de la automatización.

## Safari (macOS / iOS)

- Requiere convertir la extensión con las herramientas de Apple (`safari-web-extension-converter`
  o el nuevo `safari-web-extension-packager`), Xcode completo en macOS (no basta Command Line
  Tools), cuenta de **Apple Developer Program** (99 USD/año) y firma con certificados.
- La distribución es vía App Store Connect / App Store con revisión de Apple; automatizable con
  `xcodebuild` + App Store Connect API key en un runner macOS, pero es un flujo mucho más pesado
  (proyecto Xcode, entitlements, provisioning, revisión).
- `content_scripts.world: "MAIN"` está soportado desde Safari 18; habría que fijar esa versión
  mínima y revisar diferencias de APIs.
- Recomendación: posponer salvo que se quiera asumir el coste y mantenimiento de una app macOS/iOS.

## Orden recomendado

1. Chrome Web Store: aprobación de la `1.1.1` (ficha y `CHROME_EXTENSION_ID` ya creados); el cron
   `Store status` actualiza README y web cuando cambien las versiones publicadas.
2. Crear credenciales de AMO para añadir el workflow de Firefox (la licencia ya es MIT).
3. Opera: solo si se necesita ficha propia; envío manual.
4. Safari: solo con cuenta de desarrollador Apple y presupuesto/tiempo para mantener Xcode.
