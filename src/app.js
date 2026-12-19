/* Warhammer TV Facelift — application logic (single-file userscript core) */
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

  const CATEGORIES = [
    {
      id: 'animations',
      name: 'Animaciones',
      label: 'Animación',
      icon: 'star',
      blurb: 'Series animadas originales de Warhammer+',
      keywords: 'animation animated animacion animaciones anime original',
    },
    {
      id: 'painting',
      name: 'Pintura y modelismo',
      label: 'Pintura',
      icon: 'brush',
      blurb: 'Masterclass, técnicas, proyectos y hobby',
      keywords: 'painting paint hobby modelismo pintura miniatures masterclass colour color conversion',
    },
    {
      id: 'battles',
      name: 'Batallas y partidas',
      label: 'Batalla',
      icon: 'dice',
      blurb: 'Battle Reports, tácticas y campañas de mesa',
      keywords: 'battle report gaming game batallas partidas tabletop campaign arena',
    },
    {
      id: 'lore',
      name: 'Lore y libros',
      label: 'Lore',
      icon: 'book',
      blurb: 'Historia, personajes y Black Library',
      keywords: 'lore books reading black library novel historia libros autores',
    },
    {
      id: 'shows',
      name: 'Charlas y programas',
      label: 'Programa',
      icon: 'mic',
      blurb: 'Talk shows, concursos y detrás de las cámaras',
      keywords: 'talk show podcast trivia quiz entrevistas programas trailers',
    },
    {
      id: 'scores',
      name: 'Bandas sonoras',
      label: 'Banda sonora',
      icon: 'music',
      blurb: 'Scores originales de las animaciones',
      keywords: 'score soundtrack music banda sonora original score tracks',
    },
  ];
  const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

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
    { pid: 4, title: 'Nuevos estrenos' },
    { pid: 51, title: 'Top 10 de la semana' },
    { pid: 6, title: 'Exclusivos Warhammer+' },
    { pid: 34, title: 'Animaciones originales' },
    { pid: 43, title: 'Episodios de animación' },
    { pid: 13, title: 'Charlas y programas' },
    { pid: 19, title: 'Gratis para todos' },
    { pid: 20, title: 'Tráilers cinematográficos' },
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
    if (!ts) return 'hace un momento';
    const diff = Date.now() - ts;
    if (diff < 60000) return 'ahora mismo';
    const min = Math.round(diff / 60000);
    if (min < 60) return 'hace ' + min + ' min';
    const h = Math.round(min / 60);
    if (h < 24) return 'hace ' + h + ' h';
    const d = Math.round(h / 24);
    return d === 1 ? 'hace 1 día' : 'hace ' + d + ' días';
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
    if (label && label.id === 'scores')
      return (
        'Banda sonora original de ' +
        series.title.replace(/\s*[-–—]?\s*original score\s*$/i, '') +
        ', disponible para escuchar en Warhammer TV.'
      );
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
    bootActive: true,
    onBootProgress: null,
  };

  let sh = null; // shadow root
  const cleanups = [];
  let searchTimer = null;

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
      state.onBootProgress(state.syncMeta.phase || 'Preparando tu biblioteca…', state.syncMeta.pct || 0);
    }
  }

  async function syncAll(opts) {
    const options = opts || {};
    if (state.syncPromise) return state.syncPromise;
    state.syncing = true;
    setSyncMeta({ label: 'Actualizando catálogo', done: 0, total: 0, phase: 'Reuniendo series y novedades…', pct: 4 });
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
                if (entries.length) next.playlists[f.pid] = { title: f.title, entries };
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
        if (!okCount && !Object.keys(next.series).length) throw new Error('No se pudo conectar con Warhammer TV');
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
          label: 'Sincronizando series',
          phase: total ? 'Sincronizando series… 0/' + total : 'Preparando catálogo…',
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
            setSyncMeta({ phase: 'Sincronizando series… ' + done + '/' + total, done, total, pct: computePct() });
          }
        });

        for (const k of Object.keys(next.series)) if (!next.series[k]) delete next.series[k];
        next.builtAt = Date.now();
        setSyncMeta({ phase: 'Guardando catálogo…', pct: 97 });
        state.catalog = next;
        await idbSet(CACHE_KEY, next);
        setSyncMeta({ phase: '¡Listo!', pct: 100 });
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

    // Progress from continue-watching
    state.progress = new Map();
    for (const e of (cat.user && cat.user.cw) || []) {
      if (e.type === 'episodes' && e.progress > 0) state.progress.set(e.id, e);
    }

    // Resolve continue watching entries
    state.cw = [];
    for (const e of (cat.user && cat.user.cw) || []) {
      if (e.type !== 'episodes' || !(e.progress > 0)) continue;
      const hit = state.epIndex.get(e.id);
      if (hit) {
        state.cw.push({ entry: e, series: hit.series, season: hit.season, ep: hit.ep, progress: clamp(e.progress, 0, 1) });
      } else {
        state.cw.push({ entry: e, series: null, season: null, ep: null, progress: clamp(e.progress, 0, 1) });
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
      '<button class="row-arrow left" type="button" data-scroll="-1" aria-label="Desplazar a la izquierda">' +
      ICONS.chevronLeft +
      '</button>' +
      '<div class="row-track">' +
      inner +
      '</div>' +
      '<button class="row-arrow right" type="button" data-scroll="1" aria-label="Desplazar a la derecha">' +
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
      (moreHref ? '<a class="row-more" href="' + moreHref + '">' + esc(moreLabel || 'Ver todo') + ' →</a>' : '') +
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
    if (s.seasonCount > 1) metaBits.push(s.seasonCount + ' temporadas');
    else if (s.episodeCount) metaBits.push(s.episodeCount + ' episodios');
    const plainMeta = metaBits.join(' · ');
    const metaHtml = resume
      ? '<div class="card-meta is-progress">En curso · ' + pctOf(resume.progress) + '%</div>'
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
      (opt.free ? '<span class="card-free">Gratis</span>' : '') +
      (cover ? '<a class="card-cover-link" href="' + esc(cover) + '" aria-label="' + esc(title) + '"></a>' : '') +
      (cw ? '<span class="cw-shade"></span><span class="cw-cta">' + ICONS.playSmall + '<span>Reanudar</span></span>' : '') +
      (progress > 0
        ? '<div class="' + (cw ? 'cw-bar' : 'card-progress') + '"><span style="width:' + pctOf(progress) + '%"></span></div>'
        : '') +
      (showPlayFab
        ? '<button class="play-fab" type="button" data-play="' +
          esc(play) +
          '" aria-label="Reproducir ' +
          esc(title) +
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
    const title = (ep && ep.title) || e.title || (s ? s.title : 'Continuar viendo');
    const meta = s
      ? [s.title, hit ? 'T' + hit.season.number + ' E' + ep._pos : ''].filter(Boolean).join(' · ')
      : e.type === 'episodes'
        ? 'Episodio'
        : '';
    const len = Number(e.length) || Number(ep && ep.length) || 0;
    const rem = len ? ' · quedan ~' + fmtMin(Math.max(1, Math.round(len * (1 - c.progress)))) : '';
    const sub = pctOf(c.progress) + '% visto' + rem;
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
    if (hit) subBits.push('T' + hit.season.number + ' E' + ep._pos);
    if (e.length) subBits.push(fmtMin(e.length));
    return cardWide({
      img: e.img || (ep && ep.img) || (series && series.imgs.backdrop) || '',
      title,
      meta: series ? series.title : e.type === 'movies' ? 'Especial' : '',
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
    if (o.showSeries && hitSeason) metaBits.push('T' + hitSeason.number + ' E' + ep._pos);
    if (ep.length) metaBits.push(fmtMin(ep.length));
    if (ep.age) metaBits.push(ep.age);
    if (validYear(ep.year)) metaBits.push(validYear(ep.year));
    if (ep.free) metaBits.push('Gratis');
    const metaHtml = metaBits.map((b) => (typeof b === 'string' ? '<span>' + esc(b) + '</span>' : b.html)).join('<span>·</span>');
    const badge = inProgress
      ? '<span class="ep-badge">En curso · ' + pctOf(pr.progress) + '%</span>'
      : isDone
        ? '<span class="ep-badge ep-badge--done">Visto</span>'
        : '';
    const cta = inProgress ? 'Reanudar' : 'Reproducir';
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
      '</div>' +
      '<span class="ep-cta">' +
      cta +
      ' ' +
      ICONS.playSmall +
      '</span>';
    if (!url) return '<div class="ep-row is-static ' + (o.compact ? 'ep-row--compact' : '') + '">' + inner + '</div>';
    return '<a class="ep-row ' + (o.compact ? 'ep-row--compact' : '') + '" href="' + esc(url) + '">' + inner + '</a>';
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
      const title = s ? s.title : entry.title || 'Continuar viendo';
      const pct = pctOf(cw.progress);
      const play = playUrl(entry.webLink || (ep && ep.webLink) || '');
      const hit = ep && s ? state.epIndex.get(ep.id) : null;
      const sub = (ep && ep.summary) || '';
      const len = Number(entry.length) || Number(ep && ep.length) || 0;
      const remain = len ? 'quedan ~' + fmtMin(Math.max(1, Math.round(len * (1 - cw.progress)))) : '';
      const chips = [];
      if (hit) chips.push('<span class="meta-chip">T' + hit.season.number + ' E' + ep._pos + '</span>');
      if (ep && ep.title) chips.push('<span class="meta-chip">' + esc(ep.title) + '</span>');
      if (len) chips.push('<span class="meta-chip">' + esc(fmtMin(len)) + '</span>');
      if (ep && ep.age) chips.push('<span class="meta-chip">' + esc(ep.age) + '</span>');
      const catLabel = s && CATEGORY_BY_ID[s.category] ? CATEGORY_BY_ID[s.category].label : '';
      return (
        '<section class="hero" style="' +
        (img ? "background-image:url('" + esc(img) + "')" : '') +
        '">' +
        '<div class="hero-content">' +
        '<div class="eyebrow">Continuar viendo' +
        (catLabel ? ' · ' + esc(catLabel) : '') +
        '</div>' +
        '<h1 class="hero-title">' +
        esc(title) +
        '</h1>' +
        (sub ? '<p class="hero-sub">' + esc(sub) + '</p>' : '') +
        (chips.length ? '<div class="hero-meta">' + chips.join('') + '</div>' : '') +
        '<div class="hero-actions">' +
        (play ? '<a class="btn btn-primary" href="' + esc(play) + '">' + ICONS.play + '<span>Reanudar · ' + pct + '%</span></a>' : '') +
        (s ? '<a class="btn btn-ghost" href="#/show/' + esc(s.id) + '">Ver serie</a>' : '') +
        '</div>' +
        '<div class="hero-progress"><div class="bar"><span style="width:' +
        pct +
        '%"></span></div><span class="txt">' +
        pct +
        '% visto' +
        (remain ? ' · ' + esc(remain) : '') +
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
      '<span class="meta-chip">' + (feat.seasonCount > 1 ? feat.seasonCount + ' temporadas' : feat.episodeCount + ' episodios') + '</span>',
    );
    if (feat.free) chips.push('<span class="meta-chip meta-chip--gold">Gratis</span>');
    return (
      '<section class="hero" style="' +
      (img ? "background-image:url('" + esc(img) + "')" : '') +
      '">' +
      '<div class="hero-content">' +
      '<div class="eyebrow">Destacado' +
      (cat ? ' · ' + esc(cat.label) : '') +
      '</div>' +
      '<h1 class="hero-title">' +
      esc(feat.title) +
      '</h1>' +
      (feat.summary ? '<p class="hero-sub">' + esc(feat.summary) + '</p>' : '') +
      '<div class="hero-meta">' +
      chips.join('') +
      '</div>' +
      '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="#/show/' +
      esc(feat.id) +
      '">' +
      ICONS.play +
      '<span>Ver serie</span></a>' +
      (play ? '<a class="btn btn-ghost" href="' + esc(play) + '">Reproducir E1</a>' : '') +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function viewHome() {
    const parts = [buildHero()];
    if (state.cw.length) {
      parts.push(rowSection('Continuar viendo', state.cw.map(cwCardHtml).join(''), '#/continue'));
    }
    if (state.fav.length) {
      parts.push(rowSection('Mi lista', state.fav.slice(0, 12).map(cardPoster).join(''), '#/list'));
    }
    for (const f of HOME_PLAYLISTS) {
      const pl = state.catalog.playlists && state.catalog.playlists[f.pid];
      if (!pl || !pl.entries || !pl.entries.length) continue;
      const row = rowFromPlaylist(f.title, pl.entries);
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
      '" href="#/shows">Todas <span class="n">' +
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
      ? '<span id="shows-count">' + list.length + ' series</span> · ' + esc(c.blurb)
      : '<span id="shows-count">' +
        list.length +
        ' series</span> · ' +
        esc(
          total +
            ' títulos organizados en ' +
            CATEGORIES.length +
            ' categorías: animaciones, pintura, batallas, lore, programas y bandas sonoras.',
        );
    return (
      '<div class="page-head">' +
      '<div class="page-head-main">' +
      '<div class="eyebrow">Catálogo</div>' +
      '<h1 class="page-title">' +
      (c ? esc(c.name) : 'Todas las series') +
      '</h1>' +
      '<p class="page-sub">' +
      sub +
      '</p>' +
      '</div>' +
      '<div class="page-tools">' +
      '<input class="tool-input" id="shows-q" type="search" placeholder="Filtrar por título…" autocomplete="off" aria-label="Filtrar series">' +
      '<select class="tool-select" id="shows-sort" aria-label="Ordenar series">' +
      '<option value="az">Orden A–Z</option>' +
      '<option value="year">Más recientes</option>' +
      '<option value="eps">Más episodios</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="chips">' +
      chips +
      '</div>' +
      '<div class="poster-grid" id="shows-grid">' +
      (list.length
        ? list.map(cardPoster).join('')
        : '<div class="grid-empty" style="grid-column:1/-1">No hay series que coincidan con el filtro.</div>') +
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
        '<h3>No encontramos esta serie</h3>' +
        '<p>Puede que ya no esté disponible en el catálogo de Warhammer TV.</p>' +
        '<a class="btn btn-primary btn-small" href="#/shows">Ver todas las series</a>' +
        '</div>'
      );
    }
    const seasons = s.seasons || [];
    const resume = state.seriesResume.get(id);
    let seasonIdx = parseInt(tparam, 10);
    if (!seasonIdx || seasonIdx < 1 || seasonIdx > seasons.length) {
      seasonIdx = resume && resume.season ? resume.season.index : 1;
    }
    const season = seasons[seasonIdx - 1] || { index: 1, number: 1, title: 'Episodios', episodes: [] };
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
          '<span>Reanudar T' +
          resume.season.number +
          ' E' +
          resume.ep._pos +
          ' · ' +
          pctOf(resume.progress) +
          '%</span></a>';
      }
      const fEp = (seasons[0] && seasons[0].episodes && seasons[0].episodes[0]) || null;
      if (fEp && fEp.webLink) {
        secondary =
          '<a class="btn btn-ghost" href="' +
          esc(playUrl(fEp.webLink)) +
          '">' +
          ICONS.playOutline +
          '<span>Empezar desde el principio</span></a>';
      }
    } else if (firstEp && firstEp.webLink) {
      primary =
        '<a class="btn btn-primary" href="' +
        esc(playUrl(firstEp.webLink)) +
        '">' +
        ICONS.play +
        '<span>Reproducir T' +
        (seasons[0] ? seasons[0].number : 1) +
        ' E' +
        firstEp._pos +
        '</span></a>';
    } else {
      primary = '<span class="btn btn-primary is-disabled">' + (allEps.length ? 'No disponible' : 'Sin episodios disponibles') + '</span>';
    }

    const chips = [];
    if (validYear(s.year)) chips.push('<span class="meta-chip">' + esc(validYear(s.year)) + '</span>');
    if (s.age) chips.push('<span class="meta-chip">' + esc(s.age) + '</span>');
    chips.push('<span class="meta-chip">' + (s.seasonCount === 1 ? '1 temporada' : s.seasonCount + ' temporadas') + '</span>');
    chips.push('<span class="meta-chip">' + (s.episodeCount === 1 ? '1 episodio' : s.episodeCount + ' episodios') + '</span>');
    if (s.free) chips.push('<span class="meta-chip meta-chip--gold">Gratis</span>');
    else chips.push('<span class="meta-chip meta-chip--gold">Incluido con Warhammer+</span>');

    const showTabs = seasons.length > 1 || (seasons.length === 1 && !isGenericSeasonTitle(seasons[0].title));
    const tabsHtml = showTabs
      ? '<div class="season-tabs" role="tablist" aria-label="Temporadas">' +
        seasons
          .map((sn) => {
            const custom = !isGenericSeasonTitle(sn.title);
            const label = custom
              ? '<span class="num">T' + esc(sn.number) + '</span><span>' + esc(sn.title) + '</span>'
              : '<span>Temporada ' + esc(sn.number) + '</span>';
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
    const epsCountText = eps.length === 1 ? '1 episodio' : eps.length + ' episodios';
    const epsHeading = !isGenericSeasonTitle(season.title) && !showTabs ? clean(season.title) : 'Episodios';
    const epHtml = !allEps.length
      ? '<div class="episode-empty">Esta serie todavía no tiene episodios disponibles en Warhammer TV.</div>'
      : eps.length
        ? eps.map((ep) => episodeRowHtml({ ep, series: s, season })).join('')
        : '<div class="episode-empty">No hay episodios disponibles en esta temporada.</div>';

    const others = state.seriesList
      .filter((x) => x.id !== s.id && x.category === s.category)
      .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0) || a.title.localeCompare(b.title, 'es'))
      .slice(0, 12);
    const moreHtml = others.length
      ? rowSection(
          'Más de ' + (cat ? cat.name : 'Warhammer TV'),
          others.map(cardPoster).join(''),
          '#/shows?cat=' + esc(s.category),
          'Ver categoría',
        )
      : '';

    return (
      '<section class="show-hero" style="' +
      (backdrop ? "background-image:url('" + esc(backdrop) + "')" : '') +
      '">' +
      '<div class="show-hero-inner">' +
      '<a class="back-link" href="#/shows">' +
      ICONS.arrowLeft +
      '<span>Series</span></a>' +
      '<div class="show-head">' +
      '<div class="show-poster">' +
      '<span class="card-fallback" aria-hidden="true">' +
      esc(initialOf(s.title)) +
      '</span>' +
      (poster ? '<img src="' + esc(poster) + '" alt="' + esc(s.title) + '">' : '') +
      '</div>' +
      '<div class="show-info">' +
      '<div class="eyebrow">' +
      esc(cat ? cat.name : 'Serie') +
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
      (showTabs ? 'T' + season.number + ' · ' : '') +
      epsCountText +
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
        '<div class="eyebrow">Búsqueda</div>' +
        '<h1 class="page-title">¿Qué te apetece ver?</h1>' +
        '<p class="page-sub">Busca por título, personaje, tema o categoría. Prueba con <em>astartes</em>, <em>pintura</em>, <em>battle report</em>, <em>lore</em> o <em>blacktalon</em>.</p>' +
        '<div class="suggest-grid">' +
        CATEGORIES.map(
          (c) =>
            '<a class="suggest-card" href="#/shows?cat=' +
            c.id +
            '"><span class="t">' +
            esc(c.name) +
            '</span><span class="d">' +
            esc((state.catCounts[c.id] || 0) + ' series · ' + c.blurb) +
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
        ? 'Resultados para “' +
          esc(query) +
          '”: <strong>' +
          res.totalSeries +
          '</strong> series y <strong>' +
          res.totalEpisodes +
          '</strong> episodios'
        : 'Sin resultados para “' + esc(query) + '”') +
      '</div>';
    if (!total) {
      return (
        html +
        '<div class="empty"><h3>Nada por aquí…</h3><p>Prueba con otro título, personaje o categoría. También puedes explorar todas las series del catálogo.</p><a class="btn btn-primary btn-small" href="#/shows">Explorar series</a></div>'
      );
    }
    if (res.series.length) {
      html +=
        '<section class="search-section"><h2 class="search-section-title">Series</h2><div class="poster-grid">' +
        res.series.map(cardPoster).join('') +
        '</div></section>';
    }
    if (res.episodes.length) {
      html +=
        '<section class="search-section"><h2 class="search-section-title">Episodios</h2><div class="episode-list">' +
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
      '<div class="eyebrow">Tu colección</div>' +
      '<h1 class="page-title">Mi lista</h1>' +
      '<p class="page-sub">' +
      (fav.length
        ? fav.length + (fav.length === 1 ? ' serie guardada' : ' series guardadas') + ' en Warhammer TV.'
        : 'Aquí aparecerán las series que marques como favoritas en Warhammer TV.') +
      '</p></div></div>';
    if (!fav.length) {
      return (
        head +
        '<div class="empty"><h3>Tu lista está vacía</h3><p>Marca series con el corazón en la web de Warhammer TV y aparecerán aquí automáticamente.</p><a class="btn btn-primary btn-small" href="#/shows">Explorar series</a></div>'
      );
    }
    return head + '<div class="poster-grid">' + fav.map(cardPoster).join('') + '</div>';
  }

  function viewContinue() {
    const cw = state.cw;
    const head =
      '<div class="page-head"><div class="page-head-main">' +
      '<div class="eyebrow">Tu progreso</div>' +
      '<h1 class="page-title">Continuar viendo</h1>' +
      '<p class="page-sub">' +
      (cw.length ? 'Retoma justo donde lo dejaste.' : 'Cuando empieces a ver algo, aparecerá aquí para retomarlo fácilmente.') +
      '</p></div></div>';
    if (!cw.length) {
      return (
        head +
        '<div class="empty"><h3>No tienes nada a medias</h3><p>Explora el catálogo y empieza por cualquier serie o episodio.</p><a class="btn btn-primary btn-small" href="#/shows">Explorar series</a></div>'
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
        : '<div class="grid-empty" style="grid-column:1/-1">No hay series que coincidan con el filtro.</div>';
    }
    if (countEl) countEl.textContent = list.length === 1 ? '1 serie' : list.length + ' series';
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
        const txt = m.total ? (m.label || 'Actualizando') + ' ' + m.done + '/' + m.total : m.phase || 'Actualizando…';
        el.innerHTML = '<span class="spinner"></span><span>' + esc(txt) + '</span>';
      } else {
        el.textContent = state.catalog ? 'Catálogo actualizado ' + timeAgo(state.catalog.builtAt) : '';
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

  /* ---------------------------------------------------------------- */
  /* Event handlers                                                    */
  /* ---------------------------------------------------------------- */

  function onClick(e) {
    const t = e.target;
    if (!t || !t.closest) return;

    const actionEl = t.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-action');
      if (action === 'menu') {
        e.preventDefault();
        if (state.navOpen) closeNav();
        else openNav();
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

    const link = t.closest('a[href^="#/"]');
    if (link) closeNav();
  }

  function onHashChange() {
    if (state.dead || !state.ready) return;
    if (location.hash === state.lastHash) return;
    renderRoute();
  }

  function onKeyDown(e) {
    if (state.dead || !state.ready) return;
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
      if (state.navOpen) closeNav();
    }
  }

  function onSearchInput() {
    if (state.dead || !state.ready) return;
    const si = $id('search-input');
    if (!si) return;
    const q = si.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      if (state.dead || !state.ready) return;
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
    if (state.dead || !state.ready) return;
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

  function bindEvents() {
    const onErr = (e) => {
      const t = e.target;
      if (t && t.tagName === 'IMG') t.classList.add('is-broken');
    };
    sh.addEventListener('click', onClick);
    sh.addEventListener('error', onErr, true);
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown, true);
    const si = $id('search-input');
    if (si) {
      si.addEventListener('input', onSearchInput);
      si.addEventListener('keydown', onSearchKey);
    }
    cleanups.push(() => {
      sh.removeEventListener('click', onClick);
      sh.removeEventListener('error', onErr, true);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown, true);
      if (si) {
        si.removeEventListener('input', onSearchInput);
        si.removeEventListener('keydown', onSearchKey);
      }
      clearTimeout(searchTimer);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Boot screen                                                       */
  /* ---------------------------------------------------------------- */

  function setBootProgress(text, pct) {
    const st = $id('boot-status');
    const bar = $id('boot-bar-fill');
    if (st) st.textContent = text || 'Preparando tu biblioteca…';
    if (bar) bar.style.width = clamp(pct || 0, 0, 100) + '%';
  }

  function showBootError() {
    state.bootActive = true;
    const boot = $id('boot');
    if (boot) boot.classList.remove('is-done');
    const st = $id('boot-status');
    if (st) st.textContent = 'No se pudo cargar el catálogo. Comprueba tu conexión e inténtalo de nuevo.';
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
    if (st) st.textContent = 'Reintentando…';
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

  function shellHTML() {
    return (
      '<div class="whtvfx-root">' +
      '<div class="shell" id="shell">' +
      '<aside class="sidebar" aria-label="Navegación">' +
      '<a class="brand" href="#/home" aria-label="Warhammer TV Facelift, inicio">' +
      '<span class="brand-mark" aria-hidden="true">W</span>' +
      '<span class="brand-text"><span class="brand-kicker">WARHAMMER</span><span class="brand-name">TV <em>Facelift</em></span></span>' +
      '</a>' +
      '<nav class="nav">' +
      '<div class="nav-section"><div class="nav-label">Explorar</div>' +
      navItem('home', '#/home', ICONS.home, 'Inicio') +
      navItem('shows', '#/shows', ICONS.shows, 'Series', '<span class="nav-count" data-count="shows">–</span>') +
      navItem('continue', '#/continue', ICONS.playCircle, 'Continuar viendo', '<span class="nav-count" data-count="cw">–</span>') +
      navItem('list', '#/list', ICONS.bookmark, 'Mi lista', '<span class="nav-count" data-count="fav">–</span>') +
      '</div>' +
      '<div class="nav-section"><div class="nav-label">Categorías</div>' +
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
      '<button class="sync-btn" id="sync-btn" type="button" data-action="sync">' +
      ICONS.refresh +
      '<span>Actualizar catálogo</span></button>' +
      '<div class="sync-meta" id="sync-meta"></div>' +
      '<a class="native-link" href="#" data-action="native">Ver la web original</a>' +
      '</div>' +
      '</aside>' +
      '<div class="nav-scrim" data-action="close-nav"></div>' +
      '<div class="main">' +
      '<header class="topbar">' +
      '<button class="menu-btn" type="button" data-action="menu" aria-label="Abrir menú">' +
      ICONS.menu +
      '</button>' +
      '<a class="mobile-brand" href="#/home"><span class="brand-mark" aria-hidden="true">W</span><span>TV Facelift</span></a>' +
      '<div class="search-wrap">' +
      '<span class="search-icon">' +
      ICONS.search +
      '</span>' +
      '<input class="search-input" id="search-input" type="search" placeholder="Buscar series, episodios, temas…" autocomplete="off" spellcheck="false" aria-label="Buscar en el catálogo">' +
      '<kbd class="search-kbd">/</kbd>' +
      '</div>' +
      '<div class="topbar-right"><span class="session-pill" title="Se usa tu sesión iniciada de Warhammer TV"><span class="dot"></span> Sesión activa</span></div>' +
      '</header>' +
      '<div class="content" id="content" tabindex="-1"><div class="view" id="view"></div></div>' +
      '</div>' +
      '<div class="boot" id="boot">' +
      '<div class="boot-mark" aria-hidden="true">W</div>' +
      '<div class="boot-title">Warhammer TV <em>Facelift</em></div>' +
      '<div class="boot-status" id="boot-status">Cargando tu biblioteca…</div>' +
      '<div class="boot-bar"><span id="boot-bar-fill"></span></div>' +
      '<div class="boot-actions" id="boot-actions" hidden><button class="btn btn-primary btn-small" type="button" data-action="retry">Reintentar</button></div>' +
      '<p class="boot-note">Se usa tu sesión de Warhammer TV y el reproductor oficial. La primera vez se descarga el catálogo de series (unos segundos); después queda en caché local.</p>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  async function initApp() {
    // Early styles & host
    const earlyStyle = document.createElement('style');
    earlyStyle.id = 'whtvfx-early-style';
    earlyStyle.textContent =
      'html.whtvfx-boot { background: #08090b !important; }' +
      'html.whtvfx-boot body > * { visibility: hidden !important; }' +
      'html.whtvfx-active, html.whtvfx-active body { overflow: hidden !important; height: 100% !important; }' +
      'html.whtvfx-active body > *:not(#whtvfx-host) { display: none !important; }';
    (document.head || document.documentElement).appendChild(earlyStyle);
    cleanups.push(() => earlyStyle.remove());

    mapInitialUrl();

    const host = document.createElement('div');
    host.id = 'whtvfx-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;width:100%;height:100%;';
    document.body.appendChild(host);
    cleanups.push(() => host.remove());

    sh = host.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = STYLES;
    sh.appendChild(styleEl);
    const wrap = document.createElement('div');
    wrap.innerHTML = shellHTML();
    sh.appendChild(wrap.firstElementChild);

    // reveal our app; hide native
    document.documentElement.classList.remove('whtvfx-boot');
    document.documentElement.classList.add('whtvfx-active');

    state.route = parseHash();
    state.lastHash = location.hash;
    bindEvents();
    updateSyncMeta();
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
      '<span>Biblioteca</span></button>' +
      '<a class="whtvfx-pbtn" id="whtvfx-p-episodes" hidden href="#">Episodios</a>';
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
  /* Entry point                                                       */
  /* ---------------------------------------------------------------- */

  function boot() {
    const p = location.pathname;
    const hijack = isHijackPath(p);
    if (!hijack) return;

    let nativeMode = false;
    try {
      nativeMode = sessionStorage.getItem('whtvfx:native') === '1';
    } catch (e) {}

    if (nativeMode) {
      // Leave the original site; offer a small way back.
      try {
        document.documentElement.classList.remove('whtvfx-boot');
      } catch (e) {}
      const btn = document.createElement('button');
      btn.id = 'whtvfx-reactivate';
      btn.type = 'button';
      btn.textContent = 'Activar Facelift';
      btn.style.cssText =
        'position:fixed;right:16px;bottom:16px;z-index:2147483600;padding:9px 14px;border-radius:999px;border:1px solid rgba(210,169,79,.55);background:rgba(9,10,12,.86);color:#f0d58a;font:600 12.5px "Avenir Next","Segoe UI",sans-serif;cursor:pointer;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,.4)';
      btn.addEventListener('click', () => {
        try {
          sessionStorage.removeItem('whtvfx:native');
        } catch (e) {}
        location.reload();
      });
      document.body.appendChild(btn);
      cleanups.push(() => btn.remove());
      return;
    }

    // Another instance (e.g. extension + userscript both installed) is already active.
    if (document.getElementById('whtvfx-host')) return;

    // Hide native UI from the very first paint on hijacked pages (style is set in earlyHide()).
    initApp();
  }

  // Keep the global teardown fresh for every injection
  window.__whtvfxTeardown = () => {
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
    document.documentElement.classList.remove('whtvfx-boot', 'whtvfx-active');
    sh = null;
    state.ready = false;
  };

  // Hide the native UI from the very first paint on hijacked routes (runs at document-start).
  (function earlyHide() {
    try {
      if (!isHijackPath(location.pathname)) return;
      if (sessionStorage.getItem('whtvfx:native') === '1') return;
      document.documentElement.classList.add('whtvfx-boot');
      const st = document.createElement('style');
      st.id = 'whtvfx-boot-style';
      st.textContent = 'html.whtvfx-boot { background: #08090b !important; } html.whtvfx-boot body > * { visibility: hidden !important; }';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  })();

  // Player helper path (official player untouched)
  if (/^\/player\/?$/.test(location.pathname)) {
    const runPlayer = () => {
      let nativeMode = false;
      try {
        nativeMode = sessionStorage.getItem('whtvfx:native') === '1';
      } catch (e) {}
      if (nativeMode) return; // user chose the original site in this tab
      initPlayerHelper();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', runPlayer, { once: true });
    else runPlayer();
    return;
  }

  if (isHijackPath(location.pathname)) {
    const run = () => boot();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
    else run();
  }
})();
