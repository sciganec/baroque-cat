# Baroque Cat — Marquis Kotsky

**Maison de Kotsky** is a creative project built around the character Marquis Kotsky. The repository currently contains two independent application surfaces:

- **Root Streamlit app** — the original Python application in `app.py`.
- **Marquis Estate** — a separate local-first 3D environment in `estate/`, built with Babylon.js, TypeScript, Vite and Havok Physics.
  **Play it online:** https://sciganec.github.io/baroque-cat/estate-live/

The 3D subsystem does not replace the Streamlit app and has its own dependencies and commands.

## Repository map

```text
.
├── app.py
├── marquis.png
├── requirements.txt
├── docs/
│   ├── MARQUIS_KOTSKY_DOSSIER_v1.0.md
│   ├── MARQUIS_ESTATE_ARCHITECTURE.md
│   ├── MARQUIS_ESTATE_ROADMAP.md
│   └── MARQUIS_ESTATE_TEST_PLAN.md
└── estate/
    ├── index.html
    ├── package.json
    ├── src/
    └── README.md
```

## Run the original Python app

From the repository root, create and activate a Python virtual environment, install the requirements, then run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
streamlit run app.py
```

If the `py` launcher is not installed, use your local Python executable in its place. Optional media and secret-backed integrations are used only when the corresponding local files or Streamlit secrets are present.

## Run Marquis Estate (3D)

Requirements:
- Node.js 20.19+ or 22.12+ (Node.js 24 recommended)
- npm
- A browser with WebGL 2 and WebAssembly support

In PowerShell:

```powershell
cd .\estate
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

Production build and local preview:

```powershell
npm run build
npm run preview
```

The Vite development server is for development. A built site is written to `estate/dist/`. For a fully packaged Windows desktop experience, use a future desktop wrapper or a local static-file server; do not assume that opening `index.html` directly with `file://` will support every browser module and WASM loading requirement.

## Controls in the current 3D prototype

- Click inside the viewport to capture the mouse.
- `W A S D` — move.
- Mouse — look around.
- `Shift` — move faster.
- `V` — switch first-/third-person camera.
- `Esc` — release pointer lock.

## Development checks

From `estate/`:

```powershell
npm run typecheck
npm run build
```

GitHub Actions runs the 3D TypeScript check and production build when relevant files change. The manual runtime checklist is in [docs/MARQUIS_ESTATE_TEST_PLAN.md](docs/MARQUIS_ESTATE_TEST_PLAN.md).

## Documentation

- [3D architecture](docs/MARQUIS_ESTATE_ARCHITECTURE.md)
- [Development roadmap](docs/MARQUIS_ESTATE_ROADMAP.md)
- [Test and acceptance plan](docs/MARQUIS_ESTATE_TEST_PLAN.md)
- [Estate subsystem README](estate/README.md)
- [Canonical Marquis Kotsky dossier](docs/MARQUIS_KOTSKY_DOSSIER_v1.0.md)

## Current status

Marquis Estate is an **early technical prototype**, not a finished game or a complete digital estate. The current implementation establishes the rendering/physics toolchain, a first blockout of the palace and garden, basic camera modes and keyboard movement, plus a physics test object.

Not yet implemented: the canonical animated cat model, polished architecture and interiors, object interaction, the world editor, environmental simulation, persistent world saves, and a packaged offline Windows release. See the roadmap for staged scope.

## Local-first and offline notes

The 3D application does not intentionally load fonts, models or scripts from a CDN. The first `npm install` requires network access to retrieve npm dependencies. Once installed, Vite's production bundle includes the imported application dependencies and Havok runtime assets. Validate the production build on the target Windows machine and perform the offline check described in the test plan before treating a release as offline-ready.

## Hardware target

The initial performance baseline includes an integrated-GPU Windows laptop and a discrete-GPU Windows PC. Graphics quality and performance targets must be measured on those systems; no frame-rate guarantee is claimed at this prototype stage.
