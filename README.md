# WHTV Facelift

**WHTV Facelift** is an alternative, clean and tidy interface for **Warhammer TV**
(`warhammertv.com`), aimed at subscribers to the service. It is available as a browser extension
for Microsoft Edge and Chrome, and as a userscript in Tampermonkey. It replaces the original UI
with a modern streaming-style library: full catalog, search, categories, series pages, seasons,
episodes, progress and "Continue watching".

- **Stores**: <!-- store-status:stores:start -->[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp) (available, v1.2.0) · [Chrome Web Store](https://chromewebstore.google.com/detail/ilgbphnfmbodndekpkpcbnbcelkmnnhg) (available, v1.2.0) · Firefox Add-ons (planned)<!-- store-status:stores:end -->
- **Direct download**: [GitHub Releases](https://github.com/Rassell/whtv-facelift/releases/latest) (extension zip + userscript)
- **Project website**: https://rassell.github.io/whtv-facelift/ (available in Spanish and English, following your browser language)
- **Privacy policy**: https://rassell.github.io/whtv-facelift/privacy.html

> **Legal notice**: WHTV Facelift is a personal, **unofficial** project and is not affiliated
> with, sponsored by, endorsed by or associated with Games Workshop Ltd. or Warhammer TV.
> "Warhammer", "Warhammer TV", "Warhammer+" and their logos are trademarks of Games Workshop
> Ltd. This project does not download content or bypass the subscription, DRM or the official
> player.

**It does not download videos or touch the official player**: it uses your already signed-in
Warhammer TV session and opens the website's original player for playback. Data is read from the
site's own internal API and cached in your browser (IndexedDB).

## Where to get it

<!-- store-status:table:start -->

| Store / channel                                                                                              | Browsers                                       | Status                                                                                         |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp) | Microsoft Edge                                 | **Available** — version `1.2.0` live on the store                                              |
| [Chrome Web Store](https://chromewebstore.google.com/detail/ilgbphnfmbodndekpkpcbnbcelkmnnhg)                | Chrome, Brave, Vivaldi, Arc and other Chromium | **Available** — version `1.2.0` live on the store                                              |
| Firefox Add-ons (AMO)                                                                                        | Firefox desktop and Android                    | **Planned** — research done, see [`store/browsers.md`](store/browsers.md)                      |
| [GitHub Releases](https://github.com/Rassell/whtv-facelift/releases/latest)                                  | Manual install (extension zip / userscript)    | **Available now** — latest `whtv-facelift-extension-<version>.zip` and `whtv-facelift.user.js` |

<!-- store-status:table:end -->

Opera Add-ons and Safari are not published for now; see [`store/browsers.md`](store/browsers.md) for the research and feasibility notes.

![Home](preview/home.jpg)

| Series                       | Series page                      |
| ---------------------------- | -------------------------------- |
| ![Series](preview/shows.jpg) | ![Series page](preview/show.jpg) |

![Search](preview/search.jpg)

## What it does

- **Home**: hero with "Continue watching" (progress and exact episode), rows for Continue
  watching, My list, New releases, Top 10 this week, Warhammer+ exclusives, Original animations,
  Animated episodes, Talks and shows, Free for everyone and Cinematic trailers.
- **Full indexed catalog**: 46 series with episodes and 869 episodes (72 seasons with content).
  The 2 series pages on the website that currently have no episodes in the API are hidden
  automatically.
- **Series**: filter by category (Animation, Painting & hobby, Battles & tabletop, Lore & books,
  Talks and shows, Soundtracks), sort A–Z / newest / most episodes and filter by title.
- **Instant local search** for series and episodes (`/` shortcut to focus; `Enter` opens the
  first series; `Esc` clears).
- **Series page**: synopsis, year, age rating, number of seasons/episodes, poster, backdrop,
  "Resume S·E" or "Play" button, season tabs, episode list with thumbnail, duration, age rating,
  description, progress ("In progress · 84%", "Watched"), a "Mark watched" toggle per episode and
  a "More from <category>" row. Watched status is remembered locally so it stays even after an
  episode leaves the Continue watching feed.
- **Continue watching / My list**: reads your real Warhammer TV bookmarks and favorites.
  "Resume" opens the official player at the saved point.
- **Player**: the original player is kept; only two discreet floating buttons are added,
  "Library" and "Episodes" (the latter if the episode is in the cached catalog).
- **Language and theme (Settings ⚙)**: interface available in **Español** and **English**. On
  open it detects the browser language (`navigator.languages`); you can switch on the fly from
  the settings menu in the top bar and the choice is saved in `localStorage` (the player helper
  uses the saved language). The theme can be set to **System / Dark / Light**, also persisted: in
  System mode it follows `prefers-color-scheme` live.
- **Local cache**: the catalog (~1.5 MB) is stored in IndexedDB. First sync ≈ 6 s (a loading
  screen with progress is shown); after that the app opens instantly and refreshes itself in the
  background. "Refresh catalog" button to force a full reload.
- **Back to the original website**: "View original site" link in the sidebar. On the native
  website a floating "Enable Facelift" button appears to switch back.

## What it does NOT do

- It does not download videos or bypass DRM, paywall or subscription limits. Playback always goes
  through the official Warhammer TV player with your session.
- It does not send data to its own servers: everything runs in your browser and requests go to
  `warhammertv.com` (internal `/api/client-feed` proxy).
- It does not touch account settings, subscription, favorites or progress except for what the
  official player itself does when you watch an episode. Manual "Mark watched" / "Mark unwatched"
  toggles are stored locally in your browser and are not sent to Warhammer TV.

## Installation

### Option A (recommended): Microsoft Edge Add-ons

1. Open the Microsoft Edge Add-ons listing:
   https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp
2. Click **Get** and confirm the installation in Microsoft Edge.
3. Reload `https://warhammertv.com/` (or open a new tab).

<!-- store-status:install-note:start -->

> Microsoft Edge Add-ons currently serves version `1.2.0`. Chrome Web Store serves version
> `1.2.0`. Firefox Add-ons is planned.

<!-- store-status:install-note:end -->

You will see the new interface. If you want to disable it, turn off the extension in
`edge://extensions` or click "View original site" inside the app.

### Option B: Local extension (Edge, Chrome or other Chromium)

**From a GitHub release (latest version):**

1. Download `whtv-facelift-extension-<version>.zip` from the
   [latest release](https://github.com/Rassell/whtv-facelift/releases/latest) and unzip it.
2. Open `edge://extensions` (or `chrome://extensions`) and enable **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.
4. Reload `https://warhammertv.com/` (or open a new tab).

**From source:** generate the extension bundle and load the `extension` folder unpacked:

```bash
cd ~/Documents/programacion/GitHub/whtv-facelift
npm ci
npm run build        # generates extension/content.js (git-ignored)
```

Then click **Load unpacked** and choose the `extension` folder. If you want to disable it, turn
off the extension in `edge://extensions` or click "View original site" inside the app.

> It is an unpacked extension: Edge/Chrome may show the usual "developer mode extensions" warning
> on startup. This is normal and does not affect how it works. The extension does not request
> extra permissions: it only runs on `warhammertv.com`.

### Option C: Tampermonkey / Violentmonkey

1. Install **Tampermonkey** (or Violentmonkey) from your browser's extension store. If the browser
   shows a warning, enable "Allow user scripts" in the extension details.
2. Install the userscript:
   - **From GitHub Releases:** open the
     [latest release](https://github.com/Rassell/whtv-facelift/releases/latest) and open/install
     `whtv-facelift.user.js` (Tampermonkey shows the installation screen).
   - **From source:** run `npm ci && npm run build`, then serve it locally and open it in Edge or
     Chrome:
     ```bash
     cd ~/Documents/programacion/GitHub/whtv-facelift
     node tools/dev-server.mjs 8787
     ```
     Open `http://127.0.0.1:8787/dist/whtv-facelift.user.js` → **Install**.
     (Alternative: create a new script in Tampermonkey's panel and paste the contents of the
     generated `dist/whtv-facelift.user.js`.)
3. Reload `https://warhammertv.com/`.

The extension and the userscript do exactly the same thing; install only one of the two (the
code detects if another instance is already active).

## Usage

- **Navigation**: collapsible sidebar (Home, Series, Continue watching, My list and the 6
  categories); the collapsed state is saved in `localStorage`. On narrow screens it becomes a
  slide-out side menu.
- **Search**: type in the top bar (or press `/`). Results are split into Series and Episodes;
  `Enter` opens the first series; `Esc` leaves the search.
- **Watch something**: click a series to open its page; the gold button plays or resumes. Inside
  the series page, season tabs switch without losing scroll.
- **Resume**: on Home, the "Continue watching" cards and the hero button open the episode in the
  official player at the saved minute.
- **Refresh catalog**: sidebar button; re-reads playlists, progress, favorites and all
  series/episodes (~6–8 s with live progress).
- **Back to the original website**: bottom link in the sidebar. On the native website an "Enable
  Facelift" button appears at the bottom right to return.
- **Settings**: gear button (⚙) in the top bar to change the interface language (Español /
  English) and theme (System / Dark / Light).

## Project structure

```text
whtv-facelift/
├── .github/workflows/         # CI, Pages deploy, release-please and store publish workflows
├── release-please-config.json # release-please manifest config (version + changelog rules)
├── .release-please-manifest.json  # Last released version tracked by release-please
├── .husky/                    # Git hooks (pre-commit and commit-msg)
├── .editorconfig              # Shared editing style (UTF-8, LF, 2 spaces)
├── .nvmrc / .node-version     # Pinned Node (22.19.0)
├── .npmrc                     # engine-strict, save-exact, fund=false
├── .prettierrc.json           # Code formatting (Prettier)
├── .prettierignore
├── .stylelintrc.json          # CSS rules (Stylelint)
├── .stylelintignore
├── .commitlintrc.json         # Conventional Commits (Commitlint)
├── .lintstagedrc.json         # Checks for staged files
├── .gitmessage                # Commit message template
├── .gitattributes
├── eslint.config.js           # ESLint flat config
├── package.json / package-lock.json
├── CONTRIBUTING.md            # Environment, style, commits and changelog guide
├── CHANGELOG.md               # Keep a Changelog + SemVer
├── extension/                 # Edge extension source (run "npm run build" before loading unpacked)
│   ├── manifest.json          # MV3, document_start content script (world: MAIN)
│   ├── content.js             # Generated by build.mjs (git-ignored)
│   └── icons/                 # icon16/48/128.png
├── dist/                      # Generated by build/package (git-ignored)
│   ├── whtv-facelift.user.js  # Self-contained userscript (Tampermonkey/Violentmonkey)
│   └── whtv-facelift-extension-<version>.zip  # Store package (manifest at root)
├── src/
│   ├── meta.txt               # ==UserScript== header
│   ├── styles.css             # Design (injected into an isolated Shadow DOM)
│   └── app.js                 # Logic: sync, catalog, hash router, views, player helper
├── tools/
│   ├── dev-server.mjs         # Local static server with CORS (port 8787)
│   ├── make_icon.py           # Generates PNG icons and 300×300 store icon
│   ├── package-extension.sh   # Rebuilds and packages the store zip
│   ├── check-version.mjs      # Checks package/lock/manifest/tag version consistency
│   ├── release-notes.mjs      # Extracts the CHANGELOG section for release notes
│   ├── publish-edge.mjs       # Uploads and submits a package via Edge Publish API
│   ├── publish-chrome.mjs     # Uploads and publishes via Chrome Web Store API v2 (service account)
│   └── store-status.mjs       # Syncs published store versions into README and the website
├── store/
│   ├── status.json            # Last synchronized store versions (Edge live / Chrome published + pending)
│   ├── partner-center.md      # Copy-ready texts and answers for Partner Center
│   ├── chrome-web-store.md    # Chrome Web Store setup checklist, listing copy and pending steps
│   ├── screenshots/           # 1280×800 screenshots for the listing
│   └── assets/                # 300×300 logo and 440×280 Chrome promo tile
├── docs/                      # Public website (GitHub Pages): ES/EN index.html, privacy.html, sitemap.xml, robots.txt, 404 and assets
├── preview/                   # Interface screenshots (internal use)
├── PRIVACY.md                 # Source of the privacy policy (published at docs/privacy.html)
├── LICENSE                    # MIT License (© 2026 Rassell)
├── build.mjs                  # Generates dist/whtv-facelift.user.js and extension/content.js
└── README.md
```

## Store publishing (Microsoft Edge Add-ons)

<!-- store-status:edge-status:start -->

**Status:** version `1.2.0` is **live** on Microsoft Edge Add-ons:
https://microsoftedge.microsoft.com/addons/detail/hfkmihajkdkoeopmojidehciihpdbnpp (Store ID
`0RDCKCM94TFQ`, CRX ID `hfkmihajkdkoeopmojidehciihpdbnpp`, Product ID
`d0acee2e-d66b-4536-8e8d-3556abb5af4b`, publisher `RassellDev`).

The latest GitHub release is
[`v1.2.0`](https://github.com/Rassell/whtv-facelift/releases/tag/v1.2.0) (attached:
`whtv-facelift-extension-1.2.0.zip` and `whtv-facelift.user.js`).
<!-- store-status:edge-status:end -->

Updates are fully automated with GitHub Actions (release-please + Microsoft Edge Add-ons
Publish API):

- Every push to `main` runs **release-please**, which opens or updates a **Release PR**
  (`chore(main): release x.y.z`) that bumps `package.json`, `package-lock.json`,
  `extension/manifest.json` and updates `CHANGELOG.md` from Conventional Commits.
- The same workflow automatically merges that Release PR (squash, deleting the branch) and
  dispatches `Release` again on `main`; no manual merge is needed. The follow-up run creates the
  `vX.Y.Z` tag and GitHub release, builds the zip and userscript, attaches them to the release,
  and uploads + submits the package to Edge Add-ons and Chrome Web Store for certification.
- The **Publish Edge Add-on** workflow can also be run manually (`workflow_dispatch`) with a tag
  to resubmit an existing release.
- Required repository secrets (generated in Partner Center → Microsoft Edge → Publish API):
  `EDGE_CLIENT_ID`, `EDGE_API_KEY`, `EDGE_PRODUCT_ID`.

Release flow:

1. Merge work using Conventional Commits: `feat:` bumps minor, `fix:` bumps patch, a breaking
   change (`feat!:`, `fix!:`, or a `BREAKING CHANGE:` footer) bumps major. Types such as `docs`,
   `ci`, `chore`, `refactor`, `test`, `build` and `style` are hidden from the changelog and do not
   trigger a version bump.
2. The `Release` workflow reviews nothing manually: release-please opens/updates the Release PR
   (version bump, changelog and `.release-please-manifest.json`) and the same workflow auto-merges
   it, then dispatches `Release` again to publish.
3. The follow-up run creates the GitHub release and assets and submits to Edge Add-ons and
   Chrome Web Store automatically (Edge accepts an update while an earlier version is in review;
   for Chrome the script withdraws an in-review submission first). To force a specific version,
   add a `Release-As: x.y.z` footer to an empty commit on `main`.

Details and copy-paste texts for the store listing: [`store/partner-center.md`](store/partner-center.md).

Manual initial setup (already done for the 1.0.0 listing):

1. **Developer account**: sign in to
   [Partner Center](https://partner.microsoft.com/dashboard/microsoftedge/public/login) with a
   Microsoft (or GitHub) account and register for the Microsoft Edge program. It is free.
2. **Package**: `npm run package` (or `bash tools/package-extension.sh`) generates
   `dist/whtv-facelift-extension-<version>.zip` with `manifest.json` at the root. The manifest
   description is limited to 132 characters so it passes the store validation.
3. **Privacy policy**: published at https://rassell.github.io/whtv-facelift/privacy.html
   (source: `PRIVACY.md`); paste it into Partner Center.
4. **Store listing** in Partner Center: Availability (`Hidden` recommended), Properties, Privacy
   (single purpose, content script justification, "no remote code", data usage) and Store listing
   (description ≥250 characters, 300×300 logo, 1280×800 screenshots, up to 7 search terms).
   Certification notes are included in `store/partner-center.md` and are sent automatically with
   API updates.

> Notice: "Warhammer TV" and the catalog artwork are trademarks/content of Games Workshop.
> Edge Add-ons policy 2.2 requires own or licensed content; check the recommendations in
> `store/partner-center.md` (neutral name, `Hidden` visibility, non-affiliation disclaimer)
> before publishing publicly.

## Chrome Web Store

<!-- store-status:chrome-status:start -->

- **Status:** **Available** — version `1.2.0` is live on the Chrome Web Store (public, free, all
  regions).
- **Extension ID:** `ilgbphnfmbodndekpkpcbnbcelkmnnhg` —
  https://chromewebstore.google.com/detail/ilgbphnfmbodndekpkpcbnbcelkmnnhg (public listing).

<!-- store-status:chrome-status:end -->

- **Publisher ID:** `f6e5e409-64b0-4766-a9af-2bae7e8406e6`.
- **GCP project:** `whtv-facelift-cws` with the Chrome Web Store API enabled and service account
  `whtv-publisher@whtv-facelift-cws.iam.gserviceaccount.com`, added under the store's service
  account settings.
- **GitHub secrets configured:** `CHROME_SERVICE_ACCOUNT_JSON`, `CHROME_PUBLISHER_ID` and
  `CHROME_EXTENSION_ID`.
- Every release is uploaded and submitted automatically by `.github/workflows/publish-chrome.yml`
  through `tools/publish-chrome.mjs` (API v2, service account JWT auth, upload polling and
  `DEFAULT_PUBLISH`/`STAGED_PUBLISH`). If the item is still in review from a previous release,
  the script cancels that active submission (`cancelSubmission`) and uploads the new package.

Full checklist, copy-paste listing text and required assets:
[`store/chrome-web-store.md`](store/chrome-web-store.md). Research on other browsers (Firefox AMO,
Opera, Safari, Chromium-based browsers): [`store/browsers.md`](store/browsers.md).

## Automation (GitHub Actions)

- **CI** (`.github/workflows/ci.yml`): runs on pushes to `main`, pull requests and manual
  dispatch. Installs Node from `.nvmrc`, runs `npm run check`, builds the userscript/bundle and
  packages the extension zip.
- **Deploy website** (`.github/workflows/pages.yml`): deploys `docs/` to GitHub Pages with the
  official Pages actions on `docs/**` changes or manual dispatch.
- **Release** (`.github/workflows/release.yml`): runs on pushes to `main` and manual dispatch.
  release-please opens/updates the Release PR and the workflow auto-merges it (squash), then
  dispatches `Release` again; the follow-up run creates the release, checks out the tag, runs
  `npm run check`, builds the package, formats the release notes from `CHANGELOG.md`, attaches
  `whtv-facelift-extension-<version>.zip` and `whtv-facelift.user.js` to the release and calls the
  Edge and Chrome publishing workflows.
- **Publish Edge Add-on** (`.github/workflows/publish-edge.yml`): reusable and manually
  dispatchable workflow that checks out the tag, rebuilds the package and submits it to Microsoft
  Edge Add-ons via `tools/publish-edge.mjs`, polling the upload and publish operations until they
  finish.
- **Publish to Chrome Web Store** (`.github/workflows/publish-chrome.yml`): reusable and manually
  dispatchable workflow that checks out the tag, rebuilds the package and submits it through the
  Chrome Web Store API v2 via `tools/publish-chrome.mjs` using the three `CHROME_*` secrets. If
  the item is in review, the script calls `cancelSubmission`, re-uploads and submits the release.
- **Store status** (`.github/workflows/store-status.yml`): runs on a schedule (every 6 hours) and
  manually (`workflow_dispatch`, with an optional `dry_run` input). `tools/store-status.mjs` reads
  the live Edge Add-ons version from the public store details endpoint and the Chrome Web Store
  published/pending versions from API v2 `:fetchStatus`, saves `store/status.json` and regenerates
  the version/status blocks in `README.md`, `docs/index.html` and `docs/assets/site-i18n.js`
  (bumping the script cache-buster when translations change). If anything changed, the workflow
  runs `npm run check`, commits `docs(stores): sync published versions from store status check`
  and pushes to `main`, then dispatches CI and the website deploy workflow (pushes made with the
  workflow token do not trigger other workflows by themselves).

## Security

- **Publishing credentials are never stored in the repository, website, release assets or logs.**
  `EDGE_CLIENT_ID`, `EDGE_API_KEY`, `EDGE_PRODUCT_ID`, `CHROME_SERVICE_ACCOUNT_JSON`,
  `CHROME_PUBLISHER_ID` and `CHROME_EXTENSION_ID` live only in encrypted GitHub Actions secrets
  (or the corresponding store dashboards).
- The publish and status scripts read credentials from environment variables and never print them;
  token exchange and error messages only report HTTP status/body without echoing secrets.
- Workflows use least-privilege `permissions`, pass untrusted dispatch inputs through environment
  variables instead of shell interpolation, disable checkout credential persistence
  (`persist-credentials: false`), and pin third-party/GitHub Actions to full commit SHAs.
- Repo secret scanning and push protection are enabled; `.gitignore` blocks `.env*`, private keys,
  service-account JSON and credential files. The GCP service account has no IAM roles attached:
  access is granted only through the Chrome Web Store dashboard.
- If a credential is ever exposed, rotate it in the store dashboard / Google Cloud and update the
  corresponding GitHub secret (for the Edge API key: Partner Center → Publish API; for Chrome:
  create a new service-account key and replace `CHROME_SERVICE_ACCOUNT_JSON`).

## How it works under the hood

- **Routes**: the app intercepts `/`, `/series/<id>`, `/search` and "My Selection" (`/player` is
  left untouched). Its own routes use hashes (`/#/home`, `/#/shows`, `/#/show/<id>?t=<season>`,
  `/#/search?q=...`, `/#/list`, `/#/continue`) to avoid reloading or clashing with the website's
  React router.
- **React hydration & SPA lifecycle**: `warhammertv.com` is a Remix/React app that hydrates the
  whole document and navigates client-side (for example `/oauth` → `/#/home` after login). The
  content script waits until React has committed its tree before touching the DOM (mounting
  earlier makes React discard the mismatched tree and wipe the UI), then follows
  `pushState`/`replaceState`/`popstate`/`hashchange`: it steps aside on `/oauth`, re-attaches on
  hijacked routes, resumes the app after login and re-adds the host/classes if the site removes
  them.
- **API used** (always through the same-origin proxy the website already uses):
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/assets/<id>?overrideType=video`
    → series metadata and season list.
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/series/<id>/episodes?seasonNum=<n>&layout_id=363&loadPlaylist=true&include_total=true&limit=100`
    → episodes for each season (title, synopsis, duration, age rating, thumbnail, `_webLink` to
    the player).
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/filtered-playlists/<id>/assets?...`
    → featured rows (4, 51, 6, 34, 43, 13, 19, 20).
  - `GET /api/client-feed?feed-url=https://zapp-gw.web.app/beacon/user-data/bookmarks?...` and
    `.../user-data/favorites?...` → Continue watching and My list.
- **Sync**: 48 seed series (discovered browsing the catalog) + whatever appears in playlists,
  favorites and bookmarks. Downloaded in parallel (6 workers) and stored in IndexedDB
  (`whtvfx-db` → `kv/catalog`). The catalog refreshes in the background if older than 3 min
  (playlists/user) or if any series is older than 24 h; "Refresh catalog" forces everything.
- **Progress**: mapped by episode `id` with the account's bookmarks; that is why episodes show a
  percentage even when the bookmark only carries the episode id.
- **Isolation**: the UI lives in a Shadow DOM (`#whtvfx-host`) with its own CSS; native content is
  hidden with CSS and body scroll is blocked. The original website keeps loading behind (invisible)
  so cookies/session are not broken.
- **Player**: `_webLink` links are exactly the ones used by the native website
  (`/player?self-link=...video-preload...&screen-id=...`). The `/player` helper only adds fixed
  buttons that auto-hide.

## Development

Requirements: **Node 22.19.0** and **npm 10.9.3** (pinned in `.nvmrc`, `.node-version`,
`package.json` and `.npmrc`). The full guide to environment, style, commits and changelog is in
[`CONTRIBUTING.md`](CONTRIBUTING.md).

```bash
cd ~/Documents/programacion/GitHub/whtv-facelift
nvm use                        # Node 22.19.0
npm ci                         # installs devDependencies and enables Husky hooks
npm run dev                    # local server (http://127.0.0.1:8787)
npm run build                  # rebuilds dist/ and extension/content.js
npm run package                # build + store zip
npm run check                  # ESLint + Stylelint + Prettier + version + syntax
npm run check:version          # package/lock/manifest versions must match
npm run publish:edge           # submit dist zip via Edge Publish API (needs EDGE_* env)
npm run publish:chrome         # submit dist zip via Chrome Web Store API v2 (needs CHROME_* env)
npm run stores:status          # sync published versions from both stores into docs (needs CHROME_* env)
npm run fix                    # automatic style fixes
python3 tools/make_icon.py     # regenerates PNG icons and 300×300 logo
```

- **Tooling and style**: Prettier (`.prettierrc.json`), ESLint (`eslint.config.js`, flat config),
  Stylelint (`.stylelintrc.json`), EditorConfig (`.editorconfig`) and `.gitattributes`.
- **Structured commits (enforced)**: Conventional Commits with Commitlint (`.commitlintrc.json`)
  - Husky (`.husky/commit-msg` rejects invalid headers) + lint-staged (`.husky/pre-commit` runs
    ESLint, Stylelint and Prettier on staged files). Optional message template:
    `git config commit.template .gitmessage`.
- **Changelog and versioning**: [`CHANGELOG.md`](CHANGELOG.md) follows Keep a Changelog + SemVer
  and is maintained automatically by release-please from Conventional Commits. Do not bump the
  version files or edit release headings by hand: the Release workflow auto-merges the Release PR
  and publishes the release without manual intervention.
  `extension/manifest.json` is the single source of truth for the version (`build.mjs` injects it
  into the userscript header; `npm run check:version` verifies `package.json`,
  `package-lock.json` and the manifest).
- **Generated files**: `dist/**` and `extension/content.js` are git-ignored build outputs. Do not
  edit them by hand; rebuild them locally with `npm run build` or `npm run package`. CI and the
  release workflow build them fresh.
- To test without installing: open `warhammertv.com` in Edge, open DevTools → Console and paste the
  full contents of `dist/whtv-facelift.user.js`. The script can be re-injected several times (it
  cleans itself up via `window.__whtvfxTeardown`).
- The website in `docs/` is plain static HTML/CSS/JS; its translations live in
  `docs/assets/site-i18n.js` and follow the browser language (`navigator.languages`), with an
  ES/EN selector in the header that stores the manual choice in `localStorage`.
- Endpoints and website data may change without notice; if Warhammer TV renames a playlist or
  changes the `_webLink` format, `src/app.js` will need adjusting. The seed catalog is in
  `SEED_SERIES` and the categories in `SERIES_CATEGORY`.

## License

Released under the [MIT License](LICENSE) © 2026 Rassell.

You are free to use, copy, modify, merge, publish, distribute, sublicense and reuse the code,
including in other projects, provided you keep the copyright notice and the license text in all
copies or substantial portions of the Software. If you reuse or adapt WHTV Facelift, a link back to
this repository or to https://rassell.github.io/whtv-facelift/ is appreciated (the MIT notice is the
only legally required attribution).

The license covers the project's own source code and documentation. It does not grant any rights to
the Warhammer, Warhammer TV or Warhammer+ names, logos, artwork, videos or other content owned by
Games Workshop Ltd. or their respective owners, nor permission to use the WHTV Facelift name or logo
in a way that suggests endorsement or affiliation.

## Notes and known limitations

- Some original posters already include their own banner ("EXCLUSIVE", "FREE") in the image;
  they are shown as is.
- "Battle Report ...Report?" and "Blacktalon Original Score" exist as pages on the website but
  their API returns no episodes; they are hidden from the catalog until they have content.
- "Continue watching" depends on what Warhammer TV returns in `bookmarks`; after finishing an
  episode it may take a few minutes to update, and completed episodes can drop out of that feed.
  The app remembers watched episodes locally (and offers a manual toggle on each episode) so
  watched status does not disappear, but those local marks are only stored in this browser and
  are not synced to your Warhammer TV account.
- The app does not implement adding/removing favorites; "My list" shows the favorites you already
  have marked on Warhammer TV.
- Personal/local project, unrelated to Games Workshop. Use it only with your subscription and
  under Warhammer TV's terms.
