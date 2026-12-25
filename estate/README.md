# Marquis Estate — 3D subsystem

A local-first browser 3D prototype for Maison de Kotsky. This package is intentionally independent of the root Python/Streamlit application.

## Stack

- Babylon.js 9.40.0 — rendering, scene graph, cameras and GLTF loader
- Havok Physics 1.3.14 — physics runtime through Babylon Physics V2
- TypeScript — application code and static checks
- Vite — local development server and production bundler

## Requirements

- Node.js 20.19+ or 22.12+ (Node.js 24 recommended)
- npm
- WebGL 2 and WebAssembly-capable browser

## Windows PowerShell

From the repository root:

```powershell
cd .\estate
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Commands

```powershell
npm run typecheck  # TypeScript compiler check
npm run build      # typecheck + optimized production bundle
npm run preview    # serve the production bundle locally
```

Build output: `estate/dist/`. Do not commit `node_modules/` or `dist/`.

## Controls

| Input | Action |
|---|---|
| Click viewport | Capture pointer |
| WASD | Move |
| Mouse | Look |
| Shift | Faster movement |
| V | Toggle first-/third-person camera |
| Esc | Release pointer |

## Implemented in Sprint 01

- Babylon.js scene, basic lighting and a low-cost shadow setup
- Palace massing blockout, central entrance gap, garden lawn, path and boundary walls
- First-person and follow-camera modes
- Collision-based player placeholder
- Havok static ground and dynamic test crate
- Local UI and runtime error panel

## Known limitations

- This is a technical blockout, not the final Maison de Kotsky architecture.
- The player is an invisible capsule placeholder; the canonical Marquis model and animations are not included.
- The palace is not yet an explorable furnished interior; most of its current geometry is a visual/collision blockout.
- Door, furniture and object interactions are not implemented.
- The world editor, save/load, seasons, weather, sound and NPC behavior are future roadmap work.
- The player controller currently uses Babylon mesh collision movement; it is not yet a fully simulated Havok character controller.
- Offline readiness must be verified with the production bundle on the target machine. Initial dependency installation requires network access.

## Troubleshooting

**Blank viewport:** check browser WebGL 2 support, update the GPU driver, and inspect the browser console.

**Havok initialization error:** rerun `npm install`, verify that the package install completed, and run `npm run build`. The WASM runtime is supplied by the installed npm package, not a CDN.

**Port 5173 is busy:** stop the other process using the port; the configured dev server uses a strict port rather than silently switching.

**Build fails:** check the Node.js version with `node --version`, then run `npm install`, `npm run typecheck` and `npm run build` in that order.

## Acceptance checklist

See [../docs/MARQUIS_ESTATE_TEST_PLAN.md](../docs/MARQUIS_ESTATE_TEST_PLAN.md) from this directory for manual runtime, physics, navigation, build and offline test cases.
