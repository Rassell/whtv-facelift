/* WHTV Facelift — application logic (single-file userscript core) */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- */
  /* Dev teardown (allows re-injection without reloading)             */
  /* ---------------------------------------------------------------- */

  try {
    if (typeof window.__whtvfxTeardown === 'function') window.__whtvfxTeardown();
  } catch (e) {}

  const STYLES = typeof __WHTVFX_STYLES__ !== 'undefined' ? __WHTVFX_STYLES__ : '';
  const CACHE_VERSION = 4;
  const CACHE_KEY = 'catalog';
  const SERIES_STALE = 24 * 60 * 60 * 1000; // individual series re-sync after 24h
  const QUICK_REFRESH = 3 * 60 * 1000; // refresh playlists + user feeds after 3 min
  const ORIGIN = location.origin;
  const PLAYER_SCREEN = 'c7e447b5-79a0-4a2b-b084-1bd42d2125d1';

  /* ---------------------------------------------------------------- */
  /* Constants: catalog seeds, categories, playlists                  */
  /* ---------------------------------------------------------------- */

  const SEED_SERIES = [
    '31276',
    '31316',
    '31273',
    '25865',
    '25858',
    '25756',
    '25852',
    '25843',
    '25828',
    '25832',
    '25830',
    '25791',
    '25758',
    '25749',
    '25647',
    '25010',
    '24992',
    '25780',
    '25751',
    '25054',
    '24988',
    '25401',
    '24905',
    '25089',
    '25161',
    '25526',
    '25244',
    '31474',
    '25352',
    '25542',
    '25502',
    '31947',
    '25337',
    '25354',
    '31477',
    '25799',
    '31726',
    '31675',
    '31917',
    '31467',
    '25163',
    '25242',
    '31925',
    '31961',
    '25113',
    '29989',
    '31793',
    '25871',
  ];

  /* ---------------------------------------------------------------- */
  /* Settings: language (auto-detected from browser) and theme         */
  /* ---------------------------------------------------------------- */

  const LANG_KEY = 'whtvfx:lang';
  const THEME_KEY = 'whtvfx:theme';
  const SIDEBAR_KEY = 'whtvfx:sidebar';
  const WATCHED_KEY = 'whtvfx:watched';
  const SUPPORTED_LANGS = ['es', 'en'];
  const THEME_MODES = ['system', 'dark', 'light'];
  const LIGHT_BG = '#f4f1ea';
  const DARK_BG = '#090a0c';

  function readStored(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storeValue(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function detectBrowserLanguage() {
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (const raw of list) {
      const code = String(raw || '').toLowerCase();
      if (code.startsWith('es')) return 'es';
      if (code.startsWith('en')) return 'en';
    }
    return 'en';
  }

  const savedLang = readStored(LANG_KEY);
  let LANG = SUPPORTED_LANGS.includes(savedLang) ? savedLang : detectBrowserLanguage();
  const savedTheme = readStored(THEME_KEY);
  let THEME_MODE = THEME_MODES.includes(savedTheme) ? savedTheme : 'system';
  const DARK_SCHEME = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function resolvedTheme() {
    if (THEME_MODE === 'dark' || THEME_MODE === 'light') return THEME_MODE;
    return DARK_SCHEME && !DARK_SCHEME.matches ? 'light' : 'dark';
  }

  function themeBackground() {
    return resolvedTheme() === 'light' ? LIGHT_BG : DARK_BG;
  }

  const I18N = {
    es: {
      'nav.explore': 'Explorar',
      'nav.home': 'Inicio',
      'nav.shows': 'Series',
      'nav.continue': 'Continuar viendo',
      'nav.list': 'Mi lista',
      'nav.categories': 'Categorías',
      'nav.sync': 'Actualizar catálogo',
      'nav.native': 'Ver la web original',
      'nav.label': 'Navegación principal',
      'nav.open_menu': 'Abrir menú',
      'nav.collapse': 'Contraer menú lateral',
      'nav.expand': 'Expandir menú lateral',
      'nav.brand_home': 'WHTV Facelift, inicio',
      'native.reactivate': 'Activar Facelift',
      'topbar.search_placeholder': 'Buscar series, episodios, temas…',
      'topbar.search_aria': 'Buscar en el catálogo',
      'topbar.session': 'Sesión activa',
      'topbar.session_title': 'Se usa tu sesión iniciada de Warhammer TV',
      'settings.title': 'Ajustes',
      'settings.language': 'Idioma',
      'settings.theme': 'Tema',
      'settings.system': 'Sistema',
      'settings.dark': 'Oscuro',
      'settings.light': 'Claro',
      'settings.note': 'Se guarda en este navegador.',
      'sync.updating': 'Actualizando…',
      'sync.updated': 'Catálogo actualizado {ago}',
      'sync.no_connection': 'No se pudo conectar con Warhammer TV',
      'auto.score_summary': 'Banda sonora original de {title}, disponible para escuchar en Warhammer TV.',
      'boot.loading': 'Cargando tu biblioteca…',
      'boot.preparing': 'Preparando tu biblioteca…',
      'boot.gathering': 'Reuniendo series y novedades…',
      'boot.syncing': 'Sincronizando series… {done}/{total}',
      'boot.syncing_zero': 'Preparando catálogo…',
      'boot.saving': 'Guardando catálogo…',
      'boot.ready': '¡Listo!',
      'boot.note':
        'Se usa tu sesión de Warhammer TV y el reproductor oficial. La primera vez se descarga el catálogo de series (unos segundos); después queda en caché local.',
      'boot.error': 'No se pudo cargar el catálogo. Comprueba tu conexión e inténtalo de nuevo.',
      'boot.retry': 'Reintentar',
      'boot.retrying': 'Reintentando…',
      'time.now': 'ahora mismo',
      'time.min': 'hace {n} min',
      'time.hour': 'hace {n} h',
      'time.day': 'hace 1 día',
      'time.days': 'hace {n} días',
      'cat.animations.name': 'Animaciones',
      'cat.animations.label': 'Animación',
      'cat.animations.blurb': 'Series animadas originales de Warhammer+',
      'cat.painting.name': 'Pintura y modelismo',
      'cat.painting.label': 'Pintura',
      'cat.painting.blurb': 'Masterclass, técnicas, proyectos y hobby',
      'cat.battles.name': 'Batallas y partidas',
      'cat.battles.label': 'Batalla',
      'cat.battles.blurb': 'Battle Reports, tácticas y campañas de mesa',
      'cat.lore.name': 'Lore y libros',
      'cat.lore.label': 'Lore',
      'cat.lore.blurb': 'Historia, personajes y Black Library',
      'cat.shows.name': 'Charlas y programas',
      'cat.shows.label': 'Programa',
      'cat.shows.blurb': 'Talk shows, concursos y detrás de las cámaras',
      'cat.scores.name': 'Bandas sonoras',
      'cat.scores.label': 'Banda sonora',
      'cat.scores.blurb': 'Scores originales de las animaciones',
      'row.new_releases': 'Nuevos estrenos',
      'row.top10': 'Top 10 de la semana',
      'row.exclusive': 'Exclusivos Warhammer+',
      'row.animations': 'Animaciones originales',
      'row.animation_eps': 'Episodios de animación',
      'row.talks': 'Charlas y programas',
      'row.free': 'Gratis para todos',
      'row.trailers': 'Tráilers cinematográficos',
      'common.free': 'Gratis',
      'common.resume': 'Reanudar',
      'common.play': 'Reproducir',
      'common.episode': 'Episodio',
      'common.special': 'Especial',
      'common.seasons_one': '1 temporada',
      'common.seasons_many': '{n} temporadas',
      'common.episodes_one': '1 episodio',
      'common.episodes_many': '{n} episodios',
      'common.season_n': 'Temporada {n}',
      'common.browse_series': 'Explorar series',
      'common.view_all': 'Ver todo',
      'common.view_category': 'Ver categoría',
      'common.more_from': 'Más de {name}',
      'common.count_series_one': '1 serie',
      'common.count_series_many': '{n} series',
      'common.suggestion_meta': '{n} series · {blurb}',
      'common.category_fallback': 'Serie',
      'watch.pct': '{pct}% visto',
      'watch.left': 'quedan ~{time}',
      'watch.pct_left': '{pct}% visto · quedan ~{time}',
      'status.in_progress': 'En curso · {pct}%',
      'status.watched': 'Visto',
      'watch.mark_watched': 'Marcar como visto',
      'watch.mark_unwatched': 'Quitar marca de visto',
      'watch.mark_short': 'Marcar visto',
      'hero.continue': 'Continuar viendo',
      'hero.featured': 'Destacado',
      'hero.resume': 'Reanudar · {pct}%',
      'hero.watch_show': 'Ver serie',
      'hero.play_first': 'Reproducir E1',
      'aria.play_title': 'Reproducir {title}',
      'aria.scroll_left': 'Desplazar a la izquierda',
      'aria.scroll_right': 'Desplazar a la derecha',
      'shows.eyebrow': 'Catálogo',
      'shows.all_title': 'Todas las series',
      'shows.sub_all':
        '{total} títulos organizados en {cats} categorías: animaciones, pintura, batallas, lore, programas y bandas sonoras.',
      'shows.filter_placeholder': 'Filtrar por título…',
      'shows.filter_aria': 'Filtrar series',
      'shows.sort_aria': 'Ordenar series',
      'shows.sort_az': 'Orden A–Z',
      'shows.sort_year': 'Más recientes',
      'shows.sort_eps': 'Más episodios',
      'shows.chip_all': 'Todas',
      'shows.empty': 'No hay series que coincidan con el filtro.',
      'show.back': 'Series',
      'show.notfound_title': 'No encontramos esta serie',
      'show.notfound_text': 'Puede que ya no esté disponible en el catálogo de Warhammer TV.',
      'show.all_series': 'Ver todas las series',
      'show.resume_btn': 'Reanudar {se} · {pct}%',
      'show.start_over': 'Empezar desde el principio',
      'show.play_btn': 'Reproducir {se}',
      'show.no_eps': 'Sin episodios disponibles',
      'show.unavailable': 'No disponible',
      'show.included': 'Incluido con Warhammer+',
      'show.episodes': 'Episodios',
      'show.no_eps_series': 'Esta serie todavía no tiene episodios disponibles en Warhammer TV.',
      'show.no_eps_season': 'No hay episodios disponibles en esta temporada.',
      'show.seasons_aria': 'Temporadas',
      'search.eyebrow': 'Búsqueda',
      'search.title': '¿Qué te apetece ver?',
      'search.subtitle_html':
        'Busca por título, personaje, tema o categoría. Prueba con <em>astartes</em>, <em>pintura</em>, <em>battle report</em>, <em>lore</em> o <em>blacktalon</em>.',
      'search.results_html': 'Resultados para “{q}”: <strong>{series}</strong> series y <strong>{episodes}</strong> episodios',
      'search.no_results': 'Sin resultados para “{q}”',
      'search.none_title': 'Nada por aquí…',
      'search.none_text': 'Prueba con otro título, personaje o categoría. También puedes explorar todas las series del catálogo.',
      'search.series_heading': 'Series',
      'search.episodes_heading': 'Episodios',
      'list.eyebrow': 'Tu colección',
      'list.title': 'Mi lista',
      'list.sub_one': '1 serie guardada en Warhammer TV.',
      'list.sub_many': '{n} series guardadas en Warhammer TV.',
      'list.sub_empty': 'Aquí aparecerán las series que marques como favoritas en Warhammer TV.',
      'list.empty_title': 'Tu lista está vacía',
      'list.empty_text': 'Marca series con el corazón en la web de Warhammer TV y aparecerán aquí automáticamente.',
      'continue.eyebrow': 'Tu progreso',
      'continue.title': 'Continuar viendo',
      'continue.sub_active': 'Retoma justo donde lo dejaste.',
      'continue.sub_empty': 'Cuando empieces a ver algo, aparecerá aquí para retomarlo fácilmente.',
      'continue.empty_title': 'No tienes nada a medias',
      'continue.empty_text': 'Explora el catálogo y empieza por cualquier serie o episodio.',
      'player.library': 'Biblioteca',
      'player.episodes': 'Episodios',
    },
    en: {
      'nav.explore': 'Explore',
      'nav.home': 'Home',
      'nav.shows': 'Series',
      'nav.continue': 'Continue watching',
      'nav.list': 'My list',
      'nav.categories': 'Categories',
      'nav.sync': 'Refresh catalog',
      'nav.native': 'View original site',
      'nav.label': 'Main navigation',
      'nav.open_menu': 'Open menu',
      'nav.collapse': 'Collapse sidebar',
      'nav.expand': 'Expand sidebar',
      'nav.brand_home': 'WHTV Facelift, home',
      'native.reactivate': 'Enable Facelift',
      'topbar.search_placeholder': 'Search series, episodes, topics…',
      'topbar.search_aria': 'Search the catalog',
      'topbar.session': 'Session active',
      'topbar.session_title': 'Uses your signed-in Warhammer TV session',
      'settings.title': 'Settings',
      'settings.language': 'Language',
      'settings.theme': 'Theme',
      'settings.system': 'System',
      'settings.dark': 'Dark',
      'settings.light': 'Light',
      'settings.note': 'Saved in this browser.',
      'sync.updating': 'Updating…',
      'sync.updated': 'Catalog updated {ago}',
      'sync.no_connection': "Couldn't connect to Warhammer TV",
      'auto.score_summary': 'Original score from {title}, available to listen to on Warhammer TV.',
      'boot.loading': 'Loading your library…',
      'boot.preparing': 'Preparing your library…',
      'boot.gathering': 'Gathering shows and releases…',
      'boot.syncing': 'Syncing series… {done}/{total}',
      'boot.syncing_zero': 'Preparing catalog…',
      'boot.saving': 'Saving catalog…',
      'boot.ready': 'Ready!',
      'boot.note':
        'Uses your Warhammer TV session and the official player. The first time the series catalog is downloaded (a few seconds); after that it stays cached locally.',
      'boot.error': "Couldn't load the catalog. Check your connection and try again.",
      'boot.retry': 'Retry',
      'boot.retrying': 'Retrying…',
      'time.now': 'just now',
      'time.min': '{n} min ago',
      'time.hour': '{n} h ago',
      'time.day': '1 day ago',
      'time.days': '{n} days ago',
      'cat.animations.name': 'Animation',
      'cat.animations.label': 'Animation',
      'cat.animations.blurb': 'Original animated series from Warhammer+',
      'cat.painting.name': 'Painting & hobby',
      'cat.painting.label': 'Painting',
      'cat.painting.blurb': 'Masterclasses, techniques, projects and hobby',
      'cat.battles.name': 'Battles & tabletop',
      'cat.battles.label': 'Battle',
      'cat.battles.blurb': 'Battle Reports, tabletop tactics and campaigns',
      'cat.lore.name': 'Lore & books',
      'cat.lore.label': 'Lore',
      'cat.lore.blurb': 'History, characters and Black Library',
      'cat.shows.name': 'Talk shows',
      'cat.shows.label': 'Show',
      'cat.shows.blurb': 'Talk shows, quizzes and behind the scenes',
      'cat.scores.name': 'Soundtracks',
      'cat.scores.label': 'Soundtrack',
      'cat.scores.blurb': 'Original scores from the animations',
      'row.new_releases': 'New releases',
      'row.top10': 'Top 10 this week',
      'row.exclusive': 'Exclusive Warhammer+',
      'row.animations': 'Original animations',
      'row.animation_eps': 'Animation episodes',
      'row.talks': 'Talk shows & more',
      'row.free': 'Free to watch',
      'row.trailers': 'Cinematic trailers',
      'common.free': 'Free',
      'common.resume': 'Resume',
      'common.play': 'Play',
      'common.episode': 'Episode',
      'common.special': 'Special',
      'common.seasons_one': '1 season',
      'common.seasons_many': '{n} seasons',
      'common.episodes_one': '1 episode',
      'common.episodes_many': '{n} episodes',
      'common.season_n': 'Season {n}',
      'common.browse_series': 'Browse series',
      'common.view_all': 'View all',
      'common.view_category': 'View category',
      'common.more_from': 'More in {name}',
      'common.count_series_one': '1 series',
      'common.count_series_many': '{n} series',
      'common.suggestion_meta': '{n} series · {blurb}',
      'common.category_fallback': 'Series',
      'watch.pct': '{pct}% watched',
      'watch.left': '~{time} left',
      'watch.pct_left': '{pct}% watched · ~{time} left',
      'status.in_progress': 'In progress · {pct}%',
      'status.watched': 'Watched',
      'watch.mark_watched': 'Mark as watched',
      'watch.mark_unwatched': 'Mark as unwatched',
      'watch.mark_short': 'Mark watched',
      'hero.continue': 'Continue watching',
      'hero.featured': 'Featured',
      'hero.resume': 'Resume · {pct}%',
      'hero.watch_show': 'View series',
      'hero.play_first': 'Play E1',
      'aria.play_title': 'Play {title}',
      'aria.scroll_left': 'Scroll left',
      'aria.scroll_right': 'Scroll right',
      'shows.eyebrow': 'Catalog',
      'shows.all_title': 'All series',
      'shows.sub_all': '{total} titles organized in {cats} categories: animation, painting, battles, lore, talk shows and soundtracks.',
      'shows.filter_placeholder': 'Filter by title…',
      'shows.filter_aria': 'Filter series',
      'shows.sort_aria': 'Sort series',
      'shows.sort_az': 'Sort A–Z',
      'shows.sort_year': 'Newest',
      'shows.sort_eps': 'Most episodes',
      'shows.chip_all': 'All',
      'shows.empty': 'No series match this filter.',
      'show.back': 'Series',
      'show.notfound_title': 'Series not found',
      'show.notfound_text': 'It may no longer be available in the Warhammer TV catalog.',
      'show.all_series': 'Browse all series',
      'show.resume_btn': 'Resume {se} · {pct}%',
      'show.start_over': 'Start from the beginning',
      'show.play_btn': 'Play {se}',
      'show.no_eps': 'No episodes available',
      'show.unavailable': 'Unavailable',
      'show.included': 'Included with Warhammer+',
      'show.episodes': 'Episodes',
      'show.no_eps_series': 'This series has no episodes available on Warhammer TV yet.',
      'show.no_eps_season': 'No episodes available in this season.',
      'show.seasons_aria': 'Seasons',
      'search.eyebrow': 'Search',
      'search.title': 'What do you feel like watching?',
      'search.subtitle_html':
        'Search by title, character, topic or category. Try <em>astartes</em>, <em>painting</em>, <em>battle report</em>, <em>lore</em> or <em>blacktalon</em>.',
      'search.results_html': 'Results for “{q}”: <strong>{series}</strong> series and <strong>{episodes}</strong> episodes',
      'search.no_results': 'No results for “{q}”',
      'search.none_title': 'Nothing here…',
      'search.none_text': 'Try another title, character or category. You can also browse all series in the catalog.',
      'search.series_heading': 'Series',
      'search.episodes_heading': 'Episodes',
      'list.eyebrow': 'Your collection',
      'list.title': 'My list',
      'list.sub_one': '1 series saved on Warhammer TV.',
      'list.sub_many': '{n} series saved on Warhammer TV.',
      'list.sub_empty': 'Series you mark as favorites on Warhammer TV will appear here.',
      'list.empty_title': 'Your list is empty',
      'list.empty_text': 'Mark series with the heart on the Warhammer TV site and they will show up here automatically.',
      'continue.eyebrow': 'Your progress',
      'continue.title': 'Continue watching',
      'continue.sub_active': 'Pick up right where you left off.',
      'continue.sub_empty': 'When you start watching something, it will appear here so you can pick it up easily.',
      'continue.empty_title': 'Nothing in progress',
      'continue.empty_text': 'Explore the catalog and start with any series or episode.',
      'player.library': 'Library',
      'player.episodes': 'Episodes',
    },
  };

  function t(key, vars) {
    const dict = I18N[LANG] || I18N.es;
    let text = dict[key] != null ? dict[key] : I18N.es[key] != null ? I18N.es[key] : key;
    if (vars) {
      for (const k of Object.keys(vars)) text = text.split('{' + k + '}').join(String(vars[k]));
    }
    return text;
  }

  function plural(count, oneKey, manyKey) {
    return t(count === 1 ? oneKey : manyKey, { n: count });
  }

  function seCode(seasonNumber, epPos) {
    return (LANG === 'es' ? 'T' : 'S') + seasonNumber + ' E' + epPos;
  }

  function sCode(seasonNumber) {
    return (LANG === 'es' ? 'T' : 'S') + seasonNumber;
  }

  function seriesCountLabel(n) {
    return n === 1 ? t('common.count_series_one') : t('common.count_series_many', { n });
  }

  const CATEGORY_DEFS = [
    {
      id: 'animations',
      icon: 'star',
      keywords: 'animation animated animacion animaciones anime original',
    },
    {
      id: 'painting',
      icon: 'brush',
      keywords: 'painting paint hobby modelismo pintura miniatures masterclass colour color conversion',
    },
    {
      id: 'battles',
      icon: 'dice',
      keywords: 'battle report gaming game batallas partidas tabletop campaign arena',
    },
    {
      id: 'lore',
      icon: 'book',
      keywords: 'lore books reading black library novel historia libros autores',
    },
    {
      id: 'shows',
      icon: 'mic',
      keywords: 'talk show podcast trivia quiz entrevistas programas trailers',
    },
    {
      id: 'scores',
      icon: 'music',
      keywords: 'score soundtrack music banda sonora original score tracks',
    },
  ];
  let CATEGORIES = [];
  let CATEGORY_BY_ID = {};

  function rebuildCategories() {
    CATEGORIES = CATEGORY_DEFS.map((c) => ({
      ...c,
      name: t('cat.' + c.id + '.name'),
      label: t('cat.' + c.id + '.label'),
      blurb: t('cat.' + c.id + '.blurb'),
    }));
    CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
  }
  rebuildCategories();

  const SERIES_CATEGORY = {
    // Animations
    24988: 'animations',
    25401: 'animations',
    24905: 'animations',
    25089: 'animations',
    25526: 'animations',
    31474: 'animations',
    25542: 'animations',
    25502: 'animations',
    31947: 'animations',
    25337: 'animations',
    31477: 'animations',
    25799: 'animations',
    31726: 'animations',
    31675: 'animations',
    25113: 'animations',
    29989: 'animations',
    31793: 'animations',
    // Original scores
    25161: 'scores',
    25244: 'scores',
    25352: 'scores',
    25354: 'scores',
    31917: 'scores',
    25163: 'scores',
    25242: 'scores',
    31925: 'scores',
    31961: 'scores',
    // Painting & hobby
    24992: 'painting',
    25751: 'painting',
    25758: 'painting',
    25858: 'painting',
    31467: 'painting',
    25791: 'painting',
    25865: 'painting',
    // Battles & tabletop
    31316: 'battles',
    31273: 'battles',
    25749: 'battles',
    25647: 'battles',
    25843: 'battles',
    // Lore & books
    25010: 'lore',
    31276: 'lore',
    25830: 'lore',
    25780: 'lore',
    // Talks & shows
    25054: 'shows',
    25852: 'shows',
    25828: 'shows',
    25832: 'shows',
    25756: 'shows',
    25871: 'shows',
  };

  const HOME_PLAYLISTS = [
    { pid: 4, key: 'row.new_releases' },
    { pid: 51, key: 'row.top10' },
    { pid: 6, key: 'row.exclusive' },
    { pid: 34, key: 'row.animations' },
    { pid: 43, key: 'row.animation_eps' },
    { pid: 13, key: 'row.talks' },
    { pid: 19, key: 'row.free' },
    { pid: 20, key: 'row.trailers' },
  ].map((f) => ({
    ...f,
    url:
      'https://zapp-gw.web.app/beacon/filtered-playlists/' +
      f.pid +
      '/assets?layout_id=444&loadPlaylist=true&subscription=context-entry&include_total=true&limit=100',
  }));

  const CW_FEED =
    'https://zapp-gw.web.app/beacon/user-data/bookmarks?layout_id=374&asset_type=movies,series,episodes,channels&overrideFeedTitle=Continue%20Watching&loadPlaylist=true';
  const FAV_FEED = 'https://zapp-gw.web.app/beacon/user-data/favorites?layout_id=363&asset_type=movies,series,seasons,episodes,channels,';

  /* ---------------------------------------------------------------- */
  /* Tiny DOM helpers                                                  */
  /* ---------------------------------------------------------------- */

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ESC_MAP[c]);
  const $id = (id) => (sh ? sh.getElementById(id) : null);
  const pad2 = (n) => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const pctOf = (p) => Math.round(clamp(Number(p) || 0, 0, 1) * 100);

  function clean(s) {
    return String(s == null ? '' : s)
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normText(s) {
    return String(s == null ? '' : s)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function initialOf(title) {
    const m = String(title || '').match(/[A-Za-z0-9À-ÿ]/);
    return m ? m[0].toUpperCase() : 'W';
  }

  function fmtMin(m) {
    const n = Number(m);
    if (!n || Number.isNaN(n)) return '';
    if (n >= 60) {
      const h = Math.floor(n / 60);
      const r = n % 60;
      return r ? h + ' h ' + r + ' min' : h + ' h';
    }
    return n + ' min';
  }

  function validYear(y) {
    const s = String(y == null ? '' : y).trim();
    return /^(19|20)\d{2}$/.test(s) ? s : '';
  }

  function timeAgo(ts) {
    if (!ts) return t('time.now');
    const diff = Date.now() - ts;
    if (diff < 60000) return t('time.now');
    const min = Math.round(diff / 60000);
    if (min < 60) return t('time.min', { n: min });
    const h = Math.round(min / 60);
    if (h < 24) return t('time.hour', { n: h });
    const d = Math.round(h / 24);
    return d === 1 ? t('time.day') : t('time.days', { n: d });
  }

  /* ---------------------------------------------------------------- */
  /* Icons                                                             */
  /* ---------------------------------------------------------------- */

  const svg = (body, size) =>
    '<svg width="' +
    (size || 18) +
    '" height="' +
    (size || 18) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    body +
    '</svg>';

  const ICONS = {
    home: svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
    shows: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M8 4v16M16 4v16M3 9.5h5M3 14.5h5M16 9.5h5M16 14.5h5"/>'),
    playCircle: svg('<circle cx="12" cy="12" r="9"/><path d="m10 8.3 5.6 3.7-5.6 3.7z" fill="currentColor" stroke="none"/>'),
    bookmark: svg('<path d="M6.5 3h11a1 1 0 0 1 1 1v17l-6.5-4.4L5.5 21V4a1 1 0 0 1 1-1z"/>'),
    star: svg('<path d="m12 3 2.3 6.1L20.5 12l-6.2 2.9L12 21l-2.3-6.1L3.5 12l6.2-2.9z"/>'),
    brush: svg(
      '<path d="M18.7 3.3c-3.1.6-7.8 4.5-10 8.2l2.8 2.8c3.7-2.2 7.6-6.9 8.2-10z"/><path d="M8.9 14.1c-2 .1-3.3 1.1-4.2 2.5-.6 1-1.2 1.8-2.1 2.4 2.5.9 5.5.5 7.1-1.3"/>',
    ),
    dice: svg(
      '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="15" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="9" r="1.1" fill="currentColor" stroke="none"/><circle cx="9" cy="15" r="1.1" fill="currentColor" stroke="none"/>',
    ),
    book: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3M8.5 21h7"/>'),
    music: svg('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>', 17),
    play: svg('<path d="M7.5 4.8v14.4L19.5 12z" fill="currentColor" stroke="none"/>', 15),
    playSmall: svg('<path d="M8 5.2v13.6L18.8 12z" fill="currentColor" stroke="none"/>', 12),
    playOutline: svg('<circle cx="12" cy="12" r="9"/><path d="m10 8.3 5.6 3.7-5.6 3.7z" fill="currentColor" stroke="none"/>', 15),
    refresh: svg(
      '<path d="M20 11a8 8 0 0 0-14.6-4.2L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4.2L20 16"/><path d="M20 20v-4h-4"/>',
      15,
    ),
    chevronLeft: svg('<path d="m14.5 5-7 7 7 7"/>', 18),
    chevronRight: svg('<path d="m9.5 5 7 7-7 7"/>', 18),
    arrowLeft: svg('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>', 15),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 19),
    close: svg('<path d="m6 6 12 12M18 6 6 18"/>', 12),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7"/>', 14),
    settings: svg(
      '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.65 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.09A1.7 1.7 0 0 0 10.13 3V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.09a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.03z"/>',
      18,
    ),
    sun: svg(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      13,
    ),
    moon: svg('<path d="M20.4 14.2A8.5 8.5 0 0 1 9.8 3.6 8.5 8.5 0 1 0 20.4 14.2z"/>', 13),
    monitor: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', 13),
  };

  /* ---------------------------------------------------------------- */
  /* IndexedDB (with localStorage fallback)                           */
  /* ---------------------------------------------------------------- */

  const DB_NAME = 'whtvfx-db';
  const DB_STORE = 'kv';
  let dbPromise = null;
  let idbBroken = false;

  function openDB() {
    if (idbBroken || typeof indexedDB === 'undefined') return Promise.reject(new Error('idb unavailable'));
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('idb error'));
      }).catch((e) => {
        idbBroken = true;
        throw e;
      });
    }
    return dbPromise;
  }

  async function idbGet(key) {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      try {
        return JSON.parse(localStorage.getItem('whtvfx:' + key) || 'null');
      } catch (e2) {
        return null;
      }
    }
  }

  async function idbSet(key, value) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('tx aborted'));
      });
    } catch (e) {
      try {
        localStorage.setItem('whtvfx:' + key, JSON.stringify(value));
      } catch (e2) {}
    }
  }

  /* ---------------------------------------------------------------- */
  /* Data fetching & normalization                                    */
  /* ---------------------------------------------------------------- */

  async function fetchFeed(feedUrl, fresh) {
    const url = '/api/client-feed?feed-url=' + encodeURIComponent(feedUrl) + '&language=en' + (fresh ? '&force-fresh=true' : '');
    const res = await fetch(url, { credentials: 'include', headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('feed HTTP ' + res.status);
    return res.json();
  }

  function pickImgs(mediaGroup) {
    const m = {};
    for (const mg of mediaGroup || []) {
      for (const mi of mg.media_item || []) {
        if (mi && mi.key && mi.src && !m[mi.key]) m[mi.key] = mi.src;
      }
    }
    const pick = (...keys) => {
      for (const k of keys) if (m[k]) return m[k];
      return '';
    };
    return {
      raw: m,
      image_base: pick('image_base', 'image'),
      poster: pick('poster', 'image_base', 'backdrop', 'banner', 'thumbnail'),
      backdrop: pick('backdrop', 'banner', 'thumbnail', 'image_base'),
      thumb: pick('thumbnail', 'banner', 'backdrop', 'image_base'),
    };
  }

  function normalizeSeriesAsset(entry, now) {
    const ext = entry.extensions || {};
    const imgs = pickImgs(entry.media_group);
    const seasons = (ext.seasons || []).map((s, i) => ({
      index: i + 1,
      id: String(s.id || ''),
      number: Number.isFinite(Number(s.number)) ? Number(s.number) : i + 1,
      title: clean(s.title) || 'Temporada ' + (i + 1),
      episodes: [],
    }));
    return {
      id: String(entry.id),
      title: clean(entry.title) || 'Sin título',
      summary: clean(entry.summary || ext.description || ''),
      year: validYear(ext.year) || validYear(entry.published),
      genres: clean(ext.genres || ''),
      free: !!ext.free,
      age: (ext.age_rating && ext.age_rating.name) || '',
      imgs,
      seasons,
      syncedAt: now,
    };
  }

  function normalizeEpisode(entry) {
    const ext = entry.extensions || {};
    const imgs = pickImgs(entry.media_group);
    let webLink = entry._webLink || '';
    if (!webLink && entry.link && entry.link.href) {
      webLink = '/player?self-link=' + encodeURIComponent(entry.link.href) + '&screen-id=' + PLAYER_SCREEN;
    }
    return {
      id: String(entry.id),
      title: clean(entry.title || ext.original_name) || 'Episodio',
      summary: clean(entry.summary || ext.description || ''),
      num: ext.episode_number == null ? null : ext.episode_number,
      length: ext.length || '',
      age: (ext.age_rating && ext.age_rating.name) || '',
      year: validYear(ext.year) || validYear(entry.published),
      free: !!ext.free,
      webLink,
      img: imgs.image_base || imgs.poster || imgs.backdrop || '',
    };
  }

  function autoSummary(series) {
    const label = CATEGORY_BY_ID[SERIES_CATEGORY[series.id] || ''] || null;
    if (label && label.id === 'scores') {
      const title = series.title.replace(/\s*[-–—]?\s*original score\s*$/i, '');
      return t('auto.score_summary', { title });
    }
    return '';
  }

  async function fetchSeriesBundle(id, now) {
    const a = await fetchFeed('https://zapp-gw.web.app/beacon/assets/' + encodeURIComponent(id) + '?overrideType=video', false);
    const entry = (a.entry || [])[0];
    if (!entry) throw new Error('Serie sin datos: ' + id);
    const series = normalizeSeriesAsset(entry, now);
    if (!series.seasons.length) {
      // Unknown/new series without a seasons array: try the first season endpoint as a fallback.
      const f = await fetchFeed(
        'https://zapp-gw.web.app/beacon/series/' +
          encodeURIComponent(id) +
          '/episodes?seasonNum=1&layout_id=363&loadPlaylist=true&include_total=true&limit=100',
        false,
      );
      if ((f.entry || []).length) {
        series.seasons.push({
          index: 1,
          id: '',
          number: 1,
          title: clean(f.title) || 'Episodios',
          episodes: (f.entry || []).map((e) => normalizeEpisode(e)),
        });
      }
    }
    for (const season of series.seasons) {
      try {
        const f = await fetchFeed(
          'https://zapp-gw.web.app/beacon/series/' +
            encodeURIComponent(id) +
            '/episodes?seasonNum=' +
            season.index +
            '&layout_id=363&loadPlaylist=true&include_total=true&limit=100',
          false,
        );
        season.episodes = (f.entry || []).map((e) => normalizeEpisode(e));
      } catch (e) {
        season.episodes = season.episodes || [];
      }
    }
    if (!series.summary) {
      let desc = '';
      outer: for (const s of series.seasons) {
        for (const ep of s.episodes) {
          if (ep.summary) {
            desc = ep.summary;
            break outer;
          }
        }
      }
      series.summary = desc || autoSummary(series);
    }
    return series;
  }

  function normalizePlaylistEntry(e) {
    const ext = e.extensions || {};
    const imgs = pickImgs(e.media_group);
    const type = (e.type && e.type.value) || '';
    const social = String(ext.social_url || '');
    const m = social.match(/\/tv-show\/(\d+)-/);
    return {
      id: String(e.id),
      type,
      title: clean(e.title),
      summary: clean(e.summary || ext.description || ''),
      img: imgs.image_base || imgs.backdrop || imgs.poster || '',
      seriesId: m ? m[1] : type === 'series' ? String(e.id) : '',
      length: ext.length || '',
      age: (ext.age_rating && ext.age_rating.name) || '',
      free: !!ext.free,
      webLink: e._webLink || '',
    };
  }

  function normalizeUserEntry(e) {
    const ext = e.extensions || {};
    return {
      id: String(e.id),
      type: (e.type && e.type.value) || '',
      title: clean(e.title),
      webLink: e._webLink || '',
      progress: Number(ext.progress) || 0,
      resumeTime: Number(ext.resumeTime) || 0,
      length: ext.length || '',
      social: ext.social_url || '',
    };
  }

  function categoryFor(series) {
    if (SERIES_CATEGORY[series.id]) return SERIES_CATEGORY[series.id];
    const hay = normText([series.title, series.summary, series.genres].join(' '));
    if (/score|soundtrack/.test(hay)) return 'scores';
    if (hay.includes('animation') || hay.includes('animated')) return 'animations';
    if (hay.includes('painting') || hay.includes('paint') || hay.includes('model')) return 'painting';
    if (hay.includes('battle') || hay.includes('game') || hay.includes('gaming')) return 'battles';
    if (hay.includes('lore') || hay.includes('book') || hay.includes('novel')) return 'lore';
    return 'shows';
  }

  function playUrl(link) {
    if (!link) return '';
    const s = String(link);
    if (/^https?:\/\//i.test(s)) return s;
    if (s.startsWith('/')) return ORIGIN + s;
    return '';
  }

  function hasEpisodes(s) {
    if (!s || !state.episodesBySeries) return false;
    const eps = state.episodesBySeries.get(String(s.id));
    return !!(eps && eps.length);
  }

  /* ---------------------------------------------------------------- */
  /* Locally remembered / manually marked watched episodes             */
  /* ---------------------------------------------------------------- */

  const WATCH_MARK = { WATCHED: 'watched', UNWATCHED: 'unwatched', AUTO: 'auto' };

  function loadWatchedOverrides() {
    const map = new Map();
    try {
      const raw = readStored(WATCHED_KEY);
      if (!raw) return map;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) return map;
      for (const [id, value] of Object.entries(data)) {
        if (!id) continue;
        if (value === WATCH_MARK.WATCHED || value === WATCH_MARK.AUTO) {
          map.set(id, { state: value });
        } else if (value === WATCH_MARK.UNWATCHED) {
          map.set(id, { state: WATCH_MARK.UNWATCHED, base: null });
        } else if (value && typeof value === 'object') {
          const st = value.state;
          if (st === WATCH_MARK.WATCHED || st === WATCH_MARK.AUTO) {
            map.set(id, { state: st });
          } else if (st === WATCH_MARK.UNWATCHED) {
            const base = value.base == null ? null : Number(value.base);
            map.set(id, { state: st, base: Number.isFinite(base) ? base : null });
          }
        }
      }
    } catch (e) {}
    return map;
  }

  function persistWatchedOverrides() {
    const out = {};
    for (const [id, value] of state.watched) {
      out[id] = {
        state: value.state,
        base: value.state === WATCH_MARK.UNWATCHED && value.base != null ? value.base : null,
      };
    }
    storeValue(WATCHED_KEY, JSON.stringify(out));
  }

  // Warhammer TV's bookmarks feed only carries active "Continue watching" items:
  // once an episode is completed it can disappear (or lag behind the player).
  // Remember watched episodes locally so the "Watched" badge stays, and keep
  // manual marks stable across feed refreshes.
  function syncWatchedOverrides() {
    let dirty = false;
    for (const [id, p] of state.baseProgress) {
      if (!state.epIndex.has(id)) continue;
      const ov = state.watched.get(id);
      if (ov && ov.state === WATCH_MARK.WATCHED) continue;
      if (ov && ov.state === WATCH_MARK.UNWATCHED) {
        if (p > 0 && p < 0.98) {
          const base = ov.base;
          if (base == null || Math.abs(p - base) > 0.05) {
            state.watched.delete(id);
            dirty = true;
          }
        }
        continue;
      }
      if (p >= 0.98) {
        if (!ov || ov.state !== WATCH_MARK.AUTO) {
          state.watched.set(id, { state: WATCH_MARK.AUTO });
          dirty = true;
        }
      } else if (p > 0 && p < 0.9 && ov && ov.state === WATCH_MARK.AUTO) {
        state.watched.delete(id);
        dirty = true;
      }
    }
    if (dirty) persistWatchedOverrides();
  }

  function setEpisodeWatched(id, watched) {
    if (!id) return;
    if (watched) {
      state.watched.set(id, { state: WATCH_MARK.WATCHED });
    } else {
      const base = state.baseProgress.has(id) ? state.baseProgress.get(id) : null;
      state.watched.set(id, { state: WATCH_MARK.UNWATCHED, base });
    }
    persistWatchedOverrides();
    hydrate();
    renderViewContent();
  }

  /* ---------------------------------------------------------------- */
  /* State                                                             */
  /* ---------------------------------------------------------------- */

  const state = {
    dead: false,
    ready: false,
    catalog: null,
    seriesList: [],
    catCounts: {},
    episodesBySeries: new Map(),
    epIndex: new Map(),
    progress: new Map(),
    baseProgress: new Map(),
    watched: loadWatchedOverrides(),
    cw: [],
    seriesResume: new Map(),
    fav: [],
    route: { name: 'home' },
    lastHash: '',
    syncing: false,
    syncPromise: null,
    syncMeta: { label: '', done: 0, total: 0, phase: '', pct: 0 },
    showsUI: { q: '', sort: 'az' },
    navOpen: false,
    sidebarCollapsed: readStored(SIDEBAR_KEY) === 'collapsed',
    bootActive: true,
    onBootProgress: null,
  };

  let sh = null; // shadow root
  const cleanups = [];
  let searchTimer = null;
  let searchInputEl = null;
  let userRefreshPromise = null;
  let userRefreshAt = 0;
  let userRefreshTimer = null;
  const USER_REFRESH_MIN_MS = 5000;
  const USER_REFRESH_RETRY_MS = 3500;

  // Persistent SPA lifecycle controller (survives React hydration and route changes).
  const ui = { host: null, earlyStyle: null, active: false, mounted: false };
  const controllerCleanups = [];
  let controllerStopped = false;
  let siteReady = false;
  let routeSyncTimer = null;
  let tickInterval = null;
  let watchInterval = null;
  let completeSince = 0;
  let lastKnownHref = location.href;
  let guardObs = null;
  let reactivateBtn = null;
  let playerHelperStarted = false;

  /* ---------------------------------------------------------------- */
  /* Sync                                                              */
  /* ---------------------------------------------------------------- */

  async function mapPool(items, limit, worker) {
    let next = 0;
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        await worker(items[i], i);
      }
    });
    await Promise.all(runners);
  }

  function setSyncMeta(patch) {
    Object.assign(state.syncMeta, patch);
    updateSyncMeta();
    if (state.bootActive && typeof state.onBootProgress === 'function') {
      state.onBootProgress(state.syncMeta.phase || t('boot.preparing'), state.syncMeta.pct || 0);
    }
  }

  async function syncAll(opts) {
    const options = opts || {};
    if (state.syncPromise) return state.syncPromise;
    state.syncing = true;
    setSyncMeta({ label: t('nav.sync'), done: 0, total: 0, phase: t('boot.gathering'), pct: 4 });
    updateSyncMeta();

    state.syncPromise = (async () => {
      try {
        const prev = state.catalog || (await idbGet(CACHE_KEY)) || {};
        const next = {
          v: CACHE_VERSION,
          builtAt: prev.builtAt || 0,
          series: Object.assign({}, prev.series || {}),
          playlists: Object.assign({}, prev.playlists || {}),
          user: Object.assign({ cw: [], fav: [], updatedAt: 0 }, prev.user || {}),
        };

        const jobs = [];
        for (const f of HOME_PLAYLISTS) {
          jobs.push(
            (async () => {
              try {
                const j = await fetchFeed(f.url, true);
                const entries = (j.entry || []).map(normalizePlaylistEntry);
                if (entries.length) next.playlists[f.pid] = { title: t(f.key), entries };
              } catch (e) {}
            })(),
          );
        }
        jobs.push(
          (async () => {
            try {
              const j = await fetchFeed(CW_FEED, true);
              next.user.cw = (j.entry || []).map(normalizeUserEntry);
            } catch (e) {}
          })(),
        );
        jobs.push(
          (async () => {
            try {
              const j = await fetchFeed(FAV_FEED, true);
              next.user.fav = (j.entry || []).map(normalizeUserEntry);
            } catch (e) {}
          })(),
        );
        const settled = await Promise.allSettled(jobs);
        const okCount = settled.filter((x) => x.status === 'fulfilled').length;
        if (!okCount && !Object.keys(next.series).length) throw new Error(t('sync.no_connection'));
        next.user.updatedAt = Date.now();

        const ids = new Set(SEED_SERIES);
        for (const pl of Object.values(next.playlists)) {
          for (const e of (pl && pl.entries) || []) if (e.seriesId) ids.add(String(e.seriesId));
        }
        for (const e of (next.user.cw || []).concat(next.user.fav || [])) {
          if (e.type === 'series' && e.id) ids.add(String(e.id));
        }

        const now = Date.now();
        const toSync = [...ids].filter((id) => {
          const s = next.series[id];
          return options.force || !s || !(s.seasons || []).length || now - (s.syncedAt || 0) > SERIES_STALE;
        });
        let done = 0;
        const total = toSync.length;
        const computePct = () => (total ? 8 + Math.round((done / total) * 86) : 94);
        setSyncMeta({
          label: t('nav.sync'),
          phase: total ? t('boot.syncing', { done: 0, total }) : t('boot.syncing_zero'),
          done: 0,
          total,
          pct: total ? 8 : 94,
        });

        await mapPool(toSync, 6, async (id) => {
          if (state.dead) return;
          try {
            const bundle = await fetchSeriesBundle(id, Date.now());
            if (bundle) next.series[id] = bundle;
          } catch (e) {
            /* keep previous data if any */
          }
          done++;
          if (!state.dead) {
            setSyncMeta({ phase: t('boot.syncing', { done, total }), done, total, pct: computePct() });
          }
        });

        for (const k of Object.keys(next.series)) if (!next.series[k]) delete next.series[k];
        next.builtAt = Date.now();
        setSyncMeta({ phase: t('boot.saving'), pct: 97 });
        state.catalog = next;
        await idbSet(CACHE_KEY, next);
        setSyncMeta({ phase: t('boot.ready'), pct: 100 });
        return next;
      } finally {
        state.syncing = false;
        state.syncPromise = null;
        if (!state.dead) updateSyncMeta();
      }
    })();

    return state.syncPromise;
  }

  async function manualSync() {
    if (state.syncing || state.dead) return;
    try {
      await syncAll({ force: true });
      if (state.dead || !state.catalog) return;
      hydrate();
      renderViewContent();
      updateChrome();
    } catch (e) {
      /* syncMeta stays; error handled by caller UI */
    }
  }

  async function backgroundRefresh() {
    if (state.syncing || state.dead) return;
    try {
      await syncAll({ force: false });
      if (state.dead || !state.catalog) return;
      hydrate();
      const content = $id('content');
      const top = content ? content.scrollTop : 0;
      renderViewContent();
      updateChrome();
      if (content) content.scrollTop = top;
    } catch (e) {}
  }

  // Lightweight refresh of the user's Continue watching / My list feeds. Used
  // when returning to the app (tab focus, visibility, bfcache restore) so the
  // watched progress and percentages update without reloading the page.
  async function refreshUserData(opts) {
    const options = opts || {};
    if (state.dead || !state.ready || !ui.active || state.syncing) return;
    if (userRefreshPromise) return userRefreshPromise;
    const now = Date.now();
    if (!options.force && now - userRefreshAt < USER_REFRESH_MIN_MS) return;
    userRefreshAt = now;
    userRefreshPromise = (async () => {
      try {
        const results = await Promise.allSettled([fetchFeed(CW_FEED, true), fetchFeed(FAV_FEED, true)]);
        if (state.dead || !state.catalog) return;
        const user = Object.assign({ cw: [], fav: [], updatedAt: 0 }, state.catalog.user || {});
        let changed = false;
        if (results[0].status === 'fulfilled') {
          user.cw = (results[0].value.entry || []).map(normalizeUserEntry);
          changed = true;
        }
        if (results[1].status === 'fulfilled') {
          user.fav = (results[1].value.entry || []).map(normalizeUserEntry);
          changed = true;
        }
        if (!changed) return;
        user.updatedAt = Date.now();
        state.catalog.user = user;
        await idbSet(CACHE_KEY, state.catalog);
        if (state.dead || !state.ready || !ui.active) return;
        const content = $id('content');
        const top = content ? content.scrollTop : 0;
        hydrate();
        renderViewContent();
        updateChrome();
        if (content) content.scrollTop = top;
      } catch (e) {}
    })().finally(() => {
      userRefreshPromise = null;
    });
    return userRefreshPromise;
  }

  // Returning from the official player can race the server-side progress update.
  // Refresh now and once more a few seconds later so completion events land.
  function refreshUserDataWithRetry() {
    refreshUserData();
    clearTimeout(userRefreshTimer);
    userRefreshTimer = setTimeout(() => {
      userRefreshTimer = null;
      if (state.dead || !state.ready || !ui.active) return;
      refreshUserData({ force: true });
    }, USER_REFRESH_RETRY_MS);
  }

  /* ---------------------------------------------------------------- */
  /* Hydrate derived data                                              */
  /* ---------------------------------------------------------------- */

  function hydrate() {
    const cat = state.catalog;
    if (!cat) return;
    const series = cat.series || {};
    seriesListReset();

    for (const s of Object.values(series)) {
      s.category = categoryFor(s);
      s.imgs = s.imgs || {};
      const catMeta = CATEGORY_BY_ID[s.category];
      const eps = [];
      let n = 0;
      s.seasons = (s.seasons || []).map((season, si) => {
        season.index = season.index || si + 1;
        season.number = Number.isFinite(Number(season.number)) ? Number(season.number) : si + 1;
        season.episodes = season.episodes || [];
        season.episodes.forEach((ep, i) => {
          ep._pos = i + 1;
          ep._seasonIndex = season.index;
          ep._seasonNumber = season.number;
          ep._seriesId = s.id;
          ep._nTitle = normText(ep.title);
          ep._nDesc = normText(ep.summary);
          state.epIndex.set(ep.id, { series: s, season, ep });
          eps.push(ep);
          n++;
        });
        return season;
      });
      s.episodeCount = n;
      s.seasonCount = s.seasons.length;
      s._nTitle = normText(s.title);
      s._nHay = normText(
        [s.title, s.summary, s.genres, catMeta ? catMeta.name : '', catMeta ? catMeta.label : '', catMeta ? catMeta.keywords : ''].join(
          ' ',
        ),
      );
      state.episodesBySeries.set(s.id, eps);
      // Series with no playable episodes in the catalog are kept in cache but hidden from the library.
      if (n > 0) {
        state.seriesList.push(s);
        state.catCounts[s.category] = (state.catCounts[s.category] || 0) + 1;
      }
    }
    state.seriesList.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }));

    // Progress from continue-watching bookmarks feed (server source of truth)
    state.baseProgress = new Map();
    for (const e of (cat.user && cat.user.cw) || []) {
      if (e.type === 'episodes' && e.progress > 0) state.baseProgress.set(e.id, e.progress);
    }
    syncWatchedOverrides();

    // Effective progress: live bookmarks + locally remembered/manual watched state
    state.progress = new Map();
    for (const [id, p] of state.baseProgress) {
      if (p > 0) state.progress.set(id, { id, type: 'episodes', progress: p });
    }
    for (const [id, ov] of state.watched) {
      if (ov.state === WATCH_MARK.WATCHED || ov.state === WATCH_MARK.AUTO) {
        const existing = state.progress.get(id);
        state.progress.set(id, existing ? Object.assign({}, existing, { progress: 1 }) : { id, type: 'episodes', progress: 1 });
      } else if (ov.state === WATCH_MARK.UNWATCHED) {
        state.progress.delete(id);
      }
    }

    // Resolve continue watching entries (only episodes still in progress)
    state.cw = [];
    for (const e of (cat.user && cat.user.cw) || []) {
      if (e.type !== 'episodes') continue;
      const pr = state.progress.get(e.id);
      const progress = pr ? clamp(pr.progress, 0, 1) : 0;
      if (!(progress > 0) || progress >= 0.98) continue;
      const hit = state.epIndex.get(e.id);
      if (hit) {
        state.cw.push({ entry: e, series: hit.series, season: hit.season, ep: hit.ep, progress });
      } else {
        state.cw.push({ entry: e, series: null, season: null, ep: null, progress });
      }
    }

    // Resume lookup per series
    state.seriesResume = new Map();
    for (const c of state.cw) {
      if (c.series && !state.seriesResume.has(c.series.id)) state.seriesResume.set(c.series.id, c);
    }

    // Favorites (series only)
    state.fav = [];
    const seenFav = new Set();
    for (const e of (cat.user && cat.user.fav) || []) {
      if (e.type === 'series' && series[e.id] && hasEpisodes(series[e.id]) && !seenFav.has(e.id)) {
        seenFav.add(e.id);
        state.fav.push(series[e.id]);
      }
    }
  }

  function seriesListReset() {
    state.seriesList = [];
    state.catCounts = {};
    state.episodesBySeries = new Map();
    state.epIndex = new Map();
    state.baseProgress = new Map();
    state.cw = [];
    state.seriesResume = new Map();
    state.fav = [];
  }

  /* ---------------------------------------------------------------- */
  /* Routing                                                           */
  /* ---------------------------------------------------------------- */

  function parseHash() {
    const raw = String(location.hash || '').replace(/^#\/?/, '');
    const qIdx = raw.indexOf('?');
    const pathPart = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    const queryPart = qIdx >= 0 ? raw.slice(qIdx + 1) : '';
    const segs = pathPart.split('/').filter(Boolean);
    const params = new URLSearchParams(queryPart);
    if (!segs.length || segs[0] === 'home') return { name: 'home' };
    if (segs[0] === 'shows') return { name: 'shows', cat: params.get('cat') || '' };
    if (segs[0] === 'show' && segs[1]) return { name: 'show', id: decodeURIComponent(segs[1]), t: params.get('t') || '' };
    if (segs[0] === 'search') return { name: 'search', q: params.get('q') || '' };
    if (segs[0] === 'list') return { name: 'list' };
    if (segs[0] === 'continue') return { name: 'continue' };
    return { name: 'home' };
  }

  function mapInitialUrl() {
    const p = location.pathname;
    let m;
    if ((m = p.match(/^\/series\/(\d+)\/?$/))) {
      history.replaceState(null, '', '/#/show/' + m[1]);
      return;
    }
    if (/^\/search\/?$/.test(p)) {
      const q = new URLSearchParams(location.search).get('q') || '';
      history.replaceState(null, '', '/#/search' + (q ? '?q=' + encodeURIComponent(q) : ''));
      return;
    }
    if (p === '/_screen-id/f03b3a06-0a66-4256-9def-00218b6a9be6') {
      history.replaceState(null, '', '/#/list');
      return;
    }
    if (p === '/') {
      const h = location.hash;
      if (!h || h === '#' || h === '#/') history.replaceState(null, '', '/#/home');
    }
  }

  function isHijackPath(p) {
    return p === '/' || /^\/series\/\d+\/?$/.test(p) || /^\/search\/?$/.test(p) || p === '/_screen-id/f03b3a06-0a66-4256-9def-00218b6a9be6';
  }

  /* ---------------------------------------------------------------- */
  /* View building: shared components                                 */
  /* ---------------------------------------------------------------- */

  const navItem = (key, href, icon, label, extra) =>
    '<a class="nav-item" data-nav="' +
    esc(key) +
    '" href="' +
    href +
    '" title="' +
    esc(label) +
    '" aria-label="' +
    esc(label) +
    '">' +
    icon +
    '<span>' +
    esc(label) +
    '</span>' +
    (extra || '') +
    '</a>';

  function rowScroll(inner) {
    return (
      '<div class="row-scroll">' +
      '<button class="row-arrow left" type="button" data-scroll="-1" aria-label="' +
      esc(t('aria.scroll_left')) +
      '">' +
      ICONS.chevronLeft +
      '</button>' +
      '<div class="row-track">' +
      inner +
      '</div>' +
      '<button class="row-arrow right" type="button" data-scroll="1" aria-label="' +
      esc(t('aria.scroll_right')) +
      '">' +
      ICONS.chevronRight +
      '</button>' +
      '</div>'
    );
  }

  function rowSection(title, inner, moreHref, moreLabel) {
    return (
      '<section class="row">' +
      '<div class="row-head"><h2 class="row-title">' +
      esc(title) +
      '</h2>' +
      (moreHref ? '<a class="row-more" href="' + moreHref + '">' + esc(moreLabel || t('common.view_all')) + ' →</a>' : '') +
      '</div>' +
      rowScroll(inner) +
      '</section>'
    );
  }

  function cardPoster(s) {
    const resume = state.seriesResume.get(s.id);
    const img = (s.imgs && (s.imgs.poster || s.imgs.backdrop)) || '';
    const metaBits = [];
    if (validYear(s.year)) metaBits.push(validYear(s.year));
    if (s.seasonCount > 1) metaBits.push(t('common.seasons_many', { n: s.seasonCount }));
    else if (s.episodeCount) metaBits.push(t('common.episodes_many', { n: s.episodeCount }));
    const plainMeta = metaBits.join(' · ');
    const metaHtml = resume
      ? '<div class="card-meta is-progress">' + esc(t('status.in_progress', { pct: pctOf(resume.progress) })) + '</div>'
      : plainMeta
        ? '<div class="card-meta">' + esc(plainMeta) + '</div>'
        : '';
    return (
      '<article class="card card--poster">' +
      '<div class="card-art">' +
      '<span class="card-fallback" aria-hidden="true">' +
      esc(initialOf(s.title)) +
      '</span>' +
      (img ? '<img loading="lazy" src="' + esc(img) + '" alt="">' : '') +
      '<a class="card-cover-link" href="#/show/' +
      esc(s.id) +
      '" aria-label="' +
      esc(s.title) +
      '"></a>' +
      (resume ? '<div class="card-progress"><span style="width:' + pctOf(resume.progress) + '%"></span></div>' : '') +
      '</div>' +
      '<div class="card-body">' +
      '<a class="card-title" href="#/show/' +
      esc(s.id) +
      '">' +
      esc(s.title) +
      '</a>' +
      metaHtml +
      '</div>' +
      '</article>'
    );
  }

  function cardWide(o) {
    const opt = o || {};
    const img = opt.img || '';
    const title = opt.title || '';
    const meta = opt.meta || '';
    const sub = opt.sub || '';
    const href = opt.href || '';
    const play = opt.play || '';
    const badge = opt.badge || '';
    const progress = opt.progress || 0;
    const cw = !!opt.cw;
    const direct = !!opt.direct;
    const cover = direct ? play || href : href || play;
    const showPlayFab = !direct && !!play;
    return (
      '<article class="card ' +
      (cw ? 'card--cw' : 'card--wide') +
      '">' +
      '<div class="card-art">' +
      '<span class="card-fallback" aria-hidden="true">' +
      esc(initialOf(title)) +
      '</span>' +
      (img ? '<img loading="lazy" src="' + esc(img) + '" alt="">' : '') +
      (badge ? '<span class="card-badge">' + esc(badge) + '</span>' : '') +
      (opt.free ? '<span class="card-free">' + esc(t('common.free')) + '</span>' : '') +
      (cover ? '<a class="card-cover-link" href="' + esc(cover) + '" aria-label="' + esc(title) + '"></a>' : '') +
      (cw
        ? '<span class="cw-shade"></span><span class="cw-cta">' + ICONS.playSmall + '<span>' + esc(t('common.resume')) + '</span></span>'
        : '') +
      (progress > 0
        ? '<div class="' + (cw ? 'cw-bar' : 'card-progress') + '"><span style="width:' + pctOf(progress) + '%"></span></div>'
        : '') +
      (showPlayFab
        ? '<button class="play-fab" type="button" data-play="' +
          esc(play) +
          '" aria-label="' +
          esc(t('aria.play_title', { title })) +
          '">' +
          ICONS.play +
          '</button>'
        : '') +
      '</div>' +
      '<div class="card-body">' +
      (href
        ? '<a class="card-title" href="' + esc(href) + '">' + esc(title) + '</a>'
        : '<div class="card-title">' + esc(title) + '</div>') +
      (meta ? '<div class="card-meta">' + esc(meta) + '</div>' : '') +
      (sub ? '<div class="card-sub ' + (opt.subClass || '') + '">' + esc(sub) + '</div>' : '') +
      '</div>' +
      '</article>'
    );
  }

  function cwCardHtml(c) {
    const e = c.entry;
    const s = c.series;
    const ep = c.ep;
    const hit = ep && s ? state.epIndex.get(ep.id) : null;
    const img = (s && (s.imgs.backdrop || s.imgs.banner)) || (ep && ep.img) || '';
    const title = (ep && ep.title) || e.title || (s ? s.title : t('hero.continue'));
    const meta = s
      ? [s.title, hit ? seCode(hit.season.number, ep._pos) : ''].filter(Boolean).join(' · ')
      : e.type === 'episodes'
        ? t('common.episode')
        : '';
    const len = Number(e.length) || Number(ep && ep.length) || 0;
    const pct = pctOf(c.progress);
    const sub = len ? t('watch.pct_left', { pct, time: fmtMin(Math.max(1, Math.round(len * (1 - c.progress)))) }) : t('watch.pct', { pct });
    const play = playUrl(e.webLink || (ep && ep.webLink) || '');
    const href = s ? '#/show/' + s.id + (hit ? '?t=' + hit.season.index : '') : '';
    return cardWide({
      img,
      title,
      meta,
      sub,
      href,
      play,
      badge: s && CATEGORY_BY_ID[s.category] ? CATEGORY_BY_ID[s.category].label : '',
      progress: c.progress,
      direct: true,
      cw: true,
    });
  }

  function episodePlaylistCard(e) {
    const hit = state.epIndex.get(e.id);
    const series = hit ? hit.series : (e.seriesId && state.catalog.series[e.seriesId]) || null;
    const ep = hit ? hit.ep : null;
    const title = (ep && ep.title) || e.title;
    if (!title) return '';
    const href = series ? '#/show/' + series.id + (hit ? '?t=' + hit.season.index : '') : '';
    const play = playUrl(e.webLink || (ep && ep.webLink) || '');
    if (!href && !play) return '';
    const subBits = [];
    if (hit) subBits.push(seCode(hit.season.number, ep._pos));
    if (e.length) subBits.push(fmtMin(e.length));
    return cardWide({
      img: e.img || (ep && ep.img) || (series && series.imgs.backdrop) || '',
      title,
      meta: series ? series.title : e.type === 'movies' ? t('common.special') : '',
      sub: subBits.join(' · '),
      href,
      play,
      badge: series && CATEGORY_BY_ID[series.category] ? CATEGORY_BY_ID[series.category].label : '',
      free: !!e.free,
    });
  }

  function rowFromPlaylist(title, entries) {
    const seriesEntries = entries.filter((e) => e.type === 'series' && hasEpisodes(state.catalog.series[e.id]));
    const epEntries = entries.filter((e) => e.type !== 'series');
    if (!seriesEntries.length && !epEntries.length) return '';
    if (seriesEntries.length >= epEntries.length) {
      const cards = seriesEntries.map((e) => cardPoster(state.catalog.series[e.id])).join('');
      return cards ? rowSection(title, cards) : '';
    }
    const cards = epEntries
      .map((e) => episodePlaylistCard(e))
      .filter(Boolean)
      .join('');
    return cards ? rowSection(title, cards) : '';
  }

  function episodeRowHtml(o) {
    const ep = o.ep;
    const series = o.series;
    const hitSeason = o.season;
    const pr = state.progress.get(ep.id);
    const isDone = !!pr && pr.progress >= 0.98;
    const inProgress = !!pr && pr.progress > 0 && !isDone;
    const url = playUrl(ep.webLink);
    const img = ep.img || (series && series.imgs && (series.imgs.backdrop || series.imgs.banner)) || '';
    const metaBits = [];
    if (o.showSeries && series) metaBits.push({ html: '<span class="ep-series">' + esc(series.title) + '</span>' });
    if (o.showSeries && hitSeason) metaBits.push(seCode(hitSeason.number, ep._pos));
    if (ep.length) metaBits.push(fmtMin(ep.length));
    if (ep.age) metaBits.push(ep.age);
    if (validYear(ep.year)) metaBits.push(validYear(ep.year));
    if (ep.free) metaBits.push(t('common.free'));
    const metaHtml = metaBits.map((b) => (typeof b === 'string' ? '<span>' + esc(b) + '</span>' : b.html)).join('<span>·</span>');
    const badge = inProgress
      ? '<span class="ep-badge">' + esc(t('status.in_progress', { pct: pctOf(pr.progress) })) + '</span>'
      : isDone
        ? '<span class="ep-badge ep-badge--done">' + esc(t('status.watched')) + '</span>'
        : '';
    const cta = inProgress ? t('common.resume') : t('common.play');
    const watchAria = isDone ? t('watch.mark_unwatched') : t('watch.mark_watched');
    const watchLabel = isDone ? t('status.watched') : t('watch.mark_short');
    const watchBtn =
      '<button class="ep-watch' +
      (isDone ? ' is-active' : '') +
      '" type="button" data-watch-toggle="' +
      esc(ep.id) +
      '" aria-pressed="' +
      (isDone ? 'true' : 'false') +
      '" aria-label="' +
      esc(watchAria) +
      '" title="' +
      esc(watchAria) +
      '">' +
      ICONS.check +
      '<span class="ep-watch-label">' +
      esc(watchLabel) +
      '</span></button>';
    const inner =
      (o.compact ? '' : '<span class="ep-num">' + pad2(ep._pos) + '</span>') +
      '<div class="ep-thumb">' +
      '<span class="card-fallback" aria-hidden="true">' +
      esc(initialOf(ep.title)) +
      '</span>' +
      (img ? '<img loading="lazy" src="' + esc(img) + '" alt="">' : '') +
      '<span class="ep-play"><span class="disc">' +
      ICONS.play +
      '</span></span>' +
      (pr ? '<span class="ep-progress"><span style="width:' + pctOf(pr.progress) + '%"></span></span>' : '') +
      '</div>' +
      '<div class="ep-info">' +
      '<div class="ep-titleline"><span class="ep-title">' +
      esc(ep.title) +
      '</span>' +
      badge +
      '</div>' +
      '<div class="ep-meta">' +
      metaHtml +
      '</div>' +
      (ep.summary ? '<p class="ep-desc">' + esc(ep.summary) + '</p>' : '') +
      '</div>';
    const main = url ? '<a class="ep-main" href="' + esc(url) + '">' + inner + '</a>' : '<div class="ep-main">' + inner + '</div>';
    const ctaHtml = url
      ? '<a class="ep-cta" href="' + esc(url) + '">' + esc(cta) + ' ' + ICONS.playSmall + '</a>'
      : '<span class="ep-cta">' + esc(cta) + ' ' + ICONS.playSmall + '</span>';
    return (
      '<div class="ep-row ' +
      (o.compact ? 'ep-row--compact' : '') +
      (url ? '' : ' is-static') +
      '">' +
      main +
      '<div class="ep-actions">' +
      watchBtn +
      ctaHtml +
      '</div>' +
      '</div>'
    );
  }

  /* ---------------------------------------------------------------- */
  /* Views                                                             */
  /* ---------------------------------------------------------------- */

  function buildHero() {
    const cw = state.cw[0];
    if (cw) {
      const s = cw.series;
      const ep = cw.ep;
      const entry = cw.entry;
      const img = (s && (s.imgs.backdrop || s.imgs.banner)) || (ep && ep.img) || '';
      const title = s ? s.title : entry.title || t('hero.continue');
      const pct = pctOf(cw.progress);
      const play = playUrl(entry.webLink || (ep && ep.webLink) || '');
      const hit = ep && s ? state.epIndex.get(ep.id) : null;
      const sub = (ep && ep.summary) || '';
      const len = Number(entry.length) || Number(ep && ep.length) || 0;
      const timeLeft = len ? fmtMin(Math.max(1, Math.round(len * (1 - cw.progress)))) : '';
      const progressText = timeLeft ? t('watch.pct_left', { pct, time: timeLeft }) : t('watch.pct', { pct });
      const chips = [];
      if (hit) chips.push('<span class="meta-chip">' + esc(seCode(hit.season.number, ep._pos)) + '</span>');
      if (ep && ep.title) chips.push('<span class="meta-chip">' + esc(ep.title) + '</span>');
      if (len) chips.push('<span class="meta-chip">' + esc(fmtMin(len)) + '</span>');
      if (ep && ep.age) chips.push('<span class="meta-chip">' + esc(ep.age) + '</span>');
      const catLabel = s && CATEGORY_BY_ID[s.category] ? CATEGORY_BY_ID[s.category].label : '';
      return (
        '<section class="hero" style="' +
        (img ? "background-image:url('" + esc(img) + "')" : '') +
        '">' +
        '<div class="hero-content">' +
        '<div class="eyebrow">' +
        esc(t('hero.continue')) +
        (catLabel ? ' · ' + esc(catLabel) : '') +
        '</div>' +
        '<h1 class="hero-title">' +
        (s ? '<a class="hero-title-link" href="#/show/' + esc(s.id) + '">' + esc(title) + '</a>' : esc(title)) +
        '</h1>' +
        (sub ? '<p class="hero-sub">' + esc(sub) + '</p>' : '') +
        (chips.length ? '<div class="hero-meta">' + chips.join('') + '</div>' : '') +
        '<div class="hero-actions">' +
        (play
          ? '<a class="btn btn-primary" href="' + esc(play) + '">' + ICONS.play + '<span>' + esc(t('hero.resume', { pct })) + '</span></a>'
          : '') +
        (s ? '<a class="btn btn-ghost" href="#/show/' + esc(s.id) + '">' + esc(t('hero.watch_show')) + '</a>' : '') +
        '</div>' +
        '<div class="hero-progress"><div class="bar"><span style="width:' +
        pct +
        '%"></span></div><span class="txt">' +
        esc(progressText) +
        '</span></div>' +
        '</div>' +
        '</section>'
      );
    }

    // Featured fallback
    const feat =
      state.catalog.series['31675'] ||
      state.catalog.series['31474'] ||
      state.seriesList.find((s) => s.imgs && s.imgs.backdrop) ||
      state.seriesList[0];
    if (!feat) return '';
    const cat = CATEGORY_BY_ID[feat.category];
    const img = feat.imgs.backdrop || feat.imgs.banner || feat.imgs.poster || '';
    const firstEp = (state.episodesBySeries.get(feat.id) || [])[0];
    const play = firstEp ? playUrl(firstEp.webLink) : '';
    const chips = [];
    if (validYear(feat.year)) chips.push('<span class="meta-chip">' + esc(validYear(feat.year)) + '</span>');
    if (feat.age) chips.push('<span class="meta-chip">' + esc(feat.age) + '</span>');
    chips.push(
      '<span class="meta-chip">' +
        esc(
          feat.seasonCount > 1 ? t('common.seasons_many', { n: feat.seasonCount }) : t('common.episodes_many', { n: feat.episodeCount }),
        ) +
        '</span>',
    );
    if (feat.free) chips.push('<span class="meta-chip meta-chip--gold">' + esc(t('common.free')) + '</span>');
    return (
      '<section class="hero" style="' +
      (img ? "background-image:url('" + esc(img) + "')" : '') +
      '">' +
      '<div class="hero-content">' +
      '<div class="eyebrow">' +
      esc(t('hero.featured')) +
      (cat ? ' · ' + esc(cat.label) : '') +
      '</div>' +
      '<h1 class="hero-title">' +
      '<a class="hero-title-link" href="#/show/' +
      esc(feat.id) +
      '">' +
      esc(feat.title) +
      '</a></h1>' +
      (feat.summary ? '<p class="hero-sub">' + esc(feat.summary) + '</p>' : '') +
      '<div class="hero-meta">' +
      chips.join('') +
      '</div>' +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="#/show/' +
      esc(feat.id) +
      '">' +
      ICONS.play +
      '<span>' +
      esc(t('hero.watch_show')) +
      '</span></a>' +
      (play ? '<a class="btn btn-ghost" href="' + esc(play) + '">' + esc(t('hero.play_first')) + '</a>' : '') +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function viewHome() {
    const parts = [buildHero()];
    if (state.cw.length) {
      parts.push(rowSection(t('nav.continue'), state.cw.map(cwCardHtml).join(''), '#/continue', t('common.view_all')));
    }
    if (state.fav.length) {
      parts.push(rowSection(t('nav.list'), state.fav.slice(0, 12).map(cardPoster).join(''), '#/list', t('common.view_all')));
    }
    for (const f of HOME_PLAYLISTS) {
      const pl = state.catalog.playlists && state.catalog.playlists[f.pid];
      if (!pl || !pl.entries || !pl.entries.length) continue;
      const row = rowFromPlaylist(t(f.key), pl.entries);
      if (row) parts.push(row);
    }
    return parts.join('');
  }

  function filterShows(cat) {
    const ui = state.showsUI;
    const nq = normText(ui.q || '');
    let list = state.seriesList.filter((s) => !cat || s.category === cat);
    if (nq) {
      const toks = nq.split(' ').filter(Boolean);
      list = list.filter((s) => toks.every((t) => s._nTitle.includes(t) || s._nHay.includes(t)));
    }
    list = list.slice();
    const sort = ui.sort || 'az';
    if (sort === 'year') {
      list.sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || a.title.localeCompare(b.title, 'es'));
    } else if (sort === 'eps') {
      list.sort((a, b) => (b.episodeCount || 0) - (a.episodeCount || 0) || a.title.localeCompare(b.title, 'es'));
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }));
    }
    return list;
  }

  function viewShows(cat) {
    const c = CATEGORY_BY_ID[cat];
    const total = state.seriesList.length;
    const activeCat = c ? c.id : '';
    const list = filterShows(activeCat);
    const chips =
      '<a class="chip-filter ' +
      (!activeCat ? 'is-active' : '') +
      '" href="#/shows">' +
      esc(t('shows.chip_all')) +
      ' <span class="n">' +
      total +
      '</span></a>' +
      CATEGORIES.map((x) => {
        const n = state.catCounts[x.id] || 0;
        return (
          '<a class="chip-filter ' +
          (activeCat === x.id ? 'is-active' : '') +
          '" href="#/shows?cat=' +
          x.id +
          '">' +
          esc(x.name) +
          ' <span class="n">' +
          n +
          '</span></a>'
        );
      }).join('');
    const sub = c
      ? '<span id="shows-count">' + esc(seriesCountLabel(list.length)) + '</span> · ' + esc(c.blurb)
      : '<span id="shows-count">' +
        esc(seriesCountLabel(list.length)) +
        '</span> · ' +
        esc(t('shows.sub_all', { total, cats: CATEGORIES.length }));
    return (
      '<div class="page-head">' +
      '<div class="page-head-main">' +
      '<div class="eyebrow">' +
      esc(t('shows.eyebrow')) +
      '</div>' +
      '<h1 class="page-title">' +
      (c ? esc(c.name) : esc(t('shows.all_title'))) +
      '</h1>' +
      '<p class="page-sub">' +
      sub +
      '</p>' +
      '</div>' +
      '<div class="page-tools">' +
      '<input class="tool-input" id="shows-q" type="search" placeholder="' +
      esc(t('shows.filter_placeholder')) +
      '" autocomplete="off" aria-label="' +
      esc(t('shows.filter_aria')) +
      '">' +
      '<select class="tool-select" id="shows-sort" aria-label="' +
      esc(t('shows.sort_aria')) +
      '">' +
      '<option value="az">' +
      esc(t('shows.sort_az')) +
      '</option>' +
      '<option value="year">' +
      esc(t('shows.sort_year')) +
      '</option>' +
      '<option value="eps">' +
      esc(t('shows.sort_eps')) +
      '</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="chips">' +
      chips +
      '</div>' +
      '<div class="poster-grid" id="shows-grid">' +
      (list.length
        ? list.map(cardPoster).join('')
        : '<div class="grid-empty" style="grid-column:1/-1">' + esc(t('shows.empty')) + '</div>') +
      '</div>'
    );
  }

  function isGenericSeasonTitle(t) {
    const s = clean(t);
    if (!s) return true;
    return /^(season|temporada|episodes?|tracks?|other trailers|episodios?)\s*[0-9ivx]*$/i.test(s);
  }

  function viewShow(id, tparam) {
    const s = state.catalog.series[id];
    if (!s) {
      return (
        '<div class="empty">' +
        '<h3>' +
        esc(t('show.notfound_title')) +
        '</h3>' +
        '<p>' +
        esc(t('show.notfound_text')) +
        '</p>' +
        '<a class="btn btn-primary btn-small" href="#/shows">' +
        esc(t('show.all_series')) +
        '</a>' +
        '</div>'
      );
    }
    const seasons = s.seasons || [];
    const resume = state.seriesResume.get(id);
    let seasonIdx = parseInt(tparam, 10);
    if (!seasonIdx || seasonIdx < 1 || seasonIdx > seasons.length) {
      seasonIdx = resume && resume.season ? resume.season.index : 1;
    }
    const season = seasons[seasonIdx - 1] || { index: 1, number: 1, title: '', episodes: [] };
    const eps = season.episodes || [];
    const cat = CATEGORY_BY_ID[s.category];
    const backdrop = s.imgs.backdrop || s.imgs.banner || s.imgs.thumb || s.imgs.poster || '';
    const poster = s.imgs.poster || s.imgs.backdrop || '';
    const allEps = state.episodesBySeries.get(id) || [];
    const firstEp = allEps[0] || null;
    let primary = '';
    let secondary = '';
    if (resume) {
      const rurl = playUrl(resume.entry.webLink || (resume.ep && resume.ep.webLink) || '');
      if (rurl) {
        primary =
          '<a class="btn btn-primary" href="' +
          esc(rurl) +
          '">' +
          ICONS.play +
          '<span>' +
          esc(t('show.resume_btn', { se: seCode(resume.season.number, resume.ep._pos), pct: pctOf(resume.progress) })) +
          '</span></a>';
      }
      const fEp = (seasons[0] && seasons[0].episodes && seasons[0].episodes[0]) || null;
      if (fEp && fEp.webLink) {
        secondary =
          '<a class="btn btn-ghost" href="' +
          esc(playUrl(fEp.webLink)) +
          '">' +
          ICONS.playOutline +
          '<span>' +
          esc(t('show.start_over')) +
          '</span></a>';
      }
    } else if (firstEp && firstEp.webLink) {
      primary =
        '<a class="btn btn-primary" href="' +
        esc(playUrl(firstEp.webLink)) +
        '">' +
        ICONS.play +
        '<span>' +
        esc(t('show.play_btn', { se: seCode(seasons[0] ? seasons[0].number : 1, firstEp._pos) })) +
        '</span></a>';
    } else {
      primary = '<span class="btn btn-primary is-disabled">' + esc(allEps.length ? t('show.unavailable') : t('show.no_eps')) + '</span>';
    }

    const chips = [];
    if (validYear(s.year)) chips.push('<span class="meta-chip">' + esc(validYear(s.year)) + '</span>');
    if (s.age) chips.push('<span class="meta-chip">' + esc(s.age) + '</span>');
    chips.push(
      '<span class="meta-chip">' +
        esc(s.seasonCount === 1 ? t('common.seasons_one') : t('common.seasons_many', { n: s.seasonCount })) +
        '</span>',
    );
    chips.push(
      '<span class="meta-chip">' +
        esc(s.episodeCount === 1 ? t('common.episodes_one') : t('common.episodes_many', { n: s.episodeCount })) +
        '</span>',
    );
    if (s.free) chips.push('<span class="meta-chip meta-chip--gold">' + esc(t('common.free')) + '</span>');
    else chips.push('<span class="meta-chip meta-chip--gold">' + esc(t('show.included')) + '</span>');

    const showTabs = seasons.length > 1 || (seasons.length === 1 && !isGenericSeasonTitle(seasons[0].title));
    const tabsHtml = showTabs
      ? '<div class="season-tabs" role="tablist" aria-label="' +
        esc(t('show.seasons_aria')) +
        '">' +
        seasons
          .map((sn) => {
            const custom = !isGenericSeasonTitle(sn.title);
            const label = custom
              ? '<span class="num">' + esc(sCode(sn.number)) + '</span><span>' + esc(sn.title) + '</span>'
              : '<span>' + esc(t('common.season_n', { n: sn.number })) + '</span>';
            return (
              '<a class="season-tab ' +
              (sn.index === seasonIdx ? 'is-active' : '') +
              '" role="tab" aria-selected="' +
              (sn.index === seasonIdx) +
              '" href="#/show/' +
              esc(s.id) +
              '?t=' +
              sn.index +
              '" data-show="' +
              esc(s.id) +
              '" data-season="' +
              sn.index +
              '">' +
              label +
              '</a>'
            );
          })
          .join('') +
        '</div>'
      : '';
    const epsCountText = plural(eps.length, 'common.episodes_one', 'common.episodes_many');
    const epsHeading = !isGenericSeasonTitle(season.title) && !showTabs ? clean(season.title) : t('show.episodes');
    const epHtml = !allEps.length
      ? '<div class="episode-empty">' + esc(t('show.no_eps_series')) + '</div>'
      : eps.length
        ? eps.map((ep) => episodeRowHtml({ ep, series: s, season })).join('')
        : '<div class="episode-empty">' + esc(t('show.no_eps_season')) + '</div>';

    const others = state.seriesList
      .filter((x) => x.id !== s.id && x.category === s.category)
      .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || a.title.localeCompare(b.title, 'es'))
      .slice(0, 12);
    const moreHtml = others.length
      ? rowSection(
          t('common.more_from', { name: cat ? cat.name : 'Warhammer TV' }),
          others.map(cardPoster).join(''),
          '#/shows?cat=' + esc(s.category),
          t('common.view_category'),
        )
      : '';

    return (
      '<section class="show-hero" style="' +
      (backdrop ? "background-image:url('" + esc(backdrop) + "')" : '') +
      '">' +
      '<div class="show-hero-inner">' +
      '<a class="back-link" href="#/shows">' +
      ICONS.arrowLeft +
      '<span>' +
      esc(t('show.back')) +
      '</span></a>' +
      '<div class="show-head">' +
      '<div class="show-poster">' +
      '<span class="card-fallback" aria-hidden="true">' +
      esc(initialOf(s.title)) +
      '</span>' +
      (poster ? '<img src="' + esc(poster) + '" alt="' + esc(s.title) + '">' : '') +
      '</div>' +
      '<div class="show-info">' +
      '<div class="eyebrow">' +
      esc(cat ? cat.name : t('common.category_fallback')) +
      '</div>' +
      '<h1 class="show-title">' +
      esc(s.title) +
      '</h1>' +
      '<div class="show-meta">' +
      chips.join('') +
      '</div>' +
      (s.summary ? '<p class="show-summary">' + esc(s.summary) + '</p>' : '') +
      '<div class="show-actions">' +
      primary +
      secondary +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>' +
      '<section class="episodes-section" id="episodes">' +
      '<div class="episodes-head"><h2>' +
      esc(epsHeading) +
      '</h2><span class="episodes-count">' +
      (showTabs ? esc(sCode(season.number)) + ' · ' : '') +
      esc(epsCountText) +
      '</span></div>' +
      tabsHtml +
      '<div class="episode-list">' +
      epHtml +
      '</div>' +
      '</section>' +
      moreHtml
    );
  }

  function searchCatalog(query) {
    const tokens = normText(query).split(' ').filter(Boolean);
    if (!tokens.length) return { series: [], episodes: [], totalSeries: 0, totalEpisodes: 0 };
    const seriesHits = [];
    for (const s of state.seriesList) {
      let score = 0;
      let all = true;
      for (const t of tokens) {
        let ts = 0;
        if (s._nTitle === t) ts += 120;
        else if (s._nTitle.startsWith(t)) ts += 70;
        else if (s._nTitle.includes(t)) ts += 45;
        if (s._nHay.includes(t)) ts += 12;
        if (!ts) {
          all = false;
          break;
        }
        score += ts;
      }
      if (all) seriesHits.push({ series: s, score });
    }
    seriesHits.sort((a, b) => b.score - a.score || a.series.title.localeCompare(b.series.title, 'es'));

    const epHits = [];
    for (const s of state.seriesList) {
      const eps = state.episodesBySeries.get(s.id) || [];
      for (const ep of eps) {
        let score = 0;
        let all = true;
        for (const t of tokens) {
          let ts = 0;
          if (ep._nTitle === t) ts += 90;
          else if (ep._nTitle.startsWith(t)) ts += 55;
          else if (ep._nTitle.includes(t)) ts += 38;
          if (s._nTitle.includes(t)) ts += 22;
          if (ep._nDesc && ep._nDesc.includes(t)) ts += 6;
          if (!ts) {
            all = false;
            break;
          }
          score += ts;
        }
        if (all) {
          const season = (s.seasons || []).find((x) => x.index === ep._seasonIndex) || null;
          epHits.push({ series: s, season, ep, score });
        }
      }
    }
    epHits.sort(
      (a, b) =>
        b.score - a.score || (Number(b.series.year) || 0) - (Number(a.series.year) || 0) || a.ep.title.localeCompare(b.ep.title, 'es'),
    );

    return {
      series: seriesHits.slice(0, 24).map((x) => x.series),
      episodes: epHits.slice(0, 30),
      totalSeries: seriesHits.length,
      totalEpisodes: epHits.length,
    };
  }

  function viewSearch(q) {
    const query = clean(q || '');
    if (!query) {
      return (
        '<div class="search-suggest">' +
        '<div class="eyebrow">' +
        esc(t('search.eyebrow')) +
        '</div>' +
        '<h1 class="page-title">' +
        esc(t('search.title')) +
        '</h1>' +
        '<p class="page-sub">' +
        t('search.subtitle_html') +
        '</p>' +
        '<div class="suggest-grid">' +
        CATEGORIES.map(
          (c) =>
            '<a class="suggest-card" href="#/shows?cat=' +
            c.id +
            '"><span class="t">' +
            esc(c.name) +
            '</span><span class="d">' +
            esc(t('common.suggestion_meta', { n: state.catCounts[c.id] || 0, blurb: c.blurb })) +
            '</span></a>',
        ).join('') +
        '</div>' +
        '</div>'
      );
    }
    const res = searchCatalog(query);
    const total = res.totalSeries + res.totalEpisodes;
    let html =
      '<div class="search-summary">' +
      (total
        ? t('search.results_html', { q: esc(query), series: res.totalSeries, episodes: res.totalEpisodes })
        : esc(t('search.no_results', { q: query }))) +
      '</div>';
    if (!total) {
      return (
        html +
        '<div class="empty"><h3>' +
        esc(t('search.none_title')) +
        '</h3><p>' +
        esc(t('search.none_text')) +
        '</p><a class="btn btn-primary btn-small" href="#/shows">' +
        esc(t('common.browse_series')) +
        '</a></div>'
      );
    }
    if (res.series.length) {
      html +=
        '<section class="search-section"><h2 class="search-section-title">' +
        esc(t('search.series_heading')) +
        '</h2><div class="poster-grid">' +
        res.series.map(cardPoster).join('') +
        '</div></section>';
    }
    if (res.episodes.length) {
      html +=
        '<section class="search-section"><h2 class="search-section-title">' +
        esc(t('search.episodes_heading')) +
        '</h2><div class="episode-list">' +
        res.episodes
          .map((hit) => episodeRowHtml({ ep: hit.ep, series: hit.series, season: hit.season, compact: true, showSeries: true }))
          .join('') +
        '</div></section>';
    }
    return html;
  }

  function viewList() {
    const fav = state.fav;
    const head =
      '<div class="page-head"><div class="page-head-main">' +
      '<div class="eyebrow">' +
      esc(t('list.eyebrow')) +
      '</div>' +
      '<h1 class="page-title">' +
      esc(t('list.title')) +
      '</h1>' +
      '<p class="page-sub">' +
      esc(fav.length ? plural(fav.length, 'list.sub_one', 'list.sub_many') : t('list.sub_empty')) +
      '</p></div></div>';
    if (!fav.length) {
      return (
        head +
        '<div class="empty"><h3>' +
        esc(t('list.empty_title')) +
        '</h3><p>' +
        esc(t('list.empty_text')) +
        '</p><a class="btn btn-primary btn-small" href="#/shows">' +
        esc(t('common.browse_series')) +
        '</a></div>'
      );
    }
    return head + '<div class="poster-grid">' + fav.map(cardPoster).join('') + '</div>';
  }

  function viewContinue() {
    const cw = state.cw;
    const head =
      '<div class="page-head"><div class="page-head-main">' +
      '<div class="eyebrow">' +
      esc(t('continue.eyebrow')) +
      '</div>' +
      '<h1 class="page-title">' +
      esc(t('continue.title')) +
      '</h1>' +
      '<p class="page-sub">' +
      esc(cw.length ? t('continue.sub_active') : t('continue.sub_empty')) +
      '</p></div></div>';
    if (!cw.length) {
      return (
        head +
        '<div class="empty"><h3>' +
        esc(t('continue.empty_title')) +
        '</h3><p>' +
        esc(t('continue.empty_text')) +
        '</p><a class="btn btn-primary btn-small" href="#/shows">' +
        esc(t('common.browse_series')) +
        '</a></div>'
      );
    }
    return head + '<div class="wide-grid">' + cw.map(cwCardHtml).join('') + '</div>';
  }

  function buildView(route) {
    switch (route.name) {
      case 'shows':
        return viewShows(route.cat || '');
      case 'show':
        return viewShow(route.id, route.t || '');
      case 'search':
        return viewSearch(route.q || '');
      case 'list':
        return viewList();
      case 'continue':
        return viewContinue();
      case 'home':
      default:
        return viewHome();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Rendering                                                         */
  /* ---------------------------------------------------------------- */

  function updateShowsGrid() {
    if (!state.route || state.route.name !== 'shows') return;
    const list = filterShows(state.route.cat || '');
    const grid = $id('shows-grid');
    const countEl = $id('shows-count');
    if (grid) {
      grid.innerHTML = list.length
        ? list.map(cardPoster).join('')
        : '<div class="grid-empty" style="grid-column:1/-1">' + esc(t('shows.empty')) + '</div>';
    }
    if (countEl) countEl.textContent = seriesCountLabel(list.length);
  }

  function bindShowsControls() {
    const q = $id('shows-q');
    const sort = $id('shows-sort');
    if (!q || !sort) return;
    q.value = state.showsUI.q;
    sort.value = state.showsUI.sort;
    q.addEventListener('input', () => {
      state.showsUI.q = q.value;
      updateShowsGrid();
    });
    sort.addEventListener('change', () => {
      state.showsUI.sort = sort.value;
      updateShowsGrid();
    });
  }

  function updateSyncMeta() {
    const el = $id('sync-meta');
    const btn = $id('sync-btn');
    if (el) {
      if (state.syncing) {
        const m = state.syncMeta;
        const txt = m.phase || t('sync.updating');
        el.innerHTML = '<span class="spinner"></span><span>' + esc(txt) + '</span>';
      } else {
        el.textContent = state.catalog ? t('sync.updated', { ago: timeAgo(state.catalog.builtAt) }) : '';
      }
    }
    if (btn) btn.disabled = !!state.syncing;
  }

  function updateChrome() {
    const r = state.route || {};
    let active = '';
    if (r.name === 'home') active = 'home';
    else if (r.name === 'shows') active = r.cat ? 'cat:' + r.cat : 'shows';
    else if (r.name === 'continue') active = 'continue';
    else if (r.name === 'list') active = 'list';
    sh.querySelectorAll('.nav-item').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === active));
    const set = (k, v) => {
      const el = sh.querySelector('[data-count="' + k + '"]');
      if (el) el.textContent = String(v);
    };
    if (state.catalog) {
      set('shows', state.seriesList.length);
      set('cw', state.cw.length);
      set('fav', state.fav.length);
      for (const c of CATEGORIES) set('cat:' + c.id, state.catCounts[c.id] || 0);
    }
    updateSyncMeta();
  }

  function renderViewContent() {
    if (state.dead) return;
    const view = $id('view');
    if (!view) return;
    const active = sh.activeElement;
    const focusInfo =
      active && active.id && view.contains(active) ? { id: active.id, start: active.selectionStart, end: active.selectionEnd } : null;
    view.innerHTML = buildView(state.route);
    updateChrome();
    if (state.route.name === 'shows') bindShowsControls();
    if (focusInfo) {
      const el = $id(focusInfo.id);
      if (el && typeof el.focus === 'function') {
        el.focus();
        try {
          el.setSelectionRange(focusInfo.start, focusInfo.end);
        } catch (e) {}
      }
    }
  }

  function renderRoute(opts) {
    const o = opts || {};
    if (state.dead) return;
    const content = $id('content');
    if (!content) return;
    const prevTop = content.scrollTop;
    state.route = parseHash();
    state.lastHash = location.hash;
    const si = $id('search-input');
    if (si) {
      if (state.route.name === 'search') {
        const q = state.route.q || '';
        if (si.value !== q) si.value = q;
      } else if (si.value) {
        si.value = '';
      }
    }
    renderViewContent();
    closeNav();
    if (o.keepScroll) content.scrollTop = prevTop;
    else if (!o.noScroll) content.scrollTop = 0;
  }

  function closeNav() {
    if (!state.navOpen) return;
    state.navOpen = false;
    const shell = $id('shell');
    if (shell) shell.classList.remove('nav-open');
  }

  function openNav() {
    state.navOpen = true;
    const shell = $id('shell');
    if (shell) shell.classList.add('nav-open');
  }

  function updateSidebarUI() {
    if (!sh) return;
    const collapsed = !!state.sidebarCollapsed;
    const shell = $id('shell');
    if (shell) shell.classList.toggle('sidebar-collapsed', collapsed);
    const btn = $id('sidebar-toggle');
    if (btn) {
      const label = t(collapsed ? 'nav.expand' : 'nav.collapse');
      btn.innerHTML = collapsed ? ICONS.chevronRight : ICONS.chevronLeft;
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      btn.setAttribute('aria-expanded', String(!collapsed));
    }
  }

  function toggleSidebar() {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    storeValue(SIDEBAR_KEY, state.sidebarCollapsed ? 'collapsed' : 'expanded');
    updateSidebarUI();
  }

  /* ---------------------------------------------------------------- */
  /* Event handlers                                                    */
  /* ---------------------------------------------------------------- */

  function onClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;

    const langEl = t.closest('[data-set-lang]');
    if (langEl) {
      e.preventDefault();
      setLanguage(langEl.getAttribute('data-set-lang'));
      return;
    }

    const themeEl = t.closest('[data-set-theme]');
    if (themeEl) {
      e.preventDefault();
      setTheme(themeEl.getAttribute('data-set-theme'));
      return;
    }

    const actionEl = t.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-action');
      if (action === 'settings') {
        e.preventDefault();
        toggleSettings();
        return;
      }
      if (action === 'menu') {
        e.preventDefault();
        if (state.navOpen) closeNav();
        else openNav();
        return;
      }
      if (action === 'toggle-sidebar') {
        e.preventDefault();
        toggleSidebar();
        return;
      }
      if (action === 'close-nav') {
        closeNav();
        return;
      }
      if (action === 'sync') {
        e.preventDefault();
        manualSync();
        return;
      }
      if (action === 'native') {
        e.preventDefault();
        try {
          sessionStorage.setItem('whtvfx:native', '1');
        } catch (err) {}
        location.reload();
        return;
      }
      if (action === 'retry') {
        e.preventDefault();
        retryBoot();
        return;
      }
    }

    const watchEl = t.closest('[data-watch-toggle]');
    if (watchEl) {
      e.preventDefault();
      const epId = watchEl.getAttribute('data-watch-toggle');
      if (!epId) return;
      const cur = state.progress.get(epId);
      const markWatched = !(cur && cur.progress >= 0.98);
      setEpisodeWatched(epId, markWatched);
      const fresh = sh && sh.querySelector('[data-watch-toggle="' + epId.replace(/["\\]/g, '') + '"]');
      if (fresh && typeof fresh.focus === 'function') fresh.focus();
      return;
    }

    const playEl = t.closest('[data-play]');
    if (playEl) {
      e.preventDefault();
      const url = playEl.getAttribute('data-play');
      if (url) location.assign(url);
      return;
    }

    const seasonEl = t.closest('[data-season]');
    if (seasonEl) {
      e.preventDefault();
      const sid = seasonEl.getAttribute('data-show');
      const sn = seasonEl.getAttribute('data-season');
      try {
        history.replaceState(null, '', '/#/show/' + sid + '?t=' + sn);
      } catch (err) {}
      state.route = parseHash();
      state.lastHash = location.hash;
      renderRoute({ keepScroll: true });
      return;
    }

    const scrollEl = t.closest('[data-scroll]');
    if (scrollEl) {
      e.preventDefault();
      const wrap = scrollEl.closest('.row-scroll');
      const track = wrap && wrap.querySelector('.row-track');
      if (track) {
        const dir = Number(scrollEl.getAttribute('data-scroll')) || 1;
        track.scrollBy({ left: dir * Math.max(260, track.clientWidth * 0.8), behavior: 'smooth' });
      }
      return;
    }

    if (isSettingsOpen() && !t.closest('#settings-wrap')) closeSettings();

    const link = t.closest('a[href^="#/"]');
    if (link) closeNav();
  }

  function onHashChange() {
    if (state.dead || !state.ready || !ui.active) return;
    if (location.hash === state.lastHash) return;
    renderRoute();
    refreshUserData();
  }

  function onKeyDown(e) {
    if (state.dead || !state.ready || !ui.active) return;
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const ae = sh.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      e.preventDefault();
      const si = $id('search-input');
      if (si) {
        si.focus();
        si.select();
      }
    } else if (e.key === 'Escape') {
      if (isSettingsOpen()) closeSettings();
      else if (state.navOpen) closeNav();
    }
  }

  function onSearchInput() {
    if (state.dead || !state.ready || !ui.active) return;
    const si = $id('search-input');
    if (!si) return;
    const q = si.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      if (state.dead || !state.ready || !ui.active) return;
      const wasSearch = state.route && state.route.name === 'search';
      const newHash = '#/search' + (q ? '?q=' + encodeURIComponent(q) : '');
      try {
        history.replaceState(null, '', '/' + newHash);
      } catch (e) {}
      state.route = parseHash();
      state.lastHash = location.hash;
      renderViewContent();
      if (!wasSearch) {
        const content = $id('content');
        if (content) content.scrollTop = 0;
      }
    }, 110);
  }

  function onSearchKey(e) {
    if (state.dead || !state.ready || !ui.active) return;
    const si = $id('search-input');
    if (!si) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      clearTimeout(searchTimer);
      const q = si.value.trim();
      if (!q) return;
      const res = searchCatalog(q);
      if (res.series.length) {
        location.hash = '#/show/' + res.series[0].id;
      } else if (res.episodes.length) {
        const url = playUrl(res.episodes[0].ep.webLink);
        if (url) location.assign(url);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      si.blur();
      if (state.route && state.route.name === 'search') {
        si.value = '';
        clearTimeout(searchTimer);
        try {
          history.replaceState(null, '', '/#/home');
        } catch (err) {}
        state.route = parseHash();
        state.lastHash = location.hash;
        renderViewContent();
      }
    }
  }

  function attachSearchInput() {
    if (searchInputEl) {
      searchInputEl.removeEventListener('input', onSearchInput);
      searchInputEl.removeEventListener('keydown', onSearchKey);
    }
    const si = $id('search-input');
    searchInputEl = si || null;
    if (si) {
      si.addEventListener('input', onSearchInput);
      si.addEventListener('keydown', onSearchKey);
    }
  }

  function onSchemeChange() {
    if (THEME_MODE === 'system') applyTheme();
  }

  function onLanguageChange() {
    if (readStored(LANG_KEY)) return;
    const next = detectBrowserLanguage();
    if (next === LANG) return;
    LANG = next;
    rebuildCategories();
    hydrate();
    remountShell();
  }

  function bindEvents() {
    const onErr = (e) => {
      const t = e.target;
      if (t && t.tagName === 'IMG') t.classList.add('is-broken');
    };
    sh.addEventListener('click', onClick);
    sh.addEventListener('error', onErr, true);
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('languagechange', onLanguageChange);
    const onVisibilityChange = () => {
      if (!document.hidden) refreshUserDataWithRetry();
    };
    const onWindowFocus = () => refreshUserDataWithRetry();
    const onPageShow = (e) => {
      if (e && e.persisted) refreshUserDataWithRetry();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('pageshow', onPageShow);
    if (DARK_SCHEME) {
      if (typeof DARK_SCHEME.addEventListener === 'function') DARK_SCHEME.addEventListener('change', onSchemeChange);
      else if (typeof DARK_SCHEME.addListener === 'function') DARK_SCHEME.addListener(onSchemeChange);
    }
    cleanups.push(() => {
      sh.removeEventListener('click', onClick);
      sh.removeEventListener('error', onErr, true);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('languagechange', onLanguageChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('pageshow', onPageShow);
      if (DARK_SCHEME) {
        if (typeof DARK_SCHEME.removeEventListener === 'function') DARK_SCHEME.removeEventListener('change', onSchemeChange);
        else if (typeof DARK_SCHEME.removeListener === 'function') DARK_SCHEME.removeListener(onSchemeChange);
      }
      if (searchInputEl) {
        searchInputEl.removeEventListener('input', onSearchInput);
        searchInputEl.removeEventListener('keydown', onSearchKey);
        searchInputEl = null;
      }
      clearTimeout(searchTimer);
      clearTimeout(userRefreshTimer);
      userRefreshTimer = null;
    });
  }

  /* ---------------------------------------------------------------- */
  /* Boot screen                                                       */
  /* ---------------------------------------------------------------- */

  function setBootProgress(text, pct) {
    const st = $id('boot-status');
    const bar = $id('boot-bar-fill');
    if (st) st.textContent = text || t('boot.preparing');
    if (bar) bar.style.width = clamp(pct || 0, 0, 100) + '%';
  }

  function showBootError() {
    state.bootActive = true;
    const boot = $id('boot');
    if (boot) boot.classList.remove('is-done');
    const st = $id('boot-status');
    if (st) st.textContent = t('boot.error');
    const actions = $id('boot-actions');
    if (actions) actions.hidden = false;
    const bar = $id('boot-bar-fill');
    if (bar) bar.style.width = '0%';
  }

  function hideBoot() {
    state.bootActive = false;
    const boot = $id('boot');
    if (boot) boot.classList.add('is-done');
    const actions = $id('boot-actions');
    if (actions) actions.hidden = true;
  }

  async function retryBoot() {
    const actions = $id('boot-actions');
    if (actions) actions.hidden = true;
    const st = $id('boot-status');
    if (st) st.textContent = t('boot.retrying');
    try {
      await syncAll({ force: false });
      if (state.dead) return;
      if (!state.catalog || !Object.keys(state.catalog.series || {}).length) {
        showBootError();
        return;
      }
      hydrate();
      state.ready = true;
      hideBoot();
      renderRoute();
    } catch (e) {
      showBootError();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Shell & app startup                                               */
  /* ---------------------------------------------------------------- */

  function settingsHTML() {
    const langBtn = (code, label) =>
      '<button type="button" class="seg-btn" data-set-lang="' +
      code +
      '" aria-pressed="' +
      (LANG === code) +
      '">' +
      esc(label) +
      '</button>';
    const themeBtn = (mode, icon, label) =>
      '<button type="button" class="seg-btn" data-set-theme="' +
      mode +
      '" aria-pressed="' +
      (THEME_MODE === mode) +
      '">' +
      icon +
      '<span>' +
      esc(label) +
      '</span></button>';
    return (
      '<div class="settings-wrap" id="settings-wrap">' +
      '<button class="settings-btn" id="settings-btn" type="button" data-action="settings" aria-haspopup="dialog" aria-expanded="false" aria-label="' +
      esc(t('settings.title')) +
      '" title="' +
      esc(t('settings.title')) +
      '">' +
      ICONS.settings +
      '</button>' +
      '<div class="settings-panel" id="settings-panel" role="dialog" aria-label="' +
      esc(t('settings.title')) +
      '" hidden>' +
      '<div class="settings-head">' +
      esc(t('settings.title')) +
      '</div>' +
      '<div class="settings-group">' +
      '<div class="settings-label">' +
      esc(t('settings.language')) +
      '</div>' +
      '<div class="segmented segmented--2" role="group" aria-label="' +
      esc(t('settings.language')) +
      '">' +
      langBtn('es', 'Español') +
      langBtn('en', 'English') +
      '</div>' +
      '</div>' +
      '<div class="settings-group">' +
      '<div class="settings-label">' +
      esc(t('settings.theme')) +
      '</div>' +
      '<div class="segmented segmented--3" role="group" aria-label="' +
      esc(t('settings.theme')) +
      '">' +
      themeBtn('system', ICONS.monitor, t('settings.system')) +
      themeBtn('dark', ICONS.moon, t('settings.dark')) +
      themeBtn('light', ICONS.sun, t('settings.light')) +
      '</div>' +
      '</div>' +
      '<div class="settings-note">' +
      esc(t('settings.note')) +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function shellHTML() {
    const collapsed = state.sidebarCollapsed;
    const toggleLabel = t(collapsed ? 'nav.expand' : 'nav.collapse');
    return (
      '<div class="whtvfx-root" lang="' +
      esc(LANG) +
      '" data-theme="' +
      esc(resolvedTheme()) +
      '">' +
      '<div class="shell' +
      (collapsed ? ' sidebar-collapsed' : '') +
      '" id="shell">' +
      '<aside class="sidebar" id="sidebar" aria-label="' +
      esc(t('nav.label')) +
      '">' +
      '<div class="sidebar-head">' +
      '<a class="brand" href="#/home" aria-label="' +
      esc(t('nav.brand_home')) +
      '">' +
      '<span class="brand-mark" aria-hidden="true">W</span>' +
      '<span class="brand-text"><span class="brand-kicker">WHTV</span><span class="brand-name">Facelift</span></span>' +
      '</a>' +
      '<button class="sidebar-toggle" id="sidebar-toggle" type="button" data-action="toggle-sidebar" aria-controls="sidebar" aria-expanded="' +
      String(!collapsed) +
      '" aria-label="' +
      esc(toggleLabel) +
      '" title="' +
      esc(toggleLabel) +
      '">' +
      (collapsed ? ICONS.chevronRight : ICONS.chevronLeft) +
      '</button>' +
      '</div>' +
      '<nav class="nav">' +
      '<div class="nav-section"><div class="nav-label">' +
      esc(t('nav.explore')) +
      '</div>' +
      navItem('home', '#/home', ICONS.home, t('nav.home')) +
      navItem('shows', '#/shows', ICONS.shows, t('nav.shows'), '<span class="nav-count" data-count="shows">–</span>') +
      navItem('continue', '#/continue', ICONS.playCircle, t('nav.continue'), '<span class="nav-count" data-count="cw">–</span>') +
      navItem('list', '#/list', ICONS.bookmark, t('nav.list'), '<span class="nav-count" data-count="fav">–</span>') +
      '</div>' +
      '<div class="nav-section"><div class="nav-label">' +
      esc(t('nav.categories')) +
      '</div>' +
      CATEGORIES.map((c) =>
        navItem(
          'cat:' + c.id,
          '#/shows?cat=' + c.id,
          ICONS[c.icon],
          c.name,
          '<span class="nav-count" data-count="cat:' + c.id + '">–</span>',
        ),
      ).join('') +
      '</div>' +
      '</nav>' +
      '<div class="sidebar-foot">' +
      '<button class="sync-btn" id="sync-btn" type="button" data-action="sync" aria-label="' +
      esc(t('nav.sync')) +
      '" title="' +
      esc(t('nav.sync')) +
      '">' +
      ICONS.refresh +
      '<span>' +
      esc(t('nav.sync')) +
      '</span></button>' +
      '<div class="sync-meta" id="sync-meta"></div>' +
      '<a class="native-link" href="#" data-action="native">' +
      esc(t('nav.native')) +
      '</a>' +
      '</div>' +
      '</aside>' +
      '<div class="nav-scrim" data-action="close-nav"></div>' +
      '<div class="main">' +
      '<header class="topbar">' +
      '<button class="menu-btn" type="button" data-action="menu" aria-label="' +
      esc(t('nav.open_menu')) +
      '">' +
      ICONS.menu +
      '</button>' +
      '<a class="mobile-brand" href="#/home"><span class="brand-mark" aria-hidden="true">W</span><span>WHTV Facelift</span></a>' +
      '<div class="search-wrap">' +
      '<span class="search-icon">' +
      ICONS.search +
      '</span>' +
      '<input class="search-input" id="search-input" type="search" placeholder="' +
      esc(t('topbar.search_placeholder')) +
      '" autocomplete="off" spellcheck="false" aria-label="' +
      esc(t('topbar.search_aria')) +
      '">' +
      '<kbd class="search-kbd">/</kbd>' +
      '</div>' +
      '<div class="topbar-right">' +
      '<span class="session-pill" title="' +
      esc(t('topbar.session_title')) +
      '"><span class="dot"></span> ' +
      esc(t('topbar.session')) +
      '</span>' +
      settingsHTML() +
      '</div>' +
      '</header>' +
      '<div class="content" id="content" tabindex="-1"><div class="view" id="view"></div></div>' +
      '</div>' +
      '<div class="boot" id="boot">' +
      '<div class="boot-mark" aria-hidden="true">W</div>' +
      '<div class="boot-title">WHTV <em>Facelift</em></div>' +
      '<div class="boot-status" id="boot-status">' +
      esc(t('boot.loading')) +
      '</div>' +
      '<div class="boot-bar"><span id="boot-bar-fill"></span></div>' +
      '<div class="boot-actions" id="boot-actions" hidden><button class="btn btn-primary btn-small" type="button" data-action="retry">' +
      esc(t('boot.retry')) +
      '</button></div>' +
      '<p class="boot-note">' +
      esc(t('boot.note')) +
      '</p>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function isSettingsOpen() {
    const panel = $id('settings-panel');
    return !!panel && !panel.hidden;
  }

  function updateSettingsUI() {
    if (!sh) return;
    const open = isSettingsOpen();
    const btn = $id('settings-btn');
    if (btn) btn.setAttribute('aria-expanded', String(open));
    sh.querySelectorAll('[data-set-lang]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.getAttribute('data-set-lang') === LANG));
    });
    sh.querySelectorAll('[data-set-theme]').forEach((el) => {
      el.setAttribute('aria-pressed', String(el.getAttribute('data-set-theme') === THEME_MODE));
    });
  }

  function openSettings() {
    const panel = $id('settings-panel');
    if (panel) panel.hidden = false;
    updateSettingsUI();
  }

  function closeSettings() {
    const panel = $id('settings-panel');
    if (panel) panel.hidden = true;
    const btn = $id('settings-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function toggleSettings() {
    if (isSettingsOpen()) closeSettings();
    else openSettings();
  }

  function applyTheme() {
    const resolved = resolvedTheme();
    if (sh) {
      const rootEl = sh.querySelector('.whtvfx-root');
      if (rootEl) rootEl.setAttribute('data-theme', resolved);
    }
    try {
      document.documentElement.style.setProperty('background-color', resolved === 'light' ? LIGHT_BG : DARK_BG, 'important');
    } catch (e) {}
  }

  function setTheme(mode) {
    if (!THEME_MODES.includes(mode)) return;
    THEME_MODE = mode;
    storeValue(THEME_KEY, mode);
    applyTheme();
    updateSettingsUI();
  }

  function setLanguage(next) {
    if (!SUPPORTED_LANGS.includes(next) || next === LANG) {
      updateSettingsUI();
      return;
    }
    LANG = next;
    storeValue(LANG_KEY, next);
    rebuildCategories();
    hydrate();
    remountShell();
  }

  function mountShell() {
    if (!sh) return;
    let appRoot = sh.getElementById('app-root');
    if (!appRoot) {
      appRoot = document.createElement('div');
      appRoot.id = 'app-root';
      sh.appendChild(appRoot);
    }
    appRoot.innerHTML = shellHTML();
    if (state.ready) {
      const boot = $id('boot');
      if (boot) boot.classList.add('is-done');
      const actions = $id('boot-actions');
      if (actions) actions.hidden = true;
    }
    applyTheme();
    updateSidebarUI();
    attachSearchInput();
    updateSyncMeta();
  }

  function remountShell() {
    if (state.dead || !sh) return;
    const content = $id('content');
    const top = content ? content.scrollTop : 0;
    const wasOpen = isSettingsOpen();
    mountShell();
    if (state.ready) {
      state.route = parseHash();
      state.lastHash = location.hash;
      renderRoute({ noScroll: true });
      const newContent = $id('content');
      if (newContent) newContent.scrollTop = top;
    }
    if (wasOpen) openSettings();
  }

  async function initApp() {
    if (ui.mounted || !document.body) return;
    ui.mounted = true;
    // Early styles & host
    const earlyStyle = document.createElement('style');
    earlyStyle.id = 'whtvfx-early-style';
    earlyStyle.textContent =
      'html.whtvfx-boot body > * { visibility: hidden !important; }' +
      'html.whtvfx-active, html.whtvfx-active body { overflow: hidden !important; height: 100% !important; }' +
      'html.whtvfx-active body > *:not(#whtvfx-host) { display: none !important; }';
    (document.head || document.documentElement).appendChild(earlyStyle);
    ui.earlyStyle = earlyStyle;
    cleanups.push(() => earlyStyle.remove());

    mapInitialUrl();

    const host = document.createElement('div');
    host.id = 'whtvfx-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;width:100%;height:100%;';
    document.body.appendChild(host);
    ui.host = host;
    ui.active = true;
    cleanups.push(() => host.remove());

    sh = host.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = STYLES;
    sh.appendChild(styleEl);

    state.route = parseHash();
    state.lastHash = location.hash;
    bindEvents();
    mountShell();

    // reveal our app; hide native
    document.documentElement.classList.remove('whtvfx-boot');
    document.documentElement.classList.add('whtvfx-active');
    applyTheme();
    observeDomGuards();
    state.onBootProgress = (text, pct) => setBootProgress(text, pct);

    const cached = await idbGet(CACHE_KEY);
    if (state.dead) return;

    if (cached && cached.v === CACHE_VERSION && cached.series && Object.keys(cached.series).length) {
      state.catalog = cached;
      hydrate();
      state.ready = true;
      hideBoot();
      renderRoute();
      const age = Date.now() - (cached.builtAt || 0);
      if (age > QUICK_REFRESH) backgroundRefresh();
      else refreshUserDataWithRetry();
      return;
    }

    // First run: wait for catalog sync
    try {
      await syncAll({ force: false });
      if (state.dead) return;
      if (!state.catalog || !Object.keys(state.catalog.series || {}).length) {
        showBootError();
        return;
      }
      hydrate();
      state.ready = true;
      hideBoot();
      renderRoute();
    } catch (e) {
      showBootError();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Player helper (runs on /player, keeps the official player)        */
  /* ---------------------------------------------------------------- */

  function initPlayerHelper() {
    if (document.getElementById('whtvfx-player-bar')) return;
    const style = document.createElement('style');
    style.id = 'whtvfx-player-style';
    style.textContent =
      '#whtvfx-player-bar{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:2147483600;display:flex;gap:8px;align-items:center;justify-content:center;font-family:"Avenir Next","Segoe UI","Helvetica Neue",Arial,sans-serif;opacity:0;transition:opacity .25s ease;pointer-events:none}' +
      '#whtvfx-player-bar.is-visible{opacity:1;pointer-events:auto}' +
      '#whtvfx-player-bar .whtvfx-pbtn{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(9,10,12,.8);color:#f2eee5;font-size:13px;font-weight:600;line-height:1;text-decoration:none;cursor:pointer;backdrop-filter:blur(10px);box-shadow:0 6px 20px rgba(0,0,0,.4);white-space:nowrap}' +
      '#whtvfx-player-bar .whtvfx-pbtn:hover{border-color:rgba(210,169,79,.65);color:#f0d58a}' +
      '#whtvfx-player-bar .whtvfx-pbtn svg{display:block}' +
      '#whtvfx-player-bar .whtvfx-pbtn[hidden]{display:none}' +
      '#whtvfx-reactivate{position:fixed;right:16px;bottom:16px;z-index:2147483600;padding:9px 14px;border-radius:999px;border:1px solid rgba(210,169,79,.55);background:rgba(9,10,12,.86);color:#f0d58a;font:600 12.5px "Avenir Next","Segoe UI",sans-serif;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,.4)}';
    document.head.appendChild(style);
    cleanups.push(() => style.remove());

    const bar = document.createElement('div');
    bar.id = 'whtvfx-player-bar';
    bar.innerHTML =
      '<button type="button" class="whtvfx-pbtn" id="whtvfx-p-back">' +
      ICONS.arrowLeft +
      '<span>' +
      esc(t('player.library')) +
      '</span></button>' +
      '<a class="whtvfx-pbtn" id="whtvfx-p-episodes" hidden href="#">' +
      esc(t('player.episodes')) +
      '</a>';
    document.body.appendChild(bar);
    cleanups.push(() => bar.remove());

    let hideTimer = null;
    const wake = () => {
      bar.classList.add('is-visible');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => bar.classList.remove('is-visible'), 3200);
    };
    window.addEventListener('mousemove', wake, { passive: true });
    window.addEventListener('touchstart', wake, { passive: true });
    cleanups.push(() => {
      window.removeEventListener('mousemove', wake);
      window.removeEventListener('touchstart', wake);
      clearTimeout(hideTimer);
    });
    wake();

    const back = bar.querySelector('#whtvfx-p-back');
    if (back) {
      back.addEventListener('click', () => {
        const ref = document.referrer || '';
        if (ref.indexOf(ORIGIN) === 0 && history.length > 1) history.back();
        else location.assign('/#/home');
      });
    }

    // Resolve series for the "Episodios" shortcut from the cached catalog.
    (async () => {
      try {
        const selfLink = new URLSearchParams(location.search).get('self-link') || '';
        const m = selfLink.match(/video-preload\/(\d+)\//) || selfLink.match(/\/assets\/(\d+)/);
        if (!m) return;
        const epId = m[1];
        // Also handle feed-url style links (/player?feed-url=.../assets/ID...)
        const catalog = await idbGet(CACHE_KEY);
        if (!catalog || !catalog.series) return;
        let found = null;
        for (const s of Object.values(catalog.series)) {
          outer: for (const season of s.seasons || []) {
            for (const ep of season.episodes || []) {
              if (String(ep.id) === String(epId)) {
                found = { sid: s.id, season: season.index };
                break outer;
              }
            }
          }
          if (found) break;
        }
        if (!found) return;
        const link = bar.querySelector('#whtvfx-p-episodes');
        if (link) {
          link.href = '/#/show/' + found.sid + (found.season ? '?t=' + found.season : '');
          link.hidden = false;
        }
      } catch (e) {}
    })();
  }

  /* ---------------------------------------------------------------- */
  /* Entry point & SPA lifecycle                                       */
  /* ---------------------------------------------------------------- */

  // Warhammer TV is a Remix/React app that hydrates the whole document. Any DOM
  // we touch before hydration finishes makes React bail out and re-render the
  // document from scratch, wiping our UI (the "flash" then native site). So we
  // wait until React has committed its tree, then mount; and we follow the SPA
  // router (pushState/replaceState/hashchange) so we step aside on /oauth and
  // come back after login without needing a reload.

  function sessionNative() {
    try {
      return sessionStorage.getItem('whtvfx:native') === '1';
    } catch (e) {
      return false;
    }
  }

  function removeReactivate() {
    if (reactivateBtn) {
      try {
        reactivateBtn.remove();
      } catch (e) {}
      reactivateBtn = null;
    }
    const stale = document.getElementById('whtvfx-reactivate');
    if (stale) stale.remove();
  }

  function showReactivate() {
    if (!document.body || document.getElementById('whtvfx-reactivate')) return;
    const btn = document.createElement('button');
    btn.id = 'whtvfx-reactivate';
    btn.type = 'button';
    btn.textContent = t('native.reactivate');
    btn.style.cssText =
      'position:fixed;right:16px;bottom:16px;z-index:2147483600;padding:9px 14px;border-radius:999px;border:1px solid rgba(210,169,79,.55);background:rgba(9,10,12,.86);color:#f0d58a;font:600 12.5px "Avenir Next","Segoe UI",sans-serif;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,.4)';
    btn.addEventListener('click', () => {
      try {
        sessionStorage.removeItem('whtvfx:native');
      } catch (e) {}
      location.reload();
    });
    document.body.appendChild(btn);
    reactivateBtn = btn;
  }

  function observeDomGuards() {
    if (controllerStopped) return;
    if (!guardObs) {
      guardObs = new MutationObserver(() => {
        if (ui.active && !controllerStopped) ensureUiAttached();
      });
    }
    guardObs.disconnect();
    if (!ui.active) return;
    const de = document.documentElement;
    const head = document.head;
    const body = document.body;
    try {
      if (de) guardObs.observe(de, { attributes: true, attributeFilter: ['class', 'style'], childList: true });
      if (head) guardObs.observe(head, { childList: true });
      if (body) guardObs.observe(body, { childList: true });
    } catch (e) {}
  }

  // Re-attach our host and classes if React (or anything else) removed them.
  function ensureUiAttached() {
    if (!ui.active || !ui.host || controllerStopped) return;
    if (guardObs) guardObs.disconnect();
    const de = document.documentElement;
    const head = document.head || de;
    const body = document.body;
    if (ui.earlyStyle && !ui.earlyStyle.isConnected && head) head.appendChild(ui.earlyStyle);
    if (!ui.host.isConnected && body) body.appendChild(ui.host);
    if (de) {
      if (de.classList.contains('whtvfx-boot')) de.classList.remove('whtvfx-boot');
      if (!de.classList.contains('whtvfx-active')) de.classList.add('whtvfx-active');
      try {
        de.style.setProperty('background-color', themeBackground(), 'important');
      } catch (e) {}
    }
    observeDomGuards();
  }

  // Step aside on routes where our UI does not belong (e.g. /oauth login).
  function suspendApp() {
    if (!ui.active) return;
    ui.active = false;
    if (guardObs) guardObs.disconnect();
    try {
      if (ui.host) ui.host.remove();
    } catch (e) {}
    try {
      if (ui.earlyStyle) ui.earlyStyle.remove();
    } catch (e) {}
    const bs = document.getElementById('whtvfx-boot-style');
    if (bs) bs.remove();
    const de = document.documentElement;
    if (de) {
      de.classList.remove('whtvfx-boot', 'whtvfx-active');
      de.style.removeProperty('background-color');
    }
  }

  // Put the already-built UI back after returning from /oauth (SPA navigation).
  function resumeApp() {
    if (!ui.host || ui.active) return;
    ui.active = true;
    ensureUiAttached();
    try {
      state.route = parseHash();
      state.lastHash = location.hash;
    } catch (e) {}
    if (state.ready) {
      renderRoute({ noScroll: true });
      backgroundRefresh();
    } else if (!state.syncing && !state.syncPromise && state.bootActive) {
      retryBoot();
    }
  }

  function boot() {
    if (!isHijackPath(location.pathname)) return;
    if (sessionNative()) return;
    // Another instance (e.g. extension + userscript both installed) is already active.
    if (ui.mounted || ui.host || document.getElementById('whtvfx-host')) return;
    initApp();
  }

  function runPlayerHelperOnce() {
    if (playerHelperStarted) return;
    playerHelperStarted = true;
    try {
      initPlayerHelper();
    } catch (e) {}
  }

  function syncRoute() {
    if (controllerStopped || !siteReady) return;
    lastKnownHref = location.href;
    const native = sessionNative();

    // Player helper path (official player untouched).
    if (/^\/player\/?$/.test(location.pathname)) {
      if (ui.active) suspendApp();
      removeReactivate();
      if (!native) runPlayerHelperOnce();
      return;
    }

    if (!isHijackPath(location.pathname)) {
      removeReactivate();
      if (ui.active) suspendApp();
      return;
    }

    if (native) {
      if (ui.active) suspendApp();
      showReactivate();
      return;
    }

    removeReactivate();
    if (ui.active) {
      ensureUiAttached();
      return;
    }
    if (ui.mounted) {
      resumeApp();
      return;
    }
    boot();
  }

  function scheduleRouteSync() {
    if (controllerStopped) return;
    clearTimeout(routeSyncTimer);
    routeSyncTimer = setTimeout(() => {
      if (!controllerStopped && siteReady) syncRoute();
    }, 0);
  }

  function pageHasReactRoot() {
    try {
      const de = document.documentElement;
      const body = document.body;
      const has = (el) => !!el && Object.keys(el).some((k) => k.indexOf('__reactFiber$') === 0 || k.indexOf('__reactContainer$') === 0);
      return has(de) || has(body);
    } catch (e) {
      return false;
    }
  }

  function markSiteReady() {
    if (siteReady || controllerStopped) return;
    siteReady = true;
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
    syncRoute();
    // Fallback watcher for URL changes that don't emit events.
    watchInterval = setInterval(() => {
      if (!controllerStopped && location.href !== lastKnownHref) syncRoute();
    }, 350);
  }

  function pageExpectsReact() {
    try {
      return !!(window.__remixContext || window.__remixRouteModules);
    } catch (e) {
      return false;
    }
  }

  function controllerTick() {
    if (controllerStopped || siteReady) return;
    if (pageHasReactRoot()) {
      markSiteReady();
      return;
    }
    if (document.readyState === 'complete') {
      if (!completeSince) completeSince = Date.now();
      // Fallback for non-React pages; Remix pages always hydrate, so wait longer there.
      const wait = pageExpectsReact() ? 4000 : 450;
      if (Date.now() - completeSince > wait) markSiteReady();
    }
  }

  // Keep the global teardown fresh for every injection
  window.__whtvfxTeardown = () => {
    controllerStopped = true;
    clearTimeout(routeSyncTimer);
    if (tickInterval) clearInterval(tickInterval);
    if (watchInterval) clearInterval(watchInterval);
    tickInterval = null;
    watchInterval = null;
    for (const fn of controllerCleanups.splice(0)) {
      try {
        fn();
      } catch (e) {}
    }
    if (guardObs) guardObs.disconnect();
    guardObs = null;
    removeReactivate();
    ui.active = false;
    ui.mounted = false;
    ui.host = null;
    ui.earlyStyle = null;

    state.dead = true;
    try {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown, true);
    } catch (e) {}
    for (const fn of cleanups.splice(0)) {
      try {
        fn();
      } catch (e) {}
    }
    const bs = document.getElementById('whtvfx-boot-style');
    if (bs) bs.remove();
    try {
      document.documentElement.classList.remove('whtvfx-boot', 'whtvfx-active');
      document.documentElement.style.removeProperty('background-color');
    } catch (e) {}
    sh = null;
    searchInputEl = null;
    state.ready = false;
  };

  // Watch SPA route changes (Remix router / history API).
  window.addEventListener('popstate', scheduleRouteSync);
  window.addEventListener('hashchange', scheduleRouteSync);
  controllerCleanups.push(() => {
    window.removeEventListener('popstate', scheduleRouteSync);
    window.removeEventListener('hashchange', scheduleRouteSync);
  });
  for (const method of ['pushState', 'replaceState']) {
    const orig = history[method];
    if (typeof orig !== 'function') continue;
    const wrapped = function () {
      const result = orig.apply(this, arguments);
      scheduleRouteSync();
      return result;
    };
    try {
      history[method] = wrapped;
      controllerCleanups.push(() => {
        if (history[method] === wrapped) history[method] = orig;
      });
    } catch (e) {}
  }

  // Wait for React to hydrate before touching the DOM.
  if (document.readyState === 'complete') completeSince = Date.now();
  tickInterval = setInterval(controllerTick, 25);
  controllerTick();
})();
