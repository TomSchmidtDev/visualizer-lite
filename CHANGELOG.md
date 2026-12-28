# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.22.0] - 2026-12-28

### Changed
- **Node.js 26**: the Docker image and the tour build now run on Node.js 26 LTS (supported until April 2029); Node.js 22 reaches end of life in April 2027.

### Security
- Bumped `react-router-dom` to 7.18.8 (ReDoS in route matching, open redirect, CSRF bypass, XSS), `i18next` to 26.7.2 (prototype corruption via `deepExtend`), `ws` to 8.23.4 (memory exhaustion) and `semver` to 7.8.6 / 6.3.2 (ReDoS).
- Raised the `glob` and `minimatch` overrides to 14.0.9 / 11.0.28 (ignore-pattern bypass, quadratic compile time, memory exhaustion).
- Dev tooling: `vite` 7.3.8 (remote code execution via a network-exposed dev server).
- Not yet fixed (requires major upgrades): `effect` and `deepmerge-ts` via `prisma`, `parse5` via `jsdom` (tests only).

## [1.21.3] - 2026-12-28

### Fixed
- **Import from current Decaid versions**: connection test, preview and import failed with HTTP 403 because Decaid now refuses every request carrying a `Sec-Fetch-*` header that it can't tie to one of its own pages, and Node 22's built-in `fetch` always sends `Sec-Fetch-Mode`. All machine requests now use `node:http`/`node:https`, which send no browser headers.
- **Decaid ratings**: Decaid's 0-10 `enjoyment` is now converted to the 0-100 scale used here, so an 8 is imported as 80 instead of 8.

## [1.21.2] - 2026-11-03

### Security
- Forced patched `glob` (14.0.3) and `minimatch` (11.0.4) via npm `overrides`, since `@fastify/static` and `archiver` still pin vulnerable major versions (AbortSignal cancellation bypass in glob, globparts amplification DoS in minimatch). Also drops the old `brace-expansion` 2.x line.

## [1.21.1] - 2026-11-03

### Security
- Bumped `fastify` to 5.12.8 (header/body validation bypasses, auth bypass via malformed URLs, HTTP/2 trailer DoS).
- Bumped transitive `fast-jwt` to 6.3.6 (algorithm confusion / HS256 forgery, unsigned-JWT acceptance, claim-validator and expiry bypasses).
- Bumped transitive `@fastify/busboy` to 3.2.4 (multipart DoS, CRLF injection), `fast-uri` to 3.1.9 / 4.2.3 (host/scheme confusion), `brace-expansion` to 2.1.7 / 5.0.12 (ReDoS/stack exhaustion) and `nanoid` to 3.3.20.
- Dev tooling: `vite` 7.3.7, `vitest` 4.1.12 (`@vitest/mocker`), `source-map-js` 1.2.2.
- Not yet fixed (requires a major upgrade of `prisma`): `deepmerge-ts`. `glob`/`minimatch` fixed in 1.21.2.

## [1.21.0] - 2026-11-03

### Added
- **Interactive demo tour (EN/DE)**: A self-running, ~4½-minute guided tour of the real Visualizer Lite UI, published on GitHub Pages at https://tomschmidtdev.github.io/visualizer-lite/ and linked from both READMEs. It walks through the DE1 import, shot list, filters, shot detail, shot comparison (overlaid and split), AI analysis, statistics and settings, with an animated cursor, a pulsing highlight and auto-advancing captions; visitors can pause, step back/forward, or explore the demo freely afterwards. It runs entirely in the browser: a fetch shim answers all `/api/` requests from an in-memory store of anonymized demo shots (statistics are computed with the same rules as the backend), and buttons that would trigger real downloads show a "disabled in the demo" notice. The tour lives in `packages/web/tour/` as a separate Vite build and is not part of the Docker image.
- **Demo data export**: `npm run export:tour-data -w packages/web` reads a Visualizer Lite database, selects shots and anonymizes them for the tour (barista replaced, private notes dropped, notes replaced by neutral samples, tags removed, timestamps shifted; curves, recipe, scores and roaster/bean names kept).
- **Tour video recording**: `npm run record:tour -w packages/web` records the tour per language with Playwright and encodes upload-ready MP4s (H.264, 720p) via ffmpeg.
- **GitHub Pages workflow** (`.github/workflows/tour-pages.yml`) that builds and deploys the tour on every push to `main` touching `packages/web/`.

### Changed
- `App.tsx` now exports its route tree as `AppRoutes` (used by the tour); `data-tour` attributes added to interactive elements so the tour can target them. No behaviour change in the app.

## [1.20.1] - 2026-09-13

### Fixed
- **Dependency security patch**: `vitest` (and its transitive `@vitest/mocker`) bumped from 4.1.8 to 4.1.11, fixing GHSA-82fw-gwwq-j7x9 (path traversal / arbitrary file read via `@vitest/mocker` redirect mock). Both are devDependencies used only by the test runner; not present in the production image.

## [1.20.0] - 2026-09-13

### Added
- **Combobox input for the Roaster/Bean fields in Shot Edit**: The "Röster" (`beanBrand`) and "Bohne" (`beanType`) fields on the Edit Shot page now combine free-text entry with an inline suggest-append (browser-address-bar style, accepted with the right arrow key when the caret is at the end of the text) and a substring-filtered, keyboard- and mouse-navigable dropdown of previously used values, sourced from the existing `/api/search/suggestions` endpoint. No backend change was needed; typing an unknown value still saves it as free text exactly as before.

## [1.19.1] - 2026-09-05

### Fixed
- **Dependency security patches**: `fastify` bumped from 5.8.5 to 5.12.1 (security release; fixes GHSA-w2qp-rph6-63g4 and GHSA-3m5p-2c4r-xxw2). `fast-uri` (transitive, via `ajv`/`fast-json-stringify`) bumped from 3.1.5 to 3.1.7 within existing `package.json` ranges — fixes four GHSA advisories (host confusion via skipped IDN canonicalization, SSRF via malformed IPv6 normalization, SSRF via repeated hostname percent-decoding, host confusion via percent-encoded scheme normalization).

### Known issue (deferred)
- **`deepmerge-ts` <8.0.0 (GHSA-ggr8-5vv4-36mx, stack exhaustion via recursive merge)**, pulled in by `prisma`'s (devDependency, CLI only) `@prisma/config`. No 6.x release fixes this — the only upstream fix ships in Prisma 7/8, a major version with its own breaking-change migration (schema/config/client API changes), and `latest` currently points at an 8.0.0 release candidate, not a stable release. Deferred: `prisma` is dev-only and pruned from the production image; the vulnerable merge only ever processes local, trusted config/schema files at deploy time, never user-supplied input, so real-world exploitability in this deployment is effectively nil. Revisit once Prisma 7/8 reaches a stable release Visualizer Lite is ready to migrate to.

## [1.19.0] - 2026-09-05

### Added
- **Decaid import support**: The Direct Machine Import feature (Settings → Data) now also auto-detects [Decaid](https://github.com/decentespresso/decaid) alongside de1app and Decenza, and imports shots accordingly — no manual switch needed when changing tablet software. Decaid's shot history REST API (`/api/v1/shots`) is fully paginated, so the entire history is imported regardless of size, and a new parser converts Decaid's row-oriented measurement snapshots into the same shot format used internally for de1app/Decenza imports. Coffee name, roaster, and barista are read from the shot's workflow context when present, and Decaid's device-reported gravimetric flow rate (`scale.weightFlow`) is mapped to the same channel de1app/Decenza expose. The connection test reads the shot count from a single request rather than paging through the full history, and listing/preview stop paging early once results (sorted newest-first) fall before the requested start date, instead of always walking the entire history.
- **Automatic port fallback for Direct Machine Import**: de1app/Decenza and Decaid conventionally listen on different default ports (8888 vs. 8080). If the configured machine URL doesn't respond, Visualizer Lite now automatically retries the other port, and — once that succeeds — saves the corrected URL so later connections go straight to the working port.

## [1.18.1] - 2026-07-31

### Fixed
- **Dependency security patches**: `@fastify/static` 9.1.3 → 10.1.2 (fixes route-guard bypass and authorization bypass via non-canonical URL paths, GHSA advisories), `react-router-dom` 7.6.2 → 7.18.2 (fixes denial-of-service via inefficient route matching, open redirect, and other advisories affecting <7.18.0). Transitive dependencies `find-my-way`, `fast-uri`, `postcss`, and `brace-expansion` refreshed to their patched versions within existing `package.json` ranges.

## [1.18.0] - 2026-07-31

### Added
- **Decenza import support**: The Direct Machine Import feature (Settings → Data) now auto-detects whether the configured machine URL is running de1app or [Decenza](https://github.com/Kulitorum/Decenza), and imports shots accordingly — no manual switch needed when changing tablet software. Decenza's shot JSON is consumed directly (Visualizer-compatible format, no conversion needed).
- **Parser: enjoyment/notes from JSON-format shots**: `parseDecentShot` now reads `meta.shot.enjoyment` and `meta.shot.notes` for JSON-format (v2) shots, benefiting both Decenza imports and any future de1app v2 JSON shots.

### Changed
- The Direct Machine Import connection status now shows which app was detected (e.g. "Connected — Decenza — 42 shots available").

## [1.17.0] - 2026-06-07

### Added
- **Pre-commit i18n validation**: `scripts/check-i18n.mjs` + husky v9 pre-commit hook validates all static `t('...')` calls against both `de.json` and `en.json`, and checks that both files have identical key sets. Dynamic keys (template literals) emit a warning but do not block the commit. Calls with extra arguments (`t('key', { count })`) are also validated.

### Fixed
- **Missing translation keys**: `shots.profileTitle` and `shots.grinderModel` were used in `SearchBar.tsx` filter chips but were absent from both `de.json` and `en.json` (discovered by the new validation script).

## [1.16.0] - 2026-06-07

### Added
- **Synology NAS installation guides**: Step-by-step guides in English and German (`docs/synology-installation.md`, `docs/synology-installation.de.md`) covering both Task Scheduler (no SSH) and SSH methods, with screenshots.

### Changed
- **Password change form**: New password must now be entered twice for confirmation; mismatch is caught client-side before the API request.
- **Screenshot gallery**: README gallery updated with new high-quality screenshots (shot list, extraction curves, statistics, comparison, AI analysis, all settings tabs).
- **Architecture section**: Added link to AI analysis documentation (`docs/ai-analysis.md` / `docs/ai-analysis.de.md`).

### Fixed
- **i18n — complete DE/EN separation**: All remaining hardcoded German and English strings in UI components replaced with `t()` calls:
  - `AnalysisPanel`: context window labels (`7 T`, `30 T`, `Alle` → translated via `settings.aiWindow*`), Roaster tab label
  - `Layout`: theme toggle (`Dark`/`Light` → `t('settings.dark/light')`)
  - `SearchBar`: filter chips (`Röster:`, `Profil:`, `Mühle:` → `t()`)
  - `ShotCard` / `ShotDetail` / `ShotCompare`: fallback labels (`Unknown Shot`, `Shot`, `No chart data`)
  - `ShotDetail` / `Stats`: error fallback (`Unknown error` → `t('common.error')`)
- **Test suite**: Two `analysisService` tests updated to reflect that aggregated stats are computed from context shots only (not the target shot).

## [1.15.0] - 2026-06-05

### Added
- **Configurable context window**: New setting in Settings → AI Analysis: 7d / 30d (default) / 90d / All. Determines the time range for the historical baseline.
- **Historical context in metadata**: New third metadata row in the analysis view shows how many shots were passed to the AI as a comparison baseline — including avg pressure, avg flow, avg temperature, and matching tier (profile + bean / profile only). Always visible; details (timing + tokens/cost) behind a ▸/▾ toggle.
- **Configurable context thresholds**: Tier-1 minimum (default: 10 shots) and minimum context shots (default: 2) are configurable in Settings.
- **Timing display**: Pre-processing and AI call duration are measured server-side, stored in the DB, and shown in the collapsible detail section.
- **Full i18n for AI analysis UI**: All previously hardcoded strings in AnalysisPanel and the Settings AI tab are now multilingual (DE + EN).

### Changed
- **AnalysisPanel metadata layout**: Three rows reordered — row 1 (always visible): timestamp + historical context; rows 2–3 (collapsible): timing and model/tokens/cost.
- **Tiered matching for historical context**: Historical baseline uses shot context with the same profile + bean (Tier 1, ≥ 10 shots) or same profile only (Tier 2, ≥ 2 shots) — prevents meaningless comparisons across different profiles.

### Fixed
- **AI now responds in the configured language**: All four system prompts (standard/optimized, DE/EN) now include an explicit language instruction. Previously the AI always responded in English because the English-language user prompt overrode the system prompt's language.
- **Accept-Language detection**: More robust browser header parsing — now also recognizes German as a secondary language (e.g. `en-US,de;q=0.8`).
- **Timing returned from cache**: `preprocessDurationMs` and `aiDurationMs` were not included in the cache path response — fixed.
- **Stale "Analyst" instruction removed**: Outdated "Analyze from three perspectives: Barista, Röster, Analyst" sentence removed from the default prompt (Analyst had already been removed from UI and JSON format).
- **Tier-1 threshold raised**: Tier 1 (profile + bean) is now used only with ≥ 10 shots; below that, falls back to Tier 2 (profile only). Prevents a small sample from being used as a baseline.

## [1.13.2] - 2026-06-05

### Fixed
- **AI analysis: crash when model returns objects instead of strings** — React Error #31 occurred when the optimised-mode model returned structured objects (`{phase, finding, action}`) instead of plain strings. Root cause: system prompt showed `[...]` without a string example, so the model built structured entries. Fix is three-layered: (1) all four system prompts now explicitly require plain text strings and show string examples; (2) `normalizeAnalysisArray()` converts any object entries to readable strings at the API boundary (both fresh responses and cache hits); (3) `AnalysisPanel` renders defensively as a last-resort safety net. Already-stored bad analyses are fixed on next view without needing to regenerate.

## [1.13.1] - 2026-06-05

### Fixed
- **AI analysis: profile- and bean-scoped historical context** — Historical baseline stats (avg pressure, flow, temperature) are now computed only from shots that ran with the same profile. When bean info (`beanBrand` + `beanType`) is also set, the comparison is further narrowed to the same coffee. Fallback: same profile only → profile+bean only when ≥2 matching shots exist. Shots with no profile set produce no historical context. The prompt now labels the match level ("same profile & bean" or "same profile") so the model knows exactly what it is comparing against.

## [1.13.0] - 2026-06-04

### Changed
- **Settings tabbed navigation** — Reorganized the Settings page into 4 icon+label tabs: 🎨 View (Language, Theme, Statistics), 💾 Data (DE1 Import, Export, Database Info), 🔒 Security (Password), 🤖 AI Analysis. Active tab is remembered across sessions via `localStorage`.

## [1.12.0] - 2026-06-04

### Added
- **Optimized Analysis Mode**: New A/B toggle in Settings → AI Analysis. "Optimized" uses a compressed system prompt (~50% fewer tokens), compact key=value prompt format, higher channeling threshold (σ > 0.20 ml/s), and Claude prompt caching — reducing API costs significantly while eliminating false-positive warnings.

## [1.11.0] - 2026-06-04

### Added
- **AI analysis cost tracking** — input and output token costs (USD) are now stored at the time of analysis and displayed inline: `date • model • ↑ N / ↓ N Tokens • ↑ $X / ↓ $Y = $total`. Pricing is fetched live from the OpenRouter API (24 h in-memory cache) with a hardcoded fallback; unavailable pricing silently stores `null` without affecting the analysis. Costs are stored persistently so historical entries remain accurate even if prices change later.

## [1.10.0] - 2026-06-04

### Added
- **AI analysis metadata** — creation date, model name, and token counts (input / output) are now displayed above the "Regenerate" button on the shot detail page

### Documentation
- README overhaul (EN + DE): story-first structure with new "Why Visualizer Lite?" section, expanded Quick Start with parameter explanations and HTTPS guidance, new "Importing Shots" section, expanded DE1 Plugins section describing both plugins and the HTTP/HTTPS extension, Related Links section, and BUSL-compliant Disclaimer
- Architecture diagrams updated: AI API as external node, Analysis route added, ShotAnalysis model added to data model diagram

## [1.9.2] - 2026-06-02

### Fixed
- Docker runtime image: upgrade npm to v11.x to resolve bundled dependency CVEs (picomatch CVE-2026-33671/33672, brace-expansion CVE-2026-33750, ip-address CVE-2026-42338)

## [1.9.0] - 2026-06-02

### Added
- **AI Analysis (experimental)** — On-demand AI analysis of individual espresso shots using Claude or OpenAI models
  - Two perspectives: **Barista** (brewing technique) and **Roaster** (bean & roast analysis)
  - Supports Claude Haiku 4.5 / Sonnet 4.6 / Opus 4.8 and GPT-4o mini / GPT-4o
  - User-provided API keys stored in Settings (Claude and/or OpenAI)
  - Per-model selector dropdown in Settings
  - Optional machine context textarea (pre-filled with DE1-specific knowledge)
  - Results cached per shot; regenerate button to refresh
  - Dark-theme aware UI with tab navigation (☕ Barista / 🔥 Roaster)
- **Phase-aware analysis**: shot curves automatically segmented into Preinfusion and Extraction phases based on profile goal signals; statistics computed per phase, not over the whole shot
- **Stable sub-phase detection**: extraction stats (σ, avg, min, max) computed only after the flow minimum is reached, excluding the pressure ramp-down
- **Flow vs. pressure control semantics**: flow-controlled phases treat pressure as puck resistance (output), not a stability metric; channeling signals only raised in pressure-controlled phases
- Shot date and days-since-roast passed to the AI for freshness-aware roast analysis
- Scale flow (cup output) included in the analysis: first-drop timing and stability

### Changed
- Language-aware AI prompts: German or English based on app language setting

## [1.8.0] - 2026-05-31

### Added
- Statistics: **Roasters & Beans** tab — sortable table of all roasters with expandable bean sub-rows (shots, avg enjoyment, avg ratio, avg duration, total bean weight)
- Statistics: **Profiles** tab — sortable table of all Decent profiles with the same metrics plus avg dose
- Both new tabs respect the existing Period and Beverage filters

## [1.7.2] - 2026-05-31

### Fixed
- Pagination scroll position now also preserved when navigating to an uncached page (React Query's intermediate `undefined` state no longer clears the scroll flag prematurely)

## [1.7.1] - 2026-05-31

### Fixed
- Pagination scroll position now preserved when navigating to a cached page (was only working for uncached pages)

## [1.7.0] - 2026-05-31

### Added
- Beverage type shown on each shot card in the list view (above the ratio)
- Architecture documentation in both READMEs with Mermaid diagrams (system overview, container internals, data ingestion flows, monorepo structure, data model)

### Changed
- Pagination `‹` / `›` buttons now jump 10 pages at a time instead of 1; `«` / `»` still jump to first/last page
- Pagination now preserves scroll position after page change — page loads at the pagination bar, not the top of the list

### Removed
- Redundant upload button in the stats bar below the filters (upload button in the top navigation bar remains)

## [1.6.1] - 2026-05-31

### Fixed
- FTS + beverageType combined search now returns the correct filtered total and page count (was using raw FTS hit count, ignoring the beverage filter)
- Re-uploading an existing `.shot` file no longer overwrites a previously set `beverageType` with `null` when the file itself carries no `beverage_type` field

## [1.6.0] - 2026-05-31

### Added
- Beverage type filter in the shot list — dynamically populated from the database (shows all stored values incl. "Unknown" for shots without a beverage type)
- Beverage type chip shown in shot detail view (before the profile chip)
- Beverage type field in the shot edit form (Espresso / Filter / Not set); value is normalised to lowercase on save
- DE1 direct import: configurable default beverage type in Settings used as fallback when the machine does not transmit a `beverage_type`
- `beverageType` exposed in all API responses and list/filter endpoints

### Fixed
- Incoming `beverageType` values from the DE1 parser are now normalised to lowercase, preventing case-sensitive mismatches (e.g. `Espresso` vs. `espresso`)
- "Unknown" beverage filter now matches both `NULL` and empty-string values in the database

## [1.5.0] - 2026-05-31

### Added
- Statistics page (`/stats`) with dashboard tab: KPI tiles (shots, bean weight, output, ratio, avg rating, shots/day, duration, top grind setting), top-N ranked lists (roasters, roasts, profiles), and beverage type toggle (Espresso / Filter / All)
- Nine selectable rolling time windows: 24h · 7 days · 2 weeks · 1 month · 6 months · 1 year · 2 years · 3 years · All time — each with comparison to the preceding window
- KPI delta indicators show arrow + delta value + optional previous-period value (configurable in Settings)
- New `beverageType` field on Shot, extracted from `profile.beverage_type` in both JSON and Tcl shot file parsers; populated on import and re-import via both the upload endpoint and DE1 direct import
- Settings → Statistics: configurable Top-N (1–20, default 10) and toggle for showing previous-period values in KPI tiles

## [1.4.0] - 2026-05-31

### Added
- DE1 Direct Import now remembers the last "Bis" date; on the next visit the "Von" field is pre-filled with that date so repeat imports require no manual date adjustment

## [1.3.0] - 2026-05-30

### Added
- Shot comparison feature: "Compare" button in shot detail opens the list in compare mode; clicking a second shot navigates to `/compare?a=…&b=…`
- Comparison page with overlaid extraction curves (Shot A solid, Shot B dashed at 70% opacity) and a toggle to split-view mode
- Key metrics table (dose/yield, ratio, duration, enjoyment) with differing values highlighted
- Tasting scores, bean/equipment info, and notes shown side by side

## [1.2.1] - 2026-05-30

### Added
- GitHub Actions release workflow: multi-platform Docker image (linux/amd64 + linux/arm64) published to ghcr.io and as release assets on every GitHub Release
- Gitleaks secret scan as a gate step before any build
- Quick Start section in README with `docker run` commands for NAS, macOS, and Windows

### Fixed
- `gitleaks/gitleaks-action@v2` replaced with direct binary invocation (action does not support the `release` event)

## [1.2.0] - 2026-05-28

### Added
- Filtered ∅ Ratio: always computed from the active filter (same WHERE clause as the shot list)
- `showAvgRatio` setting with toggle in Settings → Theme card
- Covering index `@@index([beanWeight, drinkWeight])` for the ratio aggregate query
- App description, feature list, and screenshots to both README files (EN + DE)

### Fixed
- Double shot-count display ("13 13 Shots found") — count is now shown once, with "X of Y" when a filter is active
- ∅ Enjoyment now only shown when no filter is active

## [1.1.0] - 2026-05-26

### Added
- DE1 direct import via machine HTTP API (NDJSON streaming with live progress counter)
- Tolerant `roastDate` parsing via `parseOptionalDate()` — invalid dates return null instead of crashing
- `normalizeDateStr()` applied in JSON parser (was missing, only Tcl parser did it)
- Concise error log format for DE1 import (first non-empty line only)
- Version display in app footer and login page (`__APP_VERSION__`, `__BUILD_TIME__`, `__GIT_HASH__`)
- `bcryptjs` replaces native `bcrypt` (cross-platform Docker builds on Apple Silicon)
- Stale password hash recovery: `seedInitialUser` force-rehashes when `VL_PASSWORD` is set

### Fixed
- `vl_loggedin` cookie used `secure: NODE_ENV === 'production'` — switched to `secure: config.useTls` so login works over HTTP on the NAS
- Upload URL mismatch: client called `/shots/upload` instead of `/api/shots/upload`
- Docker cross-compilation: replaced `buildx --output type=docker,dest=...` with `docker build --platform linux/amd64`

## [1.0.0] - 2026-05-25

### Added
- Initial release: self-hosted espresso shot manager for the Decent Espresso DE1
- Shot list with search & filter (bean brand, type, profile, grinder, date range, full-text)
- Shot detail with extraction curves (pressure, flow, weight, temperature)
- Manual `.shot` file upload
- DE1 plugin for automatic upload
- Tasting notes & enjoyment score (0–100) with tasting scores
- Edit shot metadata
- Dark / light theme, German and English UI
- ZIP data export
- Single Docker container with SQLite database
