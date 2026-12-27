# Marquis Estate — 3D subsystem

A local-first browser 3D world for Maison de Kotsky, the estate of
Marquis Kotsky («маркіз Коцький»). This package is intentionally
independent of the root Python/Streamlit application.

**Live online:** https://sciganec.github.io/baroque-cat/estate-live/
(the built site committed in [`../estate-live/`](../estate-live/) and served
by GitHub Pages from `main`; rebuild and refresh that folder to republish).

Canon source of truth: [`../docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md`](../docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md).
Roadmap: [`../docs/MARQUIS_ESTATE_ROADMAP.md`](../docs/MARQUIS_ESTATE_ROADMAP.md).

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
| `W` `A` `S` `D` / touch joystick | Walk as the Marquis |
| Mouse drag / wheel | Orbit and zoom the camera |
| `Shift` | Trot |
| `Space` | Hop |
| `E` / on-screen `E` | Interact with the nearest canonical object |
| `V` | First-person / third-person camera |
| `O` | Overview of the whole estate (WASD pans it) |
| `N` | Evening / day |
| `R` | Restart the visit on the approach avenue |

## Implemented in Sprint 02 — the inhabited estate

Sprint 01 was an exterior blockout viewed from an orbiting camera.
Sprint 02 turns it into a first inhabited slice of the world:

- **The Marquis is present.** A procedural placeholder character built
  from Babylon primitives under the canon silhouette rules: tuxedo
  markings, white blaze and chest, golden eyes, burgundy kamzol with
  gold trim, cravat, diamond brooch, animated tail, walk cycle,
  breathing and idle head movement. He is the player character until a
  canonical glTF model replaces him.
- **The palace can be entered.** The main body is hollow; the double
  doors open as the Marquis approaches (and block the doorway while
  closed). Inside is the salon-library: parquet, rug, four bookcases,
  fireplace with flickering fire, velvet armchairs, sofa, grand piano,
  chandelier with candles, paintings and the house coat of arms.
- **Canonical objects are interactive** (`E` near them, with a prompt
  and a short canon line): the armillary sphere with its diamond-star
  (one touch sets the rings spinning faster), the chess knight (it
  makes its L-move), the clepsydra (flip it — time works, the Marquis
  does not), Earl Grey with the teaspoon already in the cup from the
  first frame, fireplace, piano, fountain, orangery and the lawn
  chessboard behind the palace.
- **The grounds live.** Formal parterres, two fountains with particle
  spray, a lawn chessboard, orangery with citrus trees, service yard
  with barrels and a Havok physics crate, lamps along the avenues,
  boundary walls and gates, swaying trees (some autumnal), drifting
  clouds and circling birds.
- **Day and evening** (`N` or the button): sun and sky fade, windows
  and lamps glow, stars and fireflies appear, the salon and fireplace
  take over the lighting.
- **Local save.** Position, heading, evening state and visit count are
  kept in `localStorage`; reopening the page returns the Marquis to
  where he was. Nothing leaves the machine.
- **Touch controls**: virtual joystick and an interact button on
  coarse-pointer devices.


## Character pipeline note — google/GNM evaluated

[google/GNM](https://github.com/google/GNM) (Generative aNthropometric
Model, Apache 2.0) is a state-of-the-art parametric **human** model:
GNM Head and a preview GNM Body with pose and facial expression,
plus monocular head prediction from RGB. It is not a cat model and
not a world engine, so it cannot produce the Marquis himself.

Where it can help later, as an **offline** asset pipeline (never a
runtime dependency — the estate stays local-first):

- human guests / NPCs in the salon and garden, generated in Python
  and exported to GLB for the Babylon GLTF loader (GNM already has
  GLB export code in its OpenXR avatar path);
- a visitor avatar fitted from a photo via GNM Head Prediction.

The Marquis himself still needs a bespoke model (Blender → glTF)
under the dossier's canon rules; the procedural placeholder marks
that slot.

## Known limitations

- The Marquis is a procedural placeholder, not the final canonical
  model; there is no skeletal animation or autonomous NPC behaviour yet.
- The house interior is complete (two storeys, two wings, separate
  rooms, Sims-style cutaway indoors); orangery and stables are
  still shells (the orangery interior is visible through glass but
  not enterable).
- Collision is a hand-rolled AABB/circle solver for the player;
  Havok currently runs the service-yard crate and ground, not a full
  character controller.
- No world editor, sound or multiplayer yet; seasons are recolors
  and particles, not full weather — see
  the roadmap stages 5–8.
- Offline readiness must be verified with the production bundle on the
  target machine. Initial dependency installation requires network access.

## Troubleshooting

**Blank viewport:** check browser WebGL 2 support, update the GPU driver, and inspect the browser console.

**Havok initialization error:** rerun `npm install`, verify that the package install completed, and run `npm run build`. The WASM runtime is supplied by the installed npm package, not a CDN.

**Port 5173 is busy:** stop the other process using the port; the configured dev server uses a strict port rather than silently switching.

**Build fails:** check the Node.js version with `node --version`, then run `npm install`, `npm run typecheck` and `npm run build` in that order.

## Acceptance checklist

See [../docs/MARQUIS_ESTATE_TEST_PLAN.md](../docs/MARQUIS_ESTATE_TEST_PLAN.md) from this directory for manual runtime, physics, navigation, build and offline test cases.

## Current state (release v1.3, 2026-12-27)

By default the estate is a **live broadcast of the Marquis's life**
(«НАЖИВО»): he walks his day autonomously through 19 scenes and the
viewer watches from third person, with estate travel to any scene.
WASD takeover remains available but is not the default concept.
Everything follows the canon dossier; there is no surreal/delirium layer.

Day route: Під'їзна алея → Зимовий сад → Фонтан → Шаховий газон
(giant lawn chess pieces, ivory vs ebony) → Великий салон →
Шаховий кабінет → Музичний салон → Сонячна пляма → Бібліотека. Earl Grey →
Кухня → Їдальня → Діамантова кімната → Галерея → Різдвяний салон →
Спальня (upstairs) → Повернення.
The house is two-storey with two wings and separate rooms
(see `HOUSE_PROGRAM.md` for the canon supplement): all eight
dossier rooms plus dining room, gallery, bedroom, wardrobe,
cabinet, guest room and vestibule. When the Marquis is inside,
front walls, roof, stairs and partitions are cut away (Sims-style cutaway, back walls solid); from the avenue the facade
stays solid. Seasons turn with the broadcast. Detailed cabinet chess
(64 inlaid squares, turned pieces, animated knight), a grand piano
with individual keys and sheet music, library ladder and globe,
velvet curtains and a mantel clock. The facade has a columned
portico with pediment and crest, balustrade, urns and a red runner;
the grounds add wrought-iron gates, fountain jets and lilies,
garden benches, a rose pergola, sundial, palace terrace, dovecote
with doves, well, cart and a potager kitchen garden with beehives.
The broadcast HUD carries the Maison de Kotsky gold/serif styling.
Automatic smartphone/tablet
profile: compact HUD, short button labels, portrait camera distance,
reduced post-processing.

Publishing: `npm run build:pages`, copy `estate/dist/` to
`estate-live/`, commit to `main`; GitHub Pages serves it at
https://sciganec.github.io/baroque-cat/estate-live/ — verify with a
cache-busting `?v=<commit>` URL before announcing.
