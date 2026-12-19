/* WHTV Facelift — GitHub Pages site translations (Español / English).
 * Default language follows the browser (navigator.languages); manual choice
 * is stored in localStorage so it persists across pages and reloads. */
(() => {
  'use strict';

  const STORAGE_KEY = 'whtvfx:lang';
  const SUPPORTED = ['es', 'en'];
  const FALLBACK = 'en';

  const I18N = {
    en: {
      // Shared
      'common.skip': 'Skip to content',
      'common.brandHome': 'WHTV Facelift, home',
      'common.mainNav': 'Main navigation',
      'common.nav.home': 'Home',
      'common.nav.stores': 'Stores',
      'common.nav.features': 'Features',
      'common.nav.screenshots': 'Screenshots',
      'common.nav.install': 'Install',
      'common.nav.faq': 'FAQ',
      'common.nav.privacy': 'Privacy',
      'common.langSwitch': 'Language',
      'common.footerNav': 'Footer links',
      'common.footer.features': 'Features',
      'common.footer.install': 'Install',
      'common.footer.privacy': 'Privacy',
      'common.footer.legal': 'Legal notice',
      'common.footer.contact': 'Contact',
      'common.legalLine':
        '© 2026 WHTV Facelift · Unofficial personal project, not affiliated with Games Workshop Ltd. or Warhammer TV. “Warhammer”, “Warhammer TV” and their logos are trademarks of their respective owners.',

      // Home page
      'home.meta.title': 'WHTV Facelift — Alternative UI for Warhammer TV',
      'home.meta.description':
        'Unofficial Edge/Chrome extension and userscript for Warhammer TV: organized catalog, search, series, episodes and progress. Keeps your session and official player.',
      'home.meta.ogTitle': 'WHTV Facelift — Alternative UI for Warhammer TV',
      'home.meta.ogDescription':
        'Turn warhammertv.com into a clean streaming-style library: catalog, search, series pages, episodes and Continue watching. Free, no ads, unofficial project not affiliated with Games Workshop.',
      'home.stores.eyebrow': 'Stores',
      'home.stores.title': 'Where to get it.',
      'home.stores.intro':
        'WHTV Facelift is available from these stores and channels. The Chrome Web Store listing also covers Brave, Vivaldi, Arc and other Chromium browsers.',
      'home.stores.edgeStatus': 'Available',
      'home.stores.edgeBody':
        'Version 1.1.1 is available on Microsoft Edge Add-ons for Microsoft Edge.',
      'home.stores.edgeCta': 'Get it on Edge Add-ons ↗',
      'home.stores.chromeStatus': 'In review',
      'home.stores.chromeBody':
        'Version 1.1.1 was submitted to the Chrome Web Store and is pending review. It will cover Chrome, Brave, Vivaldi, Arc and other Chromium browsers.',
      'home.stores.chromeNote': 'Pending approval',
      'home.stores.chromeCta': 'Get it on Chrome Web Store ↗',
      'home.stores.firefoxStatus': 'Planned',
      'home.stores.firefoxBody': 'Firefox support and AMO publishing are researched and planned as the next store.',
      'home.stores.firefoxNote': 'Not published yet',
      'home.stores.releaseStatus': 'Direct download',
      'home.stores.releaseBody':
        'Latest extension zip for manual installation and the userscript for Tampermonkey/Violentmonkey.',
      'home.stores.releaseCta': 'View latest release ↗',
      'home.stores.note':
        'Opera Add-ons and Safari are not published for now; see the <a href="https://github.com/Rassell/whtv-facelift/blob/main/store/browsers.md" rel="noopener">browser store research</a> for details.',
      'home.hero.eyebrow': 'Edge extension · Userscript',
      'home.hero.title': 'Your Warhammer TV library, finally organized.',
      'home.hero.lead':
        '<strong>WHTV Facelift</strong> is an alternative, unofficial interface for <code>warhammertv.com</code>. It turns the catalog into a modern streaming-style library — with search, categories, series pages, seasons and your progress — while keeping your session and the official player.',
      'home.hero.ctaInstall': 'How to install it',
      'home.hero.ctaStore': 'Get it on Edge Add-ons ↗',
      'home.hero.ctaGithub': 'View code on GitHub ↗',
      'home.hero.note': 'Unofficial personal project · Not affiliated with Games Workshop or Warhammer TV',
      'home.hero.imgAlt':
        'Screenshot of the WHTV Facelift interface: home page with the Continue watching hero and series rows',
      'home.hero.figcaption': 'Home: “Continue watching” and catalog rows',
      'home.metrics.label': 'Catalog stats',
      'home.metrics.series': 'series with episodes indexed',
      'home.metrics.episodes': 'episodes with title, duration and description',
      'home.metrics.categories': 'categories to find what you are looking for',
      'home.metrics.data': 'data sent to the developer',
      'home.features.eyebrow': 'What it does',
      'home.features.title': 'The whole catalog, well organized and clutter-free.',
      'home.features.intro':
        'WHTV Facelift replaces the Warhammer TV interface with a clearer layer of its own, but it still uses the official website and player underneath. You sign in and play as usual; the extension just brings order.',
      'home.features.home.title': 'Streaming-style home',
      'home.features.home.body':
        'Hero with “Continue watching” and clear rows: My list, New releases, Top 10 this week, Warhammer+ exclusives, Original animations, Animated episodes, Talks and shows, Free for everyone and Trailers.',
      'home.features.catalog.title': 'Complete, organized catalog',
      'home.features.catalog.body':
        '46 series with episodes and 869 episodes across 6 categories: Animation, Painting &amp; hobby, Battles &amp; tabletop, Lore &amp; books, Talks and shows and Soundtracks. Filter, sort and find by title.',
      'home.features.search.title': 'Instant search',
      'home.features.search.body':
        'Find series and episodes as you type. Press <code>/</code> on any screen to focus search; <code>Enter</code> opens the first series and <code>Esc</code> clears it.',
      'home.features.show.title': 'Full series pages',
      'home.features.show.body':
        'Poster, backdrop, synopsis, year, age rating, season tabs and an episode list with thumbnail, duration, description and progress. You know what you are watching and where you left off before hitting play.',
      'home.features.continue.title': 'Pick up where you left off',
      'home.features.continue.body':
        '“Continue watching” and “My list” read your real Warhammer TV progress and favorites. The “Resume” button opens the official player at the exact point where you stopped.',
      'home.features.player.title': 'The official player, untouched',
      'home.features.player.body':
        'Playback always goes through the official Warhammer TV player. The extension only adds two discreet buttons on that page: “Library” and “Episodes”.',
      'home.features.lang.title': 'In Spanish and English',
      'home.features.lang.body':
        'It detects your browser language on load and you can switch it on the fly from Settings (⚙). Your choice is saved in your browser and the player helper uses the same language.',
      'home.features.theme.title': 'Light, dark or system theme',
      'home.features.theme.body':
        'Choose System, Dark or Light in Settings; in System mode it follows your browser theme live. Your preference is saved in your browser.',
      'home.transparency.eyebrow': 'Transparency',
      'home.transparency.title': 'Clear about what it does and what it does not.',
      'home.transparency.yesTitle': 'What it does',
      'home.transparency.yes1':
        'Rearranges the <code>warhammertv.com</code> interface into a clearer, easier-to-browse library.',
      'home.transparency.yes2':
        'Reads the catalog and your user data directly from the site itself, using your session.',
      'home.transparency.yes3': 'Stores a local catalog cache in your browser so it opens instantly.',
      'home.transparency.yes4': 'Lets you go back to the original site at any time with “View original site”.',
      'home.transparency.yes5': 'It is free and includes no ads, analytics, trackers or remote code.',
      'home.transparency.noTitle': 'What it does not do',
      'home.transparency.no1': 'Does not download videos or host content.',
      'home.transparency.no2': 'Does not bypass the Warhammer TV subscription, DRM or paywall.',
      'home.transparency.no3': 'Does not send your data to the developer or third parties.',
      'home.transparency.no4': 'Does not modify your account, favorites or subscription.',
      'home.transparency.no5': 'Is not an official website or app of Games Workshop or Warhammer TV.',
      'home.gallery.eyebrow': 'Screenshots',
      'home.gallery.title': 'This is how it looks inside.',
      'home.gallery.intro':
        'Interface available in Spanish and English, with light, dark or system theme, over the Warhammer TV catalog; the content and its images belong to their respective owners.',
      'home.gallery.homeAlt': 'WHTV Facelift home page with the Continue watching hero and series rows',
      'home.gallery.homeCap': 'Home · Continue watching and featured rows',
      'home.gallery.seriesAlt': 'Series catalog in a grid with category filters',
      'home.gallery.seriesCap': 'Series · category filters and sorting',
      'home.gallery.showAlt': 'Warhammer Colour Masterclass series page with seasons and episodes',
      'home.gallery.showCap': 'Series page · seasons and episodes',
      'home.gallery.searchAlt': 'Search for astartes with series and episode results',
      'home.gallery.searchCap': 'Instant search for series and episodes',
      'home.gallery.continueAlt': 'Continue watching screen with in-progress episode cards',
      'home.gallery.continueCap': 'Continue watching · resume at the saved point',
      'home.install.eyebrow': 'Installation',
      'home.install.title': 'Choose how to install it.',
      'home.install.intro':
        'Install WHTV Facelift from Microsoft Edge Add-ons (recommended), or choose one of the alternatives below. Microsoft Edge Add-ons serves version 1.1.1; Chrome Web Store version 1.1.1 is in review. Firefox Add-ons is planned. The extension and the userscript run the same code; install only one.',
      'home.install.storeTag': 'Recommended',
      'home.install.storeTitle': 'Microsoft Edge Add-ons',
      'home.install.store1':
        'Open the store listing: <a href="https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp" rel="noopener">WHTV Facelift on Edge Add-ons ↗</a>.',
      'home.install.store2': 'Click <strong>Get</strong> and confirm the installation in Microsoft Edge.',
      'home.install.store3': 'Reload <code>https://warhammertv.com/</code> or open a new tab.',
      'home.install.storeNote':
        'The Microsoft Edge Add-ons listing currently serves version <code>1.1.1</code>.',
      'home.install.edgeTag': 'Local / development',
      'home.install.edgeTitle': 'Local Edge extension',
      'home.install.edge1':
        'Download the latest <code>whtv-facelift-extension-&lt;version&gt;.zip</code> from <a href="https://github.com/Rassell/whtv-facelift/releases/latest" rel="noopener">GitHub Releases</a> and unzip it, or clone and build from source:<pre><code>git clone https://github.com/Rassell/whtv-facelift.git\ncd whtv-facelift\nnpm ci\nnpm run build</code></pre>',
      'home.install.edge2': 'Open <code>edge://extensions</code> and enable <strong>Developer mode</strong>.',
      'home.install.edge3':
        'Click <strong>Load unpacked</strong> and choose the unzipped folder (or <code>whtv-facelift/extension</code> if you built from source).',
      'home.install.edge4': 'Reload <code>https://warhammertv.com/</code> or open a new tab.',
      'home.install.edgeNote':
        '<strong>Note:</strong> it is an unpacked development extension: Edge may show the usual “developer mode extensions” warning. This is normal and does not affect how it works. It does not request permissions for other sites: it only runs on <code>warhammertv.com</code>.',
      'home.install.tmTag': 'Alternative',
      'home.install.tmTitle': 'Tampermonkey or Violentmonkey',
      'home.install.tm1': 'Install <strong>Tampermonkey</strong> or <strong>Violentmonkey</strong> from Edge extensions.',
      'home.install.tm2':
        'Install <code>whtv-facelift.user.js</code> from <a href="https://github.com/Rassell/whtv-facelift/releases/latest" rel="noopener">GitHub Releases</a>, or create a new script in its panel and paste the build output from <code>dist/whtv-facelift.user.js</code> (run <code>npm run build</code> first).',
      'home.install.tm3': 'Reload <code>https://warhammertv.com/</code>.',
      'home.install.tmNote':
        '<strong>Requirements:</strong> you need your own active Warhammer TV account and subscription for premium content, just like on the official site. WHTV Facelift does not include, unlock or distribute content.',
      'home.faq.eyebrow': 'FAQ',
      'home.faq.title': 'Common questions.',
      'home.faq.q1': 'Is it official or affiliated with Games Workshop or Warhammer TV?',
      'home.faq.a1':
        'No. WHTV Facelift is a personal, independent project with no affiliation, sponsorship, endorsement or association with Games Workshop Ltd. or Warhammer TV. “Warhammer”, “Warhammer TV”, “Warhammer+” and their logos are trademarks of their respective owners. Details are in the <a href="#legal">legal notice</a>.',
      'home.faq.q2': 'Is it free?',
      'home.faq.a2':
        'Yes. It is a personal project with no purchases, ads or donations inside the extension. However, you need your own Warhammer TV subscription to access premium content, just like on the official site.',
      'home.faq.q3': 'Does it download videos or let you watch content without a subscription?',
      'home.faq.a3':
        'No. WHTV Facelift does not download videos or bypass the subscription, DRM or paywall. Playback always happens in the official Warhammer TV player with your session.',
      'home.faq.q4': 'What data does it collect?',
      'home.faq.a4':
        'None is sent to the developer. The extension reads the catalog and your user data (progress and favorites) directly from <code>warhammertv.com</code> with your session, as the original site would, and stores a local cache in your browser. No analytics, ads or trackers. We explain it in detail in the <a href="privacy.html">privacy policy</a>.',
      'home.faq.q5': 'Does it work in other browsers?',
      'home.faq.a5':
        'It is designed and tested on Microsoft Edge. Being a Chromium extension (Manifest V3) and a standard userscript, it may work in other Chromium-based browsers, although it is not tested or guaranteed.',
      'home.faq.q6': 'Can I change the language or theme?',
      'home.faq.a6':
        'Yes. WHTV Facelift detects your browser language (Spanish or English) and the system theme on load. The settings button (⚙) in the top bar lets you switch between Español and English and choose System, Dark or Light theme; your choices are saved in this browser. This website also follows your browser language and lets you switch it with the ES / EN selector in the header.',
      'home.faq.q7': 'Where can I get it?',
      'home.faq.a7':
        'It is available on <a href="https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp" rel="noopener">Microsoft Edge Add-ons</a> (version 1.1.1). The <a href="https://chromewebstore.google.com/detail/ilgbphnfmbodndekpkpcbnbcelkmnnhg" rel="noopener">Chrome Web Store</a> listing (version 1.1.1) is in review. Firefox Add-ons (AMO) is planned. You can also install the latest version from <a href="https://github.com/Rassell/whtv-facelift/releases/latest" rel="noopener">GitHub Releases</a> as a local extension or userscript.',
      'home.legal.eyebrow': 'Legal notice',
      'home.legal.title': 'Unofficial project, not affiliated with Games Workshop.',
      'home.legal.p1':
        '<strong>WHTV Facelift</strong> is an independent, <strong>unofficial</strong> personal project. It is not affiliated with, sponsored by, endorsed by or associated in any way with <strong>Games Workshop Ltd.</strong>, <strong>Warhammer TV</strong>, Warhammer+ or any of their subsidiaries or partners.',
      'home.legal.p2':
        '“Warhammer”, “Warhammer TV”, “Warhammer+”, their logos, character names, artwork, videos and other content are trademarks and/or intellectual property of Games Workshop Ltd. or their respective owners. The screenshots on this website show the extension interface over the official <code>warhammertv.com</code> site and the catalog content belongs to its owners; they are shown for illustrative and descriptive purposes of the extension’s functionality only.',
      'home.legal.p3':
        'WHTV Facelift <strong>does not download, host, distribute or bypass</strong> Warhammer TV’s subscription, DRM or paywall system: it uses the user’s session and the official site player. This project does not sell or monetize third-party content.',
      'home.legal.p4':
        'If you are a rights holder and believe any content should be removed, email <a href="mailto:sordesos@gmail.com">sordesos@gmail.com</a> and it will be handled as soon as possible.',

      // Privacy page
      'privacy.meta.title': 'Privacy Policy — WHTV Facelift',
      'privacy.meta.description':
        'Privacy policy of WHTV Facelift (unofficial Warhammer TV extension and userscript): no personal data is collected, transmitted or sold; all processing happens locally in your browser.',
      'privacy.hero.eyebrow': 'Legal',
      'privacy.hero.title': 'Privacy Policy',
      'privacy.hero.meta':
        'Last updated: December 19, 2026 · Source in the repository: <a href="https://github.com/Rassell/whtv-facelift/blob/main/PRIVACY.md" rel="noopener">PRIVACY.md</a>',
      'privacy.intro1':
        'This policy describes how the <strong>WHTV Facelift</strong> extension (and its equivalent userscript version) handles information when you use it in Microsoft Edge or another compatible browser.',
      'privacy.controller':
        '<strong>Data controller / contact:</strong> Gonzalo Soriano — <a href="mailto:sordesos@gmail.com">sordesos@gmail.com</a><br /><strong>Website:</strong> <a href="https://rassell.github.io/whtv-facelift/">https://rassell.github.io/whtv-facelift/</a>',
      'privacy.toc.label': 'Table of contents for the policy',
      'privacy.toc.heading': 'Contents',
      'privacy.toc.summary': 'Summary',
      'privacy.toc.data': 'Data accessed locally',
      'privacy.toc.usage': 'How it is used and stored',
      'privacy.toc.third': 'Third parties',
      'privacy.toc.controls': 'Your controls',
      'privacy.toc.minors': 'Minors',
      'privacy.toc.changes': 'Changes to this policy',
      'privacy.toc.disclaimer': 'Disclaimer',
      'privacy.summary.h': 'Summary',
      'privacy.summary.1':
        'The extension <strong>does not collect, transmit, sell or share personal data</strong> with the developer or third parties.',
      'privacy.summary.2':
        '<strong>No analytics, ads, trackers or remote code</strong>: all JavaScript code is bundled inside the extension package.',
      'privacy.summary.3': 'All processing and storage happens <strong>locally in your browser</strong>.',
      'privacy.summary.4': 'The extension has no servers of its own.',
      'privacy.data.h': 'Data accessed locally',
      'privacy.data.intro':
        'To work as an alternative interface for Warhammer TV (<code>https://warhammertv.com</code>), the extension makes requests to the Warhammer TV website itself, using your existing session, just as the original website would:',
      'privacy.data.1':
        '<strong>Catalog content</strong>: series, seasons, episodes, thumbnails, synopses and playlists that the Warhammer TV website returns from its public/internal endpoints.',
      'privacy.data.2':
        '<strong>Your Warhammer TV session</strong>: requests are made to the same origin (<code>warhammertv.com</code>) and the browser attaches your session cookies as on any normal visit to the site. The extension <strong>does not read, store or transmit your credentials</strong> or your cookies.',
      'privacy.data.3':
        '<strong>Your Warhammer TV user data</strong>: the “Continue watching” list (playback progress) and your favorites, as returned by the Warhammer TV API for your account, so it can show the “Continue watching” and “My list” sections and the “Resume” button.',
      'privacy.usage.h': 'How it is used and stored',
      'privacy.usage.1':
        'The synced catalog (~1.5 MB) and progress/favorites data are stored in the browser’s local storage for the <code>warhammertv.com</code> origin: <strong>IndexedDB</strong> (database <code>whtvfx-db</code>) and some flags in <code>localStorage</code> / <code>sessionStorage</code> (for example, whether you prefer to see the original site in that tab, or your language and theme preferences from Settings).',
      'privacy.usage.2':
        'This data <strong>does not leave your device</strong> and is not sent to the developer.',
      'privacy.usage.3':
        'The extension does not request permissions for other sites: its content script only runs on <code>warhammertv.com</code> (and <code>www.warhammertv.com</code>).',
      'privacy.third.h': 'Third parties',
      'privacy.third.1':
        'Data requests go to <strong>Warhammer TV</strong> (<code>warhammertv.com</code> and the domains the website itself uses for its catalog and official player, e.g. Brightcove) and are subject to Warhammer TV / Games Workshop’s privacy policies and terms.',
      'privacy.third.2':
        'Playing a video opens the <strong>official Warhammer TV player</strong>, so its own practices apply.',
      'privacy.third.3': 'The extension does not share data with any other third party.',
      'privacy.controls.h': 'Your controls',
      'privacy.controls.1':
        'You can disable or uninstall the extension at any time from <code>edge://extensions</code>.',
      'privacy.controls.2':
        'You can erase locally stored data by clearing site data for <code>warhammertv.com</code> in Edge settings (Privacy, search and services → Cookies and site data).',
      'privacy.controls.3':
        'Inside the interface, the <strong>“View original site”</strong> link disables the facelift in that tab and shows the native Warhammer TV website.',
      'privacy.minors.h': 'Minors',
      'privacy.minors.body':
        'The extension is not directed to children under 13 and does not collect data from any user. The content it provides access to belongs to the Warhammer TV service itself, with its own age ratings.',
      'privacy.changes.h': 'Changes to this policy',
      'privacy.changes.body':
        'If the extension changes the way it handles data, this policy and the “Last updated” date will be updated before the new version is published.',
      'privacy.disclaimer.h': 'Disclaimer',
      'privacy.disclaimer.body':
        'WHTV Facelift is an <strong>unofficial</strong> personal project and is not affiliated with, sponsored by or endorsed by Games Workshop. “Warhammer”, “Warhammer TV” and their logos are trademarks of their respective owners. The extension does not download content or bypass the subscription system or the official player: it only rearranges the website interface using your own session.',
    },

    es: {
      // Shared
      'common.skip': 'Saltar al contenido',
      'common.brandHome': 'WHTV Facelift, inicio',
      'common.mainNav': 'Navegación principal',
      'common.nav.home': 'Inicio',
      'common.nav.stores': 'Tiendas',
      'common.nav.features': 'Características',
      'common.nav.screenshots': 'Capturas',
      'common.nav.install': 'Instalación',
      'common.nav.faq': 'Preguntas',
      'common.nav.privacy': 'Privacidad',
      'common.langSwitch': 'Idioma',
      'common.footerNav': 'Enlaces del pie',
      'common.footer.features': 'Características',
      'common.footer.install': 'Instalación',
      'common.footer.privacy': 'Privacidad',
      'common.footer.legal': 'Aviso legal',
      'common.footer.contact': 'Contacto',
      'common.legalLine':
        '© 2026 WHTV Facelift · Proyecto personal no oficial, sin afiliación con Games Workshop Ltd. ni con Warhammer TV. «Warhammer», «Warhammer TV» y sus logotipos son marcas de sus respectivos propietarios.',

      // Home page
      'home.meta.title': 'WHTV Facelift — Interfaz alternativa para Warhammer TV',
      'home.meta.description':
        'Extensión no oficial (Edge/Chrome) y userscript para Warhammer TV: catálogo ordenado, búsqueda, series, episodios y progreso. Mantiene tu sesión y el reproductor oficial.',
      'home.meta.ogTitle': 'WHTV Facelift — Interfaz alternativa para Warhammer TV',
      'home.meta.ogDescription':
        'Convierte warhammertv.com en una biblioteca ordenada tipo streaming: catálogo, búsqueda, fichas de serie, episodios y Continuar viendo. Gratis, sin anuncios, proyecto no oficial sin afiliación con Games Workshop.',
      'home.stores.eyebrow': 'Tiendas',
      'home.stores.title': 'Dónde obtenerla.',
      'home.stores.intro':
        'WHTV Facelift está disponible en estas tiendas y canales. La ficha de Chrome Web Store cubre también Brave, Vivaldi, Arc y otros navegadores Chromium.',
      'home.stores.edgeStatus': 'Disponible',
      'home.stores.edgeBody':
        'La versión 1.1.1 está disponible en Microsoft Edge Add-ons para Microsoft Edge.',
      'home.stores.edgeCta': 'Instalar desde Edge Add-ons ↗',
      'home.stores.chromeStatus': 'En revisión',
      'home.stores.chromeBody':
        'La versión 1.1.1 se envió a Chrome Web Store y está pendiente de revisión. Cubrirá Chrome, Brave, Vivaldi, Arc y otros navegadores Chromium.',
      'home.stores.chromeNote': 'Pendiente de aprobación',
      'home.stores.chromeCta': 'Instalar desde Chrome Web Store ↗',
      'home.stores.firefoxStatus': 'Planificado',
      'home.stores.firefoxBody':
        'La compatibilidad con Firefox y la publicación en AMO están investigadas y planificadas como siguiente tienda.',
      'home.stores.firefoxNote': 'Aún no publicada',
      'home.stores.releaseStatus': 'Descarga directa',
      'home.stores.releaseBody':
        'Último zip de la extensión para instalación manual y el userscript para Tampermonkey/Violentmonkey.',
      'home.stores.releaseCta': 'Ver última release ↗',
      'home.stores.note':
        'Opera Add-ons y Safari no están publicados por ahora; consulta la <a href="https://github.com/Rassell/whtv-facelift/blob/main/store/browsers.md" rel="noopener">investigación de tiendas</a> para más detalles.',
      'home.hero.eyebrow': 'Extensión para Edge · Userscript',
      'home.hero.title': 'Tu biblioteca de Warhammer TV, por fin ordenada.',
      'home.hero.lead':
        '<strong>WHTV Facelift</strong> es una interfaz alternativa y no oficial para <code>warhammertv.com</code>. Convierte el catálogo en una biblioteca tipo plataforma de streaming —con búsqueda, categorías, fichas de serie, temporadas y tu progreso— manteniendo tu sesión y el reproductor oficial.',
      'home.hero.ctaInstall': 'Cómo instalarlo',
      'home.hero.ctaStore': 'Instalar desde Edge Add-ons ↗',
      'home.hero.ctaGithub': 'Ver código en GitHub ↗',
      'home.hero.note': 'Proyecto personal no oficial · Sin afiliación con Games Workshop ni Warhammer TV',
      'home.hero.imgAlt':
        'Captura de la interfaz de WHTV Facelift: inicio con el hero de Continuar viendo y filas de series',
      'home.hero.figcaption': 'Inicio: «Continuar viendo» y filas del catálogo',
      'home.metrics.label': 'Datos del catálogo',
      'home.metrics.series': 'series con episodios indexadas',
      'home.metrics.episodes': 'episodios con título, duración y descripción',
      'home.metrics.categories': 'categorías para encontrar lo que buscas',
      'home.metrics.data': 'datos enviados al desarrollador',
      'home.features.eyebrow': 'Qué hace',
      'home.features.title': 'Todo el catálogo, bien organizado y sin ruido.',
      'home.features.intro':
        'WHTV Facelift sustituye la interfaz de Warhammer TV por una capa propia más clara, pero sigue usando la web y el reproductor oficiales por debajo. Tú inicias sesión y reproduces como siempre; la extensión solo pone orden.',
      'home.features.home.title': 'Inicio tipo plataforma de streaming',
      'home.features.home.body':
        'Hero con «Continuar viendo» y filas claras: Mi lista, Nuevos estrenos, Top 10 de la semana, Exclusivos Warhammer+, Animaciones originales, Episodios de animación, Charlas y programas, Gratis para todos y Tráilers.',
      'home.features.catalog.title': 'Catálogo completo y ordenado',
      'home.features.catalog.body':
        '46 series con episodios y 869 episodios en 6 categorías: Animaciones, Pintura y modelismo, Batallas y partidas, Lore y libros, Charlas y programas y Bandas sonoras. Filtra, ordena y encuentra por título.',
      'home.features.search.title': 'Búsqueda instantánea',
      'home.features.search.body':
        'Encuentra series y episodios mientras escribes. Pulsa <code>/</code> en cualquier pantalla para enfocar la búsqueda; <code>Enter</code> abre la primera serie y <code>Esc</code> la limpia.',
      'home.features.show.title': 'Fichas de serie completas',
      'home.features.show.body':
        'Póster, fondo, sinopsis, año, clasificación por edad, pestañas de temporada y lista de episodios con miniatura, duración, descripción y progreso. Sabes qué ves y por dónde vas antes de darle a play.',
      'home.features.continue.title': 'Continúa donde lo dejaste',
      'home.features.continue.body':
        '«Continuar viendo» y «Mi lista» leen tu progreso y tus favoritos reales de Warhammer TV. El botón «Reanudar» abre el reproductor oficial en el punto exacto donde lo dejaste.',
      'home.features.player.title': 'El reproductor oficial, intacto',
      'home.features.player.body':
        'La reproducción siempre pasa por el reproductor oficial de Warhammer TV. La extensión solo añade dos botones discretos en esa página: «Biblioteca» y «Episodios».',
      'home.features.lang.title': 'En español y en inglés',
      'home.features.lang.body':
        'Detecta el idioma del navegador al abrirse y puedes cambiarlo al vuelo desde Ajustes (⚙). La elección se guarda en tu navegador y el ayudante del reproductor usa el mismo idioma.',
      'home.features.theme.title': 'Tema claro, oscuro o sistema',
      'home.features.theme.body':
        'Elige Sistema, Oscuro o Claro en Ajustes; en modo Sistema sigue el tema del navegador en vivo. La preferencia se guarda en tu navegador.',
      'home.transparency.eyebrow': 'Transparencia',
      'home.transparency.title': 'Claro sobre lo que hace y lo que no.',
      'home.transparency.yesTitle': 'Lo que sí hace',
      'home.transparency.yes1':
        'Reorganiza la interfaz de <code>warhammertv.com</code> en una biblioteca más clara y navegable.',
      'home.transparency.yes2':
        'Lee el catálogo y tus datos de usuario directamente del propio sitio, con tu sesión.',
      'home.transparency.yes3': 'Guarda una caché local del catálogo en tu navegador para abrir al instante.',
      'home.transparency.yes4':
        'Te permite volver a la web original en cualquier momento con «Ver la web original».',
      'home.transparency.yes5': 'Es gratis y no incluye anuncios, analítica, rastreadores ni código remoto.',
      'home.transparency.noTitle': 'Lo que no hace',
      'home.transparency.no1': 'No descarga vídeos ni aloja contenido.',
      'home.transparency.no2': 'No elude la suscripción de Warhammer TV, el DRM ni el paywall.',
      'home.transparency.no3': 'No envía tus datos al desarrollador ni a terceros.',
      'home.transparency.no4': 'No modifica tu cuenta, tus favoritos ni tu suscripción.',
      'home.transparency.no5': 'No es una web ni una app oficial de Games Workshop o Warhammer TV.',
      'home.gallery.eyebrow': 'Capturas',
      'home.gallery.title': 'Así se ve por dentro.',
      'home.gallery.intro':
        'Interfaz disponible en español e inglés, con tema claro, oscuro o sistema, sobre el catálogo de Warhammer TV; el contenido y sus imágenes pertenecen a sus titulares.',
      'home.gallery.homeAlt': 'Inicio de WHTV Facelift con hero de Continuar viendo y filas de series',
      'home.gallery.homeCap': 'Inicio · Continuar viendo y filas destacadas',
      'home.gallery.seriesAlt': 'Catálogo de series en cuadrícula con filtros por categoría',
      'home.gallery.seriesCap': 'Series · filtros por categoría y orden',
      'home.gallery.showAlt': 'Ficha de la serie Warhammer Colour Masterclass con temporadas y episodios',
      'home.gallery.showCap': 'Ficha de serie · temporadas y episodios',
      'home.gallery.searchAlt': 'Búsqueda de astartes con resultados de series y episodios',
      'home.gallery.searchCap': 'Búsqueda instantánea de series y episodios',
      'home.gallery.continueAlt': 'Pantalla de Continuar viendo con tarjetas de episodios en curso',
      'home.gallery.continueCap': 'Continuar viendo · retoma en el punto guardado',
      'home.install.eyebrow': 'Instalación',
      'home.install.title': 'Elige cómo instalarlo.',
      'home.install.intro':
        'Instala WHTV Facelift desde Microsoft Edge Add-ons (recomendado) o elige una de las alternativas. Microsoft Edge Add-ons sirve la versión 1.1.1; la versión 1.1.1 de Chrome Web Store está en revisión. Firefox Add-ons está planificado. La extensión y el userscript ejecutan el mismo código; instala solo uno.',
      'home.install.storeTag': 'Recomendado',
      'home.install.storeTitle': 'Microsoft Edge Add-ons',
      'home.install.store1':
        'Abre la ficha de la tienda: <a href="https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp" rel="noopener">WHTV Facelift en Edge Add-ons ↗</a>.',
      'home.install.store2': 'Pulsa <strong>Obtener</strong> y confirma la instalación en Microsoft Edge.',
      'home.install.store3': 'Recarga <code>https://warhammertv.com/</code> o abre una pestaña nueva.',
      'home.install.storeNote':
        'La ficha de Microsoft Edge Add-ons sirve actualmente la versión <code>1.1.1</code>.',
      'home.install.edgeTag': 'Local / desarrollo',
      'home.install.edgeTitle': 'Extensión local para Edge',
      'home.install.edge1':
        'Descarga el último <code>whtv-facelift-extension-&lt;version&gt;.zip</code> desde <a href="https://github.com/Rassell/whtv-facelift/releases/latest" rel="noopener">GitHub Releases</a> y descomprímelo, o clona y compila desde el código:<pre><code>git clone https://github.com/Rassell/whtv-facelift.git\ncd whtv-facelift\nnpm ci\nnpm run build</code></pre>',
      'home.install.edge2': 'Abre <code>edge://extensions</code> y activa <strong>Modo de desarrollador</strong>.',
      'home.install.edge3':
        'Pulsa <strong>Cargar descomprimida</strong> y elige la carpeta descomprimida (o <code>whtv-facelift/extension</code> si compilaste desde el código).',
      'home.install.edge4': 'Recarga <code>https://warhammertv.com/</code> o abre una pestaña nueva.',
      'home.install.edgeNote':
        '<strong>Nota:</strong> es una extensión desempaquetada de desarrollo: Edge puede mostrar el aviso habitual de «extensiones en modo desarrollador». Es normal y no afecta al funcionamiento. No pide permisos para otros sitios: solo se ejecuta en <code>warhammertv.com</code>.',
      'home.install.tmTag': 'Alternativa',
      'home.install.tmTitle': 'Tampermonkey o Violentmonkey',
      'home.install.tm1':
        'Instala <strong>Tampermonkey</strong> o <strong>Violentmonkey</strong> desde las extensiones de Edge.',
      'home.install.tm2':
        'Instala <code>whtv-facelift.user.js</code> desde <a href="https://github.com/Rassell/whtv-facelift/releases/latest" rel="noopener">GitHub Releases</a>, o crea un script nuevo en su panel y pega el resultado de <code>dist/whtv-facelift.user.js</code> (ejecuta antes <code>npm run build</code>).',
      'home.install.tm3': 'Recarga <code>https://warhammertv.com/</code>.',
      'home.install.tmNote':
        '<strong>Requisitos:</strong> necesitas tu propia cuenta y suscripción activa de Warhammer TV para el contenido premium, igual que en la web oficial. WHTV Facelift no incluye, desbloquea ni distribuye contenido.',
      'home.faq.eyebrow': 'Preguntas frecuentes',
      'home.faq.title': 'Dudas habituales.',
      'home.faq.q1': '¿Es oficial o está afiliado a Games Workshop o Warhammer TV?',
      'home.faq.a1':
        'No. WHTV Facelift es un proyecto personal e independiente, sin afiliación, patrocinio, respaldo ni asociación con Games Workshop Ltd. ni con Warhammer TV. «Warhammer», «Warhammer TV», «Warhammer+» y sus logotipos son marcas de sus respectivos propietarios. Tienes el detalle en el <a href="#legal">aviso legal</a>.',
      'home.faq.q2': '¿Es gratis?',
      'home.faq.a2':
        'Sí. Es un proyecto personal sin compras, anuncios ni donaciones dentro de la extensión. No obstante, necesitas tu propia suscripción de Warhammer TV para acceder al contenido premium, igual que en la web oficial.',
      'home.faq.q3': '¿Descarga los vídeos o permite ver contenido sin suscripción?',
      'home.faq.a3':
        'No. WHTV Facelift no descarga vídeos ni elude la suscripción, el DRM o el paywall. La reproducción siempre se hace en el reproductor oficial de Warhammer TV con tu sesión.',
      'home.faq.q4': '¿Qué datos recoge?',
      'home.faq.a4':
        'Ninguno se envía al desarrollador. La extensión lee el catálogo y tus datos de usuario (progreso y favoritos) directamente de <code>warhammertv.com</code> con tu sesión, como haría la web original, y guarda una caché local en tu navegador. Sin analítica, anuncios ni rastreadores. Lo explicamos en detalle en la <a href="privacy.html">política de privacidad</a>.',
      'home.faq.q5': '¿Funciona en otros navegadores?',
      'home.faq.a5':
        'Está pensado y probado en Microsoft Edge. Al ser una extensión Chromium (Manifest V3) y un userscript estándar, puede funcionar en otros navegadores basados en Chromium, aunque no está probado ni garantizado.',
      'home.faq.q6': '¿Puedo cambiar el idioma o el tema?',
      'home.faq.a6':
        'Sí. WHTV Facelift detecta el idioma del navegador (español o inglés) y el tema del sistema al abrirse. El botón de ajustes (⚙) de la barra superior permite cambiar entre Español y English y elegir tema Sistema, Oscuro o Claro; tus elecciones se guardan en este navegador. Esta web también sigue el idioma de tu navegador y puedes cambiarlo con el selector ES / EN de la cabecera.',
      'home.faq.q7': '¿Dónde puedo conseguirla?',
      'home.faq.a7':
        'Está disponible en <a href="https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp" rel="noopener">Microsoft Edge Add-ons</a> (versión 1.1.1). La ficha de <a href="https://chromewebstore.google.com/detail/ilgbphnfmbodndekpkpcbnbcelkmnnhg" rel="noopener">Chrome Web Store</a> (versión 1.1.1) está en revisión. Firefox Add-ons (AMO) está planificado. También puedes instalar la última versión desde <a href="https://github.com/Rassell/whtv-facelift/releases/latest" rel="noopener">GitHub Releases</a> como extensión local o userscript.',
      'home.legal.eyebrow': 'Aviso legal',
      'home.legal.title': 'Proyecto no oficial, sin afiliación con Games Workshop.',
      'home.legal.p1':
        '<strong>WHTV Facelift</strong> es un proyecto personal independiente y <strong>no oficial</strong>. No está afiliado, patrocinado, respaldado ni asociado de ninguna forma con <strong>Games Workshop Ltd.</strong>, con <strong>Warhammer TV</strong>, con Warhammer+ ni con ninguna de sus filiales o socios.',
      'home.legal.p2':
        '«Warhammer», «Warhammer TV», «Warhammer+» y sus logotipos, nombres de personajes, ilustraciones, vídeos y demás contenido son marcas registradas y/o propiedad intelectual de Games Workshop Ltd. o de sus respectivos titulares. Las capturas de pantalla de esta web muestran la interfaz de la extensión sobre el sitio oficial <code>warhammertv.com</code> y el contenido del catálogo pertenece a sus titulares; se muestran únicamente con fines ilustrativos y descriptivos de la funcionalidad de la extensión.',
      'home.legal.p3':
        'WHTV Facelift <strong>no descarga, aloja, distribuye ni elude</strong> el sistema de suscripción, DRM o paywall de Warhammer TV: utiliza la sesión del usuario y el reproductor oficial del sitio. Este proyecto no vende ni monetiza el contenido de terceros.',
      'home.legal.p4':
        'Si eres titular de derechos y consideras que algún contenido debe retirarse, escribe a <a href="mailto:sordesos@gmail.com">sordesos@gmail.com</a> y se atenderá lo antes posible.',

      // Privacy page
      'privacy.meta.title': 'Política de privacidad — WHTV Facelift',
      'privacy.meta.description':
        'Política de privacidad de WHTV Facelift (extensión y userscript no oficiales para Warhammer TV): no recopila, transmite ni vende datos personales; todo se procesa localmente en tu navegador.',
      'privacy.hero.eyebrow': 'Legal',
      'privacy.hero.title': 'Política de privacidad',
      'privacy.hero.meta':
        'Última actualización: 19 de diciembre de 2026 · Fuente en el repositorio: <a href="https://github.com/Rassell/whtv-facelift/blob/main/PRIVACY.md" rel="noopener">PRIVACY.md</a>',
      'privacy.intro1':
        'Esta política describe cómo la extensión <strong>WHTV Facelift</strong> (y su versión equivalente en userscript) trata la información cuando la usas en Microsoft Edge o en otro navegador compatible.',
      'privacy.controller':
        '<strong>Responsable / contacto:</strong> Gonzalo Soriano — <a href="mailto:sordesos@gmail.com">sordesos@gmail.com</a><br /><strong>Sitio web:</strong> <a href="https://rassell.github.io/whtv-facelift/">https://rassell.github.io/whtv-facelift/</a>',
      'privacy.toc.label': 'Contenido de la política',
      'privacy.toc.heading': 'Contenido',
      'privacy.toc.summary': 'Resumen',
      'privacy.toc.data': 'Datos a los que accede localmente',
      'privacy.toc.usage': 'Cómo se usa y dónde se guarda',
      'privacy.toc.third': 'Terceros',
      'privacy.toc.controls': 'Tus controles',
      'privacy.toc.minors': 'Menores',
      'privacy.toc.changes': 'Cambios en esta política',
      'privacy.toc.disclaimer': 'Descargo de responsabilidad',
      'privacy.summary.h': 'Resumen',
      'privacy.summary.1':
        'La extensión <strong>no recopila, transmite, vende ni comparte datos personales</strong> con el desarrollador ni con terceros.',
      'privacy.summary.2':
        '<strong>No hay analítica, anuncios, rastreadores ni código remoto</strong>: todo el código JavaScript va incluido en el paquete de la extensión.',
      'privacy.summary.3': 'Todo el procesamiento y almacenamiento ocurre <strong>localmente en tu navegador</strong>.',
      'privacy.summary.4': 'La extensión no tiene servidores propios.',
      'privacy.data.h': 'Datos a los que accede localmente',
      'privacy.data.intro':
        'Para funcionar como una interfaz alternativa de Warhammer TV (<code>https://warhammertv.com</code>), la extensión realiza peticiones al propio sitio web de Warhammer TV, con tu sesión existente, igual que haría la web original:',
      'privacy.data.1':
        '<strong>Contenido del catálogo</strong>: series, temporadas, episodios, miniaturas, sinopsis y playlists que la web de Warhammer TV devuelve en sus endpoints públicos/internos.',
      'privacy.data.2':
        '<strong>Tu sesión de Warhammer TV</strong>: las peticiones se hacen al mismo origen (<code>warhammertv.com</code>) y el navegador adjunta tus cookies de sesión como en cualquier visita normal a la web. La extensión <strong>no lee, guarda ni transmite tus credenciales</strong> ni tus cookies.',
      'privacy.data.3':
        '<strong>Tus datos de usuario de Warhammer TV</strong>: la lista de «Continuar viendo» (progreso de reproducción) y tus favoritos, tal como la API de Warhammer TV los devuelve para tu cuenta, para poder mostrar las secciones «Continuar viendo» y «Mi lista» y el botón «Reanudar».',
      'privacy.usage.h': 'Cómo se usa y dónde se guarda',
      'privacy.usage.1':
        'El catálogo sincronizado (~1,5 MB) y los datos de progreso/favoritos se guardan en el almacenamiento local del navegador para el origen <code>warhammertv.com</code>: <strong>IndexedDB</strong> (base de datos <code>whtvfx-db</code>) y algunos indicadores en <code>localStorage</code> / <code>sessionStorage</code> (por ejemplo, si prefieres ver la web original en esa pestaña, o tus preferencias de idioma y tema de Ajustes).',
      'privacy.usage.2': 'Estos datos <strong>no salen de tu dispositivo</strong> ni se envían al desarrollador.',
      'privacy.usage.3':
        'La extensión no solicita permisos de otros sitios: su content script solo se ejecuta en <code>warhammertv.com</code> (y <code>www.warhammertv.com</code>).',
      'privacy.third.h': 'Terceros',
      'privacy.third.1':
        'Las peticiones de datos van a <strong>Warhammer TV</strong> (<code>warhammertv.com</code> y los dominios que la propia web utiliza para su catálogo y su reproductor oficial, p. ej. Brightcove) y están sujetas a las políticas de privacidad y términos de Warhammer TV / Games Workshop.',
      'privacy.third.2':
        'Al reproducir un vídeo se abre el <strong>reproductor oficial</strong> de Warhammer TV, por lo que aplican sus propias prácticas.',
      'privacy.third.3': 'La extensión no comparte datos con ningún otro tercero.',
      'privacy.controls.h': 'Tus controles',
      'privacy.controls.1':
        'Puedes desactivar o desinstalar la extensión en cualquier momento desde <code>edge://extensions</code>.',
      'privacy.controls.2':
        'Puedes borrar los datos almacenados localmente borrando los datos del sitio <code>warhammertv.com</code> en la configuración de Edge (Privacidad, búsqueda y servicios → Cookies y datos del sitio).',
      'privacy.controls.3':
        'Dentro de la interfaz, el enlace <strong>«Ver la web original»</strong> desactiva el facelift en esa pestaña y muestra la web nativa de Warhammer TV.',
      'privacy.minors.h': 'Menores',
      'privacy.minors.body':
        'La extensión no está dirigida a menores de 13 años y no recopila datos de ningún usuario. El contenido al que da acceso es el del propio servicio Warhammer TV, con sus clasificaciones por edad.',
      'privacy.changes.h': 'Cambios en esta política',
      'privacy.changes.body':
        'Si la extensión cambia la forma en que trata los datos, se actualizará esta política y la fecha de «Última actualización» antes de publicar la nueva versión.',
      'privacy.disclaimer.h': 'Descargo de responsabilidad',
      'privacy.disclaimer.body':
        'WHTV Facelift es un proyecto personal <strong>no oficial</strong> y no está afiliado, patrocinado ni respaldado por Games Workshop. «Warhammer», «Warhammer TV» y sus logotipos son marcas de sus respectivos propietarios. La extensión no descarga contenido ni elude el sistema de suscripción o el reproductor oficial: se limita a reorganizar la interfaz de la web utilizando tu propia sesión.',
    },
  };

  function readStored() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.includes(value) ? value : null;
    } catch (e) {
      return null;
    }
  }

  function store(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Storage may be unavailable (private mode or blocked cookies); ignore.
    }
  }

  function detectBrowserLanguage() {
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || FALLBACK];
    for (const raw of list) {
      const code = String(raw || '').toLowerCase();
      if (code.startsWith('es')) return 'es';
      if (code.startsWith('en')) return 'en';
    }
    return FALLBACK;
  }

  function queryLanguage() {
    try {
      const value = new URLSearchParams(location.search).get('lang');
      return SUPPORTED.includes(value) ? value : null;
    } catch (e) {
      return null;
    }
  }

  function syncUrlLanguage(next) {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', next);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function syncCanonical() {
    const link = document.querySelector('link[rel="canonical"]');
    if (!link) return;
    try {
      const url = new URL(location.href);
      const explicit = queryLanguage();
      if (explicit) url.searchParams.set('lang', explicit);
      else url.searchParams.delete('lang');
      url.hash = '';
      link.setAttribute('href', url.origin + url.pathname + url.search);
    } catch (e) {}
  }

  let lang = queryLanguage() || readStored() || detectBrowserLanguage();
  const root = document.documentElement;

  // Set the language before the body renders and hide it briefly so there is no
  // flash of the wrong language while translations are applied on DOMContentLoaded.
  root.lang = lang;
  root.classList.add('i18n-pending');
  setTimeout(() => root.classList.remove('i18n-pending'), 1500);

  function applyLanguage(next) {
    if (!SUPPORTED.includes(next)) return;
    lang = next;
    const map = I18N[lang] || I18N[FALLBACK];
    root.lang = lang;

    for (const el of document.querySelectorAll('[data-i18n]')) {
      const value = map[el.getAttribute('data-i18n')];
      if (typeof value !== 'string') continue;
      if (el.tagName === 'TITLE') el.textContent = value;
      else el.innerHTML = value;
    }

    for (const el of document.querySelectorAll('[data-i18n-attr]')) {
      const spec = el.getAttribute('data-i18n-attr') || '';
      for (const pair of spec.split(';')) {
        const sep = pair.indexOf(':');
        if (sep < 1) continue;
        const attr = pair.slice(0, sep).trim();
        const key = pair.slice(sep + 1).trim();
        const value = map[key];
        if (typeof value === 'string') el.setAttribute(attr, value);
      }
    }

    for (const btn of document.querySelectorAll('[data-set-lang]')) {
      const active = btn.getAttribute('data-set-lang') === lang;
      btn.setAttribute('aria-pressed', String(active));
    }

    root.classList.remove('i18n-pending');
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyLanguage(lang);
    syncCanonical();

    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('[data-set-lang]') : null;
      if (!target) return;
      const next = target.getAttribute('data-set-lang');
      if (!SUPPORTED.includes(next)) return;
      store(next);
      applyLanguage(next);
      syncUrlLanguage(next);
      syncCanonical();
    });

    // Follow browser language changes only while the user has not chosen manually.
    window.addEventListener('languagechange', () => {
      if (queryLanguage() || readStored()) return;
      const next = detectBrowserLanguage();
      if (next !== lang) applyLanguage(next);
    });

    // Keep multiple open tabs in sync when a language is chosen in another tab.
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY || queryLanguage()) return;
      if (SUPPORTED.includes(event.newValue)) applyLanguage(event.newValue);
      else if (!event.newValue) applyLanguage(detectBrowserLanguage());
    });
  });
})();
