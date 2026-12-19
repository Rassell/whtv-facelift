# Guía de contribución

Este documento resume el entorno, el estilo de código, el flujo de commits y cómo mantener el
changelog.

## Entorno

- **Node**: `22.19.0` (fijado en `.nvmrc`, `.node-version`, `package.json#engines` y `.npmrc`).
  Con nvm: `nvm use`. Con asdf/mise/fnm se detecta `.node-version` / `.nvmrc`.
- **npm**: `10.9.3` (fijado en `packageManager`).
- **Instalación reproducible**:

  ```bash
  npm ci
  ```

  `npm ci` también ejecuta `prepare` (Husky) y deja activos los hooks de git.

## Scripts

| Script                 | Qué hace                                                                     |
| ---------------------- | ---------------------------------------------------------------------------- |
| `npm run build`        | Genera `dist/whtv-facelift.user.js` y `extension/content.js`.                |
| `npm run package`      | `build` + zip de la extensión en `dist/whtv-facelift-extension-<ver>.zip`.   |
| `npm run dev`          | Servidor local con CORS en `http://127.0.0.1:8787` (`tools/dev-server.mjs`). |
| `npm run lint`         | ESLint + Stylelint + `prettier --check`.                                     |
| `npm run lint:js`      | ESLint (flat config en `eslint.config.js`).                                  |
| `npm run lint:css`     | Stylelint sobre `src/**/*.css`.                                              |
| `npm run lint:format`  | Comprueba formato con Prettier.                                              |
| `npm run format`       | Formatea todo con Prettier.                                                  |
| `npm run fix`          | Aplica arreglos automáticos de ESLint, Stylelint y Prettier.                 |
| `npm run check:syntax` | `node --check` sobre los scripts y el bundle generado.                       |
| `npm run check`        | `lint` + `check:syntax` (lo que deberías ejecutar antes de cada commit).     |

## Estilo de código

- **Prettier** (`.prettierrc.json`, `.prettierignore`): comillas simples, punto y coma, ancho de
  línea 140, trailing comma `all`, fin de línea LF. Formatea JS, CSS, JSON y Markdown.
- **ESLint** (`eslint.config.js`, flat config): `@eslint/js` recommended + `globals` de navegador
  para `src/**/*.js` y de Node para los `.mjs`/config. Reglas extra: `eqeqeq`, `prefer-const`,
  `no-unused-vars` (ignora `_prefijo` y `catch`) y `no-empty` permitiendo `catch` vacíos.
  El global inyectado por el build `__WHTVFX_STYLES__` está declarado como `readonly`.
- **Stylelint** (`.stylelintrc.json`, `.stylelintignore`): `stylelint-config-standard` con
  excepciones para clases BEM (`card--poster`, etc.), custom properties, `@keyframes` y
  especificidad descendente.
- **EditorConfig** (`.editorconfig`): UTF-8, LF, espacios de 2, newline final y sin espacios
  finales (excepto Markdown).
- **Git** (`.gitattributes`): normaliza a LF; marca binarios (`png`, `jpg`, `zip`) y archivos
  generados (`dist/**`, `extension/content.js`) como `linguist-generated`.
- **No editar a mano** `dist/**` ni `extension/content.js`: se regeneran con `npm run build` o
  `npm run package` y se commitean junto al cambio de `src/`.

## Commits: Conventional Commits (forzado)

Todos los commits deben seguir [Conventional Commits 1.0.0](https://www.conventionalcommits.org/es/v1.0.0/):

```text
<tipo>(<ámbito opcional>): <resumen>

[cuerpo opcional]

[footer opcional]
```

Reglas que valida [Commitlint](https://commitlint.js.org/) (`.commitlintrc.json`):

- `tipo`: uno de `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`,
  `chore`, `revert`.
- `ámbito`: opcional y en minúsculas (`ui`, `catalog`, `player`, `sync`, `build`, `deps`,
  `store`, `release`, `commits`, `changelog`, `readme`, …).
- `resumen`: en imperativo, sin punto final y sin límite de mayúsculas/minúsculas (para permitir
  nombres propios y frases en español); cabecera completa ≤ 100 caracteres.
- Cuerpo y footer opcionales, líneas ≤ 120 caracteres. Explica el **qué** y el **por qué**.

Ejemplos:

```text
feat(player): add floating library shortcut on the official player
fix(sync): keep cached catalog when a playlist request fails
docs(changelog): add 1.0.0 release notes
style(ui): format styles with prettier and stylelint
ci(commits): enforce conventional commits with commitlint and husky
```

### Cómo se fuerza

- **Husky** (`.husky/commit-msg`): ejecuta `commitlint --edit "$1"` y **rechaza** el commit si la
  cabecera no cumple. Para saltarlo (no recomendado, solo emergencias): `git commit --no-verify`.
- **Husky** (`.husky/pre-commit`) + **lint-staged** (`.lintstagedrc.json`): antes de cada commit
  pasa ESLint + Prettier a los JS/MJS/CSS/JSON/MD modificados y Stylelint + Prettier a CSS. Si
  algo falla, el commit se cancela. Los archivos generados (`dist/**`,
  `extension/content.js`) están excluidos de lint-staged.
- **Plantilla de mensaje**: `.gitmessage`. Actívala en tu clon una vez:

  ```bash
  git config commit.template .gitmessage
  ```

  Así `git commit` abre el editor con el recordatorio del formato.

> Los hooks se instalan con `npm ci` (script `prepare: husky`). Si acabas de clonar y no los
> tienes, ejecuta `npm ci` o `npx husky`.

## Flujo recomendado

1. `nvm use` y `npm ci`.
2. Cambia el código en `src/`, `tools/`, docs, etc.
3. `npm run fix` y después `npm run check`.
4. Si el cambio afecta al bundle: `npm run package` (regenera `dist/` y `extension/content.js` y el
   zip) y añade los generados al commit.
5. Commit con Conventional Commits (el hook de commit-msg lo valida):
   `git commit -m "fix(sync): ..."`.
6. `git push`.

## Changelog y versionado

- El changelog está en [`CHANGELOG.md`](CHANGELOG.md) y sigue
  [Keep a Changelog 1.1.0](https://keepachangelog.com/es-ES/1.1.0/).
- Cualquier cambio visible para el usuario o para el desarrollo se anota bajo `## [Unreleased]` en
  la sección correspondiente: `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`.
- Al publicar una versión se aplica [Semantic Versioning](https://semver.org/lang/es/):
  1. Renombrar `## [Unreleased]` a `## [x.y.z] - AAAA-MM-DD` y crear un nuevo `## [Unreleased]`
     vacío arriba.
  2. Actualizar la versión en `package.json`, `extension/manifest.json` y la cabecera
     `@version` de `src/meta.txt`.
  3. Ejecutar `npm run package` y commitear los generados (incluido el zip nuevo).
  4. Commit tipo `chore(release): release x.y.z` (o `docs(changelog): ...` si solo cambia el
     changelog).
