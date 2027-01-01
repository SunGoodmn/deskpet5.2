# AGENTS.md — Architecture & Contribution Guide

This guide is written for both **human contributors** and **AI coding agents** working on **DeskPet 5.2**.

## 1. Repository Map

| Directory | Purpose | Edit Policy |
| :--- | :--- | :--- |
| `src/main/` | Electron main process (CommonJS), split by responsibility | Primary source — edit directly |
| `src/panel/` | Control panel renderer (HTML, preload, icons, luck schema/editor, pages, router) | Primary source — edit directly |
| `src/world/` | World simulation (`world.js`, `sim-io.js`, `winter.js`, `green.js`, `plants.js`) and renderer (`view.js`, `field.js`, `winview.js`) | Primary source — edit directly |
| `src/snail/` | Standalone tea-snail pet renderer (`snail.html`, `snail-pet.js`, `snail-preload.js`) | Primary source — edit directly |
| `src/shared/` | Shared logic (`table.js`, `dist.js`) and static assets (`font.css`, `tray.png`, `sundefs.svg`) | Primary source — edit directly |
| `src/parts/` | Categorized ecosystem modules (`creatures/`, `field/`, `weather/`, `winter/`, `made/`, `generators/`) assembled via `src/world/manifest.json` | Primary source — keep changes localized |
| `scripts/` | Cross-platform Node bundler with Source Maps (`build.mjs`, `sourcemap.mjs`), dev run (`start.mjs`), `electron-builder` packaging (`pack.mjs`, `electron-builder.yml`) | Tooling — keep single source of truth in `.mjs` |
| `tests/` | Tiered tests: `ci/` (PR gates), `unit/` (`node:test`), `soak/` (long stress tests), `manual/` (`electron/`, `playwright/`, `season-previews/`) | Add unit/CI tests when changing behavior |
| `assets/` | App icons (`icons/`), banner (`images/banner.jpg`), macOS plist extension (`macos/`) | Static assets only |
| `docs/` | Design rules (`总表-冬天.md`) and development handoff notes (`HANDOFF.md`, `TODO-next.md`) | Reference documentation |
| `legacy/` | Historical v4.x code (`old/`) and standalone stage previews (`previews/`) | Archive — **do not couple `src/` to `legacy/`** |
| `third_party/` | Upstream references and licenses (`snowcore/` MIT) | Preserve license attribution |
| `tool/` | Isolated `package.json` + `package-lock.json` for Electron and `@electron/packager` | Tooling dependency lockfile |
| `/app/`, `/out/` | Generated build & release artifacts (gitignored at repo root) | **Never commit** — always regenerate via `npm run build` |

## 2. Architecture & Module Boundaries

### Electron Main Process (`src/main/`)
Keep routing, menus, windowing, and persistence decoupled:
- `index.js`: App lifecycle, single-instance lock, tray setup, display hotplug, pet mode switcher (`world` / `snail`), and `DESK_TEST` hook.
- `config.js`: Default constants (`ODDS`, `RULE`, `RM`, `TEXT`), atomic JSON persistence (`get`/`put`/`drop`/`copy`), payload validators (`okDraw`, `okW`), and v4.2 → v5.2 settings migration.
- `window.js`: Multi-display helpers (`all`, `byId`, `nameOf`), transparent overlay window factory (`overlay`), and Windows focus-borrowing menu popup (`popOn`).
- `panel.js`: Control panel `BrowserWindow` lifecycle and `pn-*` IPC routes (`pn-get`, `pn-set`, `pn-act`).
- `world.js`: Simulation coordinator + per-screen transparent overlay windows + `w-*` IPC handlers.
- `sim-runner.js`: Electron `utilityProcess` host wrapper for `world-sim` (replaces hidden `BrowserWindow` to save 70–100 MB RAM).
- `power.js`: Cross-platform OS `powerMonitor` watcher (suspends ticks on lock/sleep; battery eco mode on macOS, Windows, and Linux).
- `tick-scheduler.js`: Adaptive tick interval policy (`40ms` AC active, `66ms` AC idle, `50ms`/`100ms` battery, `250ms` resting/hidden, `null` suspended).
- `world-menu.js`: Tray and per-entity context menu builders (`menu`, `menuOf`, `WHO`).
- `snail.js`: Tea-snail pet controller (multi-screen portal graph & BFS `nextHop`, cursor tracking, IPC handlers).
- `updater.js`: Lightweight GitHub Releases update checker wired into the tray menu (`检查更新…`).

### Control Panel Frontend (`src/panel/`)
Strict separation of data, rendering, and event routing:
- `thumbnails.js`: Pre-rendered base64 thumbnails (`window.TH`).
- `icons.js`: Icon renderer with inline SVG fallbacks (`window.PanelIcons`).
- `luck-schema.js`: Probability & distribution table schema (`window.PanelLuckSchema`).
- `luck-editor.js`: SVG histogram charts, distribution parameter controls, and value read/write helpers (`window.PanelLuckEditor`).
- `pages.js`: Pure page renderers for all 6 tabs (`now`, `who`, `do`, `odd`, `luck`, `etc`) (`window.PanelPages`).
- `router.js`: Navigation state, DOM event delegation (`click`/`input`/`pointer*`), toast notifications, and `window.pn` IPC subscription.
- `preload.js`: Narrow `contextBridge` exposing `window.pn` (`get`, `set`, `act`, `on`).

### World Simulation & View (`src/world/` + `src/parts/`)
- **Simulation** (`app/world-sim.js` + `.map`, hosted in pure Node `utilityProcess` via `app/world-sim-host.js`): Owns all world state, physics, AI, seasons, and save/load. Pushes per-screen frames directly to `world-view` over Electron `MessageChannelMain` with coalescing single-frame ACK backpressure (`app/world-sim.html` is retained for Playwright tests).
- **View** (`app/world-view.js` + `.map`, hosted in one transparent `world-view.html` per active display): Managed by `render-budget.js` (DPR capped at `1.0`, `20fps` ceiling, `8fps` calm ground sway, automatic `1×1` canvas shrink & `display:none` on empty SVG compositor layers) and `view-perf.js` (in-place SVG `transform` updates, crow pose cache, and on-demand `rAF`).
- **Build Assembly** (`scripts/build.mjs` + `src/world/manifest.json` + `scripts/sourcemap.mjs`): Pure Node.js bundler generating `app/` with VLQ Source Maps v3, LF line endings, and optional `esbuild` validation.

## 3. Coding & Refactoring Rules

1. **No giant monoliths**: Do not merge unrelated routing, UI templates, state storage, and domain logic into a single file. Keep new modules focused and under ~250 lines where practical.
2. **No multi-layer pass-through wrappers**: Pass narrow collaborators/callbacks directly instead of threading huge context bags through 3–4 wrapper layers.
3. **No hardcoded absolute paths**: Always derive paths from `__dirname` / `import.meta.url` (JS) or `Path(__file__).resolve()` (Python).
4. **Cross-platform by default**: Always specify `encoding="utf-8"` and `newline="\n"` when writing text files in Python so Windows, macOS, and Linux produce identical builds.
5. **Keep `package.json` and `src/package.json` versions in sync**: CI and Release workflows enforce version equality across `package.json`, `src/package.json`, and `v*` Git tags.
6. **Respect `.gitignore` scoping**: Always anchor root-only ignores with a leading slash (`/app/`, `/out/`) so nested directories with matching names are never accidentally excluded.

## 4. Verification Checklist (Run Before Every Push / PR)

```bash
# 1. Build app/ and syntax-check every generated JS file
npm run build

# 2. Run zero-dependency Node unit tests
npm run test:unit

# 3. Syntax-check Python build/setup/test scripts
python -c "import pathlib, py_compile; files = [pathlib.Path('scripts/setup.py')] + sorted(pathlib.Path('src').glob('*.py')) + sorted(pathlib.Path('tests').rglob('*.py')); [py_compile.compile(str(f), doraise=True) for f in files]"

# 4. Run Playwright smoke test (world-sim, world-view, panel, seasons, save recovery)
python tests/ci/smoke_ci.py

# 5. Run full season clock & save/load test
python tests/ci/season.py
```

## 5. Release Process (3 Platforms)

Pushing a version tag (e.g. `git tag v5.2.0 && git push origin v5.2.0`) triggers `.github/workflows/release.yml`, which:
1. Verifies tag version matches `package.json` and `src/package.json`.
2. Runs `tests/ci/smoke_ci.py` as a release gate.
3. Packages `mac-arm64`, `win-x64`, and `linux-x64` `.zip` archives in parallel.
4. Generates `SHA256SUMS.txt` and publishes a GitHub Release.
