# Vite 8 `resolve.tsconfigPaths` repro

This repo reproduces a Vite 8 builtin `resolve.tsconfigPaths` issue with a shared tsconfig package loaded through a workspace symlink.

## What this repo contains

- `tooling/tsconfig` is a workspace package published as `@repro/tsconfig`
- `packages/app/tsconfig.json` extends `@repro/tsconfig/base`
- `packages/app/tsconfig.json` also includes a commented direct-file-path `extends` line as a control case
- `tooling/tsconfig/base.json` defines `baseUrl` and exact `paths` entries for:
  - `@repro/shared-ui`
  - `@repro/shared-ui/components`
- `packages/shared-ui` is a workspace package with matching `exports`
- `packages/shared-ui/components.json` exists on purpose to make the bad fallback obvious

## Result

The imports in `packages/app/src/main.ts` should resolve through tsconfig paths to source files:

- `@repro/shared-ui` -> `src/index.ts`
- `@repro/shared-ui/components` -> `src/components/index.ts`

With the builtin Vite 8 resolver in this repro, they resolve to:

- `@repro/shared-ui` -> `dist/index.js`
- `@repro/shared-ui/components` -> `components.json`

If `packages/app/tsconfig.json` is changed to extend `../../tooling/tsconfig/base.json` directly instead of `@repro/tsconfig/base`, builtin `resolve.tsconfigPaths` resolves both imports to source correctly.

The app renders both the expected and actual values:

```json
{
  "expected": {
    "sharedUi": "src/index.ts",
    "sharedUiComponents": "src/components/index.ts"
  },
  "actual": {
    "sharedUi": "dist/index.js",
    "sharedUiComponents": "components.json"
  }
}
```

## Install

```bash
pnpm install
```

## Compare builtin vs plugin

The commands below are the reproduction steps for comparing the builtin resolver with `vite-tsconfig-paths`.

The app package includes two explicit Vite configs:

- `vite.config.builtin.ts` for builtin Vite 8 `resolve.tsconfigPaths`
- `vite.config.plugin.ts` for `vite-tsconfig-paths@6.1.1`

Use the package scripts instead of editing config files.

### 1. Run with builtin `resolve.tsconfigPaths`

Run:

```bash
cd packages/app
pnpm dev:builtin
```

### 2. Run with `vite-tsconfig-paths`

Run:

```bash
cd packages/app
pnpm dev:plugin
```

### 3. Optional control case

In `packages/app/tsconfig.json`, comment:

```jsonc
"extends": "@repro/tsconfig/base"
```

and uncomment:

```jsonc
// "extends": "../../tooling/tsconfig/base.json"
```

Then rerun:

```bash
cd packages/app
pnpm dev:builtin
```

## Expected result

Both imports should resolve to source files:

- `@repro/shared-ui` -> `src/index.ts`
- `@repro/shared-ui/components` -> `src/components/index.ts`

## Observed result

- `pnpm dev:builtin` shows:
  - `actual.sharedUi` as `dist/index.js`
  - `actual.sharedUiComponents` as `components.json`
- `pnpm dev:plugin` shows:
  - `actual.sharedUi` as `src/index.ts`
  - `actual.sharedUiComponents` as `src/components/index.ts`
- `pnpm dev:builtin` also resolves to source correctly if the direct file path `extends` line is used

## Trace

Committed trace files are included in `packages/app/`:

- `builtin-trace.json`
- `plugin-trace.json`

To capture traces for both resolver modes:

```bash
cd packages/app
pnpm build:builtin:trace
pnpm build:plugin:trace
```

Dev traces are also available:

```bash
cd packages/app
pnpm dev:builtin:trace
pnpm dev:plugin:trace
```
