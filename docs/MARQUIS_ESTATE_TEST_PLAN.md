# Marquis Estate — test and acceptance plan

**Scope:** Sprint 01 technical prototype  
**Status:** Automated CI install, TypeScript check and production build passed. Browser runtime and target-machine offline checks remain manual.

## 1. Automated checks

Run from `estate/`:

```powershell
npm install
npm run typecheck
npm run build
```

Expected:
- npm resolves the declared dependencies without errors;
- TypeScript exits with code 0;
- Vite produces `estate/dist/index.html` and bundled assets;
- the build contains no dependency on a remote CDN.

GitHub Actions performs the typecheck and production build on pushes and pull requests affecting `estate/**` or the workflow itself.

## 2. Runtime smoke tests

Run `npm run dev`, open `http://127.0.0.1:5173`, and inspect the browser console.

| ID | Test | Expected result |
|---|---|---|
| RT-01 | Initial load | Canvas renders; status reports scene ready |
| RT-02 | WebGL | No WebGL context or shader errors |
| RT-03 | Havok | Test crate falls and settles on the ground |
| RT-04 | First-person view | Click captures pointer; mouse rotates view |
| RT-05 | Navigation | WASD moves the player placeholder |
| RT-06 | Direction | W moves forward; S backward; A/D strafe in expected directions |
| RT-07 | Camera toggle | V switches first-/third-person camera repeatedly |
| RT-08 | Collision | Player does not pass through the ground or palace blockout |
| RT-09 | Pointer release | Esc releases pointer lock |
| RT-10 | Resize | Canvas follows browser viewport resize |
| RT-11 | Runtime failure | Initialization errors appear in the on-screen error panel |

## 3. Production smoke tests

1. Run `npm run build`.
2. Run `npm run preview`.
3. Open the preview URL printed by Vite (default `http://127.0.0.1:4173`).
4. Repeat RT-01 through RT-10.
5. Confirm that all requested JavaScript and WASM assets load successfully.

## 4. Offline test

Perform only after dependencies are installed and the production build is complete:

1. Disconnect the target computer from the network.
2. Start `npm run preview` locally.
3. Load the application and repeat the production smoke tests.
4. Inspect browser Network tools: no runtime request should target a CDN, remote font host or external asset server.

This verifies the browser application bundle, not a standalone desktop installer. A desktop wrapper and its packaging test are separate future work.

## 5. Target hardware

Run the same smoke tests on:
- integrated-GPU baseline: Ryzen 7 7730U, 16 GB RAM;
- discrete-GPU baseline: RTX 2070 SUPER 8 GB, 16 GB RAM.

Record browser/version, GPU, display resolution, average frame rate, 1% low frame rate, memory use and any visual defects. Do not set a release performance threshold until repeatable measurements exist.

## 6. Current verification record

| Check | Status | Evidence |
|---|---|---|
| Source files committed | Complete | Git history on `main` |
| CI dependency installation | Passed | GitHub Actions run #2 |
| TypeScript check | Passed | GitHub Actions run #2 |
| Production build | Passed | GitHub Actions run #2, job completed successfully |
| Production bundle artifact | Uploaded | `marquis-estate-dist`, artifact ID `17873477551` |
| Local dependency installation in assistant environment | Not completed | Registry DNS unavailable in execution environment |
| Browser runtime smoke tests | Not run here | Requires target browser/device |
| Offline target-machine test | Not run | Requires local machine |

**CI verification:** GitHub Actions run [#2](https://github.com/sciganec/baroque-cat/actions/runs/51849494374), commit `4e0926662294194d519deb9c49c3a86a97aee809`, completed successfully. Dependency installation, TypeScript check, Vite production build and artifact upload all passed. The workflow produced the `marquis-estate-dist` artifact (approximately 2.4 MB); GitHub retains it until 2027-01-08.

The first CI run exposed outdated camera input calls and strict-null DOM typing errors. Both were corrected before the successful second run.

A green GitHub Actions run proves the automated install/typecheck/build path on the CI runner. It does not replace the browser and offline acceptance tests on the target Windows computers.
