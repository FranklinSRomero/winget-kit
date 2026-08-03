# Winget Kit

Winget Kit is a static Astro + Preact application for selecting WinGet packages and generating safe installation commands. It combines a local, build-time snapshot of Microsoft's official `microsoft/winget-pkgs` manifest repository with a fast browser search, local selection persistence, clipboard actions, a package drawer, details, dark mode, and English/Spanish/Portuguese UI translations.

## Quick Path

```bash
pnpm install --ignore-scripts
pnpm catalog:sync
pnpm dev
```

Open `http://127.0.0.1:4321/`.

Use this verification path before sharing a build:

```bash
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```

## What The App Does

1. Shows eight popular packages immediately so the page is useful before the full catalog finishes loading.
2. Loads the generated catalog from `public/catalog/catalog.search.json`.
3. Runs search ranking inside a Web Worker and falls back to local main-thread search if the Worker cannot start.
4. Lets users select packages, preserve selection in `localStorage`, and generate individual or complete WinGet commands.
5. Lets users inspect details, copy commands, remove items from the drawer, change language, and switch theme.

The application does not install software. It generates commands for the user to inspect and run locally.

## Requirements

| Requirement | Notes |
| --- | --- |
| Node.js | Node 24 is used in the development environment; use a current LTS release for deployment. |
| pnpm | Required package manager. |
| Git | Required by `pnpm catalog:sync` to clone Microsoft's manifest repository. |
| Chromium/WebKit/Firefox | Required only for Playwright E2E tests. |

The environment used for this project blocks dependency lifecycle scripts. Use `pnpm install --ignore-scripts`. This installs the dependencies while avoiding postinstall scripts from packages such as `esbuild` and `sharp`.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Astro development server. |
| `pnpm build` | Build the static site into `dist/`. |
| `pnpm preview` | Serve the production build locally. |
| `pnpm lint` | Run `astro check`. |
| `pnpm typecheck` | Run TypeScript without emitting files. |
| `pnpm test` | Run Vitest unit and component tests. |
| `pnpm test:watch` | Run Vitest in watch mode. |
| `pnpm test:e2e` | Run Playwright against the local Astro server. |
| `pnpm catalog:sync` | Synchronize and normalize Microsoft's official package manifests. |
| `pnpm catalog:sync:seed` | Generate the eight-record seed catalog for offline development. |

## Catalog Source

Microsoft documents the default WinGet source as a pre-indexed package source, not as a public browser-search REST API. The application therefore uses a build-time synchronization step rather than pretending to query a live database from the browser.

`pnpm catalog:sync` performs the following steps:

1. Removes the previous temporary checkout at `/tmp/winget-pkgs-catalog`.
2. Clones `https://github.com/microsoft/winget-pkgs` with a blob filter and shallow history.
3. Uses sparse checkout for the `manifests` directory.
4. Parses supported YAML manifests with the `yaml` package.
5. Merges locale, version, and installer data by `PackageIdentifier`.
6. Writes the normalized snapshot to `public/catalog/`.

Generated files:

| File | Purpose |
| --- | --- |
| `public/catalog/catalog.search.json` | Search fields loaded by the browser. |
| `public/catalog/catalog.details.json` | Detail-oriented catalog snapshot. |
| `public/catalog/catalog.meta.json` | Source, generation time, and record count. |

The synchronized snapshot currently contains 13,951 records. It is not a live query and must be regenerated when a newer catalog is required.

For offline work, `pnpm catalog:sync:seed` restores the eight-record catalog from `src/data/catalog.seed.json`. Do not use the seed command for production catalog generation.

## Architecture

Astro owns the document shell and static output. Preact owns one interactive island:

```text
src/pages/index.astro
  -> src/layouts/BaseLayout.astro
  -> src/components/configurator/WingetConfigurator.tsx
       -> header, command module, search, cards, drawer, details, toasts
```

The central state lives in `WingetConfigurator.tsx` and uses `useReducer` for package selection, query, result limit, drawer state, details, and toasts. Theme and locale are UI preferences managed by `useI18n` and persisted separately.

### Search Flow

```text
catalog.search.json
  -> WingetConfigurator fetch
  -> catalog state
  -> catalog.worker.ts
  -> normalizeSearchText + rankResults
  -> visible AppCard records
```

The Worker is recreated when the query, result limit, or catalog changes and is terminated during cleanup. If the Worker fails, the same ranking function runs on the main thread.

Ranking order:

1. Exact normalized name or identifier.
2. Name or identifier prefix.
3. Name or identifier partial match.
4. Publisher, tags, and other searchable fields.

Normalization removes accents, lowercases text, treats dots, hyphens, and underscores as spaces, and tolerates malformed non-string values from external YAML.

### Commands

`src/lib/commands/build-command.ts` is the single source of truth for generated commands.

```text
winget install --id Git.Git --exact --accept-package-agreements --accept-source-agreements
```

The command builder:

- Trims identifiers.
- Rejects invalid identifiers.
- Removes duplicates while preserving first-seen order.
- Returns an empty string for an empty selection.
- Does not add `--silent`, `--force`, or `--ignore-security-hash`.

### Persistence

Selected identifiers are stored under:

```text
winget-kit:selected-packages
```

Invalid JSON, non-array values, empty identifiers, and duplicate identifiers are safely ignored. Locale and theme use their own `localStorage` keys:

```text
winget-kit:locale
winget-kit:theme
```

### Clipboard

`copyText` tries `navigator.clipboard.writeText` first and uses a temporary textarea fallback when the modern API is unavailable or rejected. The temporary node is always removed.

### Motion And Accessibility

Motion tokens live in `src/lib/motion/motion-tokens.ts`. Interaction animations are centralized in `motion-controller.ts` and are skipped when `prefers-reduced-motion: reduce` is active.

The drawer provides:

- `role="dialog"` and `aria-modal="true"`.
- Escape-to-close.
- Overlay-to-close.
- Focus trap while open.
- Scroll locking while open.
- Focus restoration to the previously active element.

The details dialog does not select a package. Secondary card actions stop event propagation so copying or opening details cannot accidentally toggle selection.

## UI Features

### Themes

The theme button toggles `data-theme="light"` or `data-theme="dark"` on the document root. Colors are defined in `src/styles/tokens.css`, with component-specific dark overrides in `configurator.css`.

### Languages

Supported locales:

| Locale | Language |
| --- | --- |
| `en` | English |
| `es` | Spanish |
| `pt` | Portuguese |

Translations live in `src/lib/i18n/translations.ts`. UI strings should be added to all three dictionaries when new visible copy is introduced.

### Sections

The page contains:

- Command Bay: generated command and selection count.
- How It Works: select, assemble, and copy workflow.
- Catalog: source status, synchronized record count, search field, and package grid.
- Package drawer: selected package list, removal, and complete command copy.
- Details dialog: package metadata without changing selection.

## Project Layout

```text
src/
├── components/
│   └── configurator/       Interactive Preact components and styles
├── data/                   Seed records and popular package list
├── layouts/                Astro document layout
├── lib/
│   ├── catalog/            Types, normalization, ranking, search client
│   ├── clipboard/          Clipboard API and fallback
│   ├── commands/           WinGet command generation
│   ├── i18n/               Locale dictionaries and preference hook
│   ├── motion/             Motion tokens, controller, preferences
│   └── storage/             localStorage adapter
├── pages/                  Astro routes
├── styles/                 Global, tokens, and motion CSS
└── workers/                Catalog search Worker
public/catalog/             Generated catalog snapshots
scripts/                    Catalog synchronization script
tests/                      Component, motion, and E2E tests
```

## Testing

Current verification:

| Check | Result |
| --- | --- |
| `pnpm test` | 14 tests pass. |
| `pnpm test:e2e` | Playwright flow passes, including a non-popular catalog search (`0-don` -> `Clippy`). |
| `pnpm lint` | 0 errors; 3 deprecation hints for the required `document.execCommand` fallback and its tests. |
| `pnpm typecheck` | Passes. |
| `pnpm build` | Passes. |

The build is static. The generated catalog is included in `dist/`, so the catalog size should be considered during hosting and caching decisions.

## Deployment Checklist

- [ ] Run `pnpm install --ignore-scripts`.
- [ ] Run `pnpm catalog:sync` from a network-enabled environment.
- [ ] Confirm `public/catalog/catalog.meta.json` reports the expected source and record count.
- [ ] Run `pnpm lint`.
- [ ] Run `pnpm test`.
- [ ] Run `pnpm test:e2e`.
- [ ] Run `pnpm build`.
- [ ] Serve the `dist/` directory as a static site.
- [ ] Verify that `/catalog/catalog.search.json` is served with HTTP 200.

## Known Limitations

- The catalog is a build-time snapshot, not a live Microsoft query.
- The generated search and detail JSON files are each approximately 4.7 MB before compression.
- Some malformed upstream YAML manifests are skipped by the synchronizer.
- The app does not install packages, authenticate users, provide sharing, or persist data on a backend.
- Package popularity is not inferred from Microsoft data; the initial eight records are curated in `catalog.seed.json`.
- The clipboard fallback uses the deprecated `document.execCommand("copy")` API because it remains the compatibility path for browsers without the Clipboard API.

## Scope Boundaries

Intentionally out of scope:

- Supabase or another backend.
- User accounts and authentication.
- Public profiles or shareable package codes.
- Desktop packaging.
- Package managers other than WinGet.
- Automatic package installation from the browser.

## Source References

- [Microsoft WinGet source documentation](https://learn.microsoft.com/en-us/windows/package-manager/winget/source)
- [Microsoft WinGet package manifest repository](https://github.com/microsoft/winget-pkgs)
- [Microsoft WinGet CLI](https://github.com/microsoft/winget-cli)
