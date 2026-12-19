# Política de privacidad — WHTV Facelift

**Última actualización:** 19 de diciembre de 2026

Esta política describe cómo la extensión **WHTV Facelift** (y su versión equivalente en
userscript) trata la información cuando la usas en Microsoft Edge o en otro navegador compatible.

**Responsable / contacto:** Gonzalo Soriano — sordesos@gmail.com

**Sitio web:** https://rassell.github.io/whtv-facelift/ · **Esta política:** https://rassell.github.io/whtv-facelift/privacy.html

## Resumen

- La extensión **no recopila, transmite, vende ni comparte datos personales** con el desarrollador
  ni con terceros.
- **No hay analítica, anuncios, rastreadores ni código remoto**: todo el código JavaScript va
  incluido en el paquete de la extensión.
- Todo el procesamiento y almacenamiento ocurre **localmente en tu navegador**.
- La extensión no tiene servidores propios.

## Datos a los que accede localmente

Para funcionar como una interfaz alternativa de Warhammer TV (`https://warhammertv.com`), la
extensión realiza peticiones al propio sitio web de Warhammer TV, con tu sesión existente, igual
que haría la web original:

1. **Contenido del catálogo**: series, temporadas, episodios, miniaturas, sinopsis y playlists
   que la web de Warhammer TV devuelve en sus endpoints públicos/internos.
2. **Tu sesión de Warhammer TV**: las peticiones se hacen al mismo origen (`warhammertv.com`) y
   el navegador adjunta tus cookies de sesión como en cualquier visita normal a la web. La
   extensión **no lee, guarda ni transmite tus credenciales** ni tus cookies.
3. **Tus datos de usuario de Warhammer TV**: la lista de "Continuar viendo" (progreso de
   reproducción) y tus favoritos, tal como la API de Warhammer TV los devuelve para tu cuenta,
   para poder mostrar las secciones "Continuar viendo" y "Mi lista" y el botón "Reanudar".

## Cómo se usa y dónde se guarda

- El catálogo sincronizado (~1,5 MB) y los datos de progreso/favoritos se guardan en el
  almacenamiento local del navegador para el origen `warhammertv.com`: **IndexedDB**
  (base de datos `whtvfx-db`) y algunos indicadores en `localStorage` / `sessionStorage`
  (por ejemplo, si prefieres ver la web original en esa pestaña) y tus preferencias de interfaz
  (idioma y tema elegidos en Ajustes).
- Estos datos **no salen de tu dispositivo** ni se envían al desarrollador.
- La extensión no solicita permisos de otros sitios: su content script solo se ejecuta en
  `warhammertv.com` (y `www.warhammertv.com`).

## Terceros

- Las peticiones de datos van a **Warhammer TV** (`warhammertv.com` y los dominios que la propia
  web utiliza para su catálogo y su reproductor oficial, p. ej. Brightcove) y están sujetas a las
  políticas de privacidad y términos de Warhammer TV / Games Workshop.
- Al reproducir un vídeo se abre el **reproductor oficial** de Warhammer TV, por lo que aplican
  sus propias prácticas.
- La extensión no comparte datos con ningún otro tercero.

## Tus controles

- Puedes desactivar o desinstalar la extensión en cualquier momento desde `edge://extensions`.
- Puedes borrar los datos almacenados localmente borrando los datos del sitio `warhammertv.com`
  en la configuración de Edge (Privacidad, búsqueda y servicios → Cookies y datos del sitio).
- Dentro de la interfaz, el enlace **"Ver la web original"** desactiva el facelift en esa
  pestaña y muestra la web nativa de Warhammer TV.

## Menores

La extensión no está dirigida a menores de 13 años y no recopila datos de ningún usuario. El
contenido al que da acceso es el del propio servicio Warhammer TV, con sus clasificaciones por
edad.

## Cambios en esta política

Si la extensión cambia la forma en que trata los datos, se actualizará esta política y la fecha
de "Última actualización" antes de publicar la nueva versión.

## Descargo de responsabilidad

WHTV Facelift es un proyecto personal **no oficial** y no está afiliado, patrocinado ni
respaldado por Games Workshop. "Warhammer", "Warhammer TV" y sus logotipos son marcas de sus
respectivos propietarios. La extensión no descarga contenido ni elude el sistema de suscripción
o el reproductor oficial: se limita a reorganizar la interfaz de la web utilizando tu propia
sesión.

---

## English summary (for store reviewers)

**WHTV Facelift** is an unofficial browser extension that provides an alternative,
organized library UI for `warhammertv.com`. It does **not** collect, transmit, sell, or share any
personal data. It makes same-origin requests to Warhammer TV (using the user's existing browser
session, just like the website itself) to read the public catalog and the user's own watch
progress and favorites, and stores the catalog and those preferences locally in the browser
(IndexedDB/localStorage). No analytics, ads, trackers, or remote code are used. No data is sent
to the developer. Playback always happens through Warhammer TV's official player. You can
disable/uninstall the extension or clear site data at any time. Contact: sordesos@gmail.com.
