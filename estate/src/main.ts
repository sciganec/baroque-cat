import {
  ArcRotateCamera,
  Color3,
  Color4,
  DirectionalLight,
  Engine,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3
} from "@babylonjs/core";

import HavokPhysics from "@babylonjs/havok";
import { HavokPlugin } from "@babylonjs/core/Physics/v2";

const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement | null;
const status = document.getElementById("engineStatus");
const errorPanel = document.getElementById("errorPanel");

if (!canvas) {
  throw new Error("Canvas #renderCanvas not found.");
}

canvas.style.display = "block";
canvas.style.width = "100%";
canvas.style.height = "100%";
canvas.style.touchAction = "none";

const engine = new Engine(
  canvas,
  true,
  {
    preserveDrawingBuffer: false,
    stencil: true,
    antialias: true,
    powerPreference: "high-performance"
  },
  true
);

engine.setHardwareScalingLevel(1.25);

const scene = new Scene(engine);
scene.clearColor = new Color4(0.72, 0.79, 0.86, 1);
scene.ambientColor = new Color3(0.35, 0.35, 0.35);

const camera = new ArcRotateCamera(
  "estateCamera",
  -Math.PI / 2,
  1.12,
  48,
  new Vector3(0, 5, 0),
  scene
);

camera.lowerRadiusLimit = 12;
camera.upperRadiusLimit = 100;
camera.wheelPrecision = 35;
camera.panningSensibility = 65;
camera.minZ = 0.1;
camera.maxZ = 500;
camera.attachControl(canvas, true);

const hemi = new HemisphericLight(
  "skyLight",
  new Vector3(0, 1, 0),
  scene
);
hemi.intensity = 0.9;
hemi.groundColor = new Color3(0.36, 0.31, 0.27);

const sun = new DirectionalLight(
  "sun",
  new Vector3(-0.5, -1, 0.35),
  scene
);
sun.position = new Vector3(35, 55, -25);
sun.intensity = 1.25;

function material(name: string, color: Color3): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = new Color3(0.12, 0.12, 0.12);
  return m;
}

const limestone = material("warm-limestone", new Color3(0.78, 0.69, 0.54));
const lightStone = material("light-stone", new Color3(0.91, 0.84, 0.70));
const roofMat = material("slate-roof", new Color3(0.19, 0.23, 0.27));
const darkRoof = material("dark-roof", new Color3(0.12, 0.15, 0.18));
const gold = material("aged-brass", new Color3(0.62, 0.43, 0.16));
const glass = material("blue-glass", new Color3(0.15, 0.29, 0.38));
const lawn = material("estate-lawn", new Color3(0.19, 0.31, 0.16));
const hedgeMat = material("boxwood", new Color3(0.10, 0.22, 0.12));
const pathMat = material("gravel", new Color3(0.56, 0.49, 0.38));
const waterMat = material("fountain-water", new Color3(0.20, 0.43, 0.52));
const wood = material("dark-oak", new Color3(0.24, 0.15, 0.09));

function box(
  name: string,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  mat: StandardMaterial
): Mesh {
  const mesh = MeshBuilder.CreateBox(name, {
    width: sx,
    height: sy,
    depth: sz
  }, scene);

  mesh.position.set(x, y, z);
  mesh.material = mat;
  return mesh;
}

function cylinder(
  name: string,
  x: number,
  y: number,
  z: number,
  diameter: number,
  height: number,
  mat: StandardMaterial,
  tessellation = 20
): Mesh {
  const mesh = MeshBuilder.CreateCylinder(name, {
    diameter,
    height,
    tessellation
  }, scene);

  mesh.position.set(x, y, z);
  mesh.material = mat;
  return mesh;
}

function sphere(
  name: string,
  x: number,
  y: number,
  z: number,
  diameter: number,
  mat: StandardMaterial
): Mesh {
  const mesh = MeshBuilder.CreateSphere(name, {
    diameter,
    segments: 12
  }, scene);

  mesh.position.set(x, y, z);
  mesh.material = mat;
  return mesh;
}

function makeColumn(x: number, z: number, height = 5): void {
  cylinder("column-base", x, 0.25, z, 1.35, 0.5, lightStone);
  cylinder("column-shaft", x, height / 2 + 0.5, z, 0.82, height, lightStone);
  cylinder("column-capital", x, height + 0.65, z, 1.25, 0.45, gold);
}

function makeWindow(x: number, y: number, z: number): void {
  box("window-frame", x, y, z, 1.55, 2.35, 0.22, lightStone);
  box("window-glass", x, y, z - 0.13, 1.12, 1.88, 0.08, glass);
  box("window-mullion-v", x, y, z - 0.20, 0.09, 1.85, 0.08, gold);
  box("window-mullion-h", x, y, z - 0.20, 1.08, 0.09, 0.08, gold);
  box("window-sill", x, y - 1.22, z - 0.12, 1.85, 0.18, 0.45, lightStone);
}

function makeTree(x: number, z: number, scale = 1): void {
  cylinder("tree-trunk", x, 1.5 * scale, z, 0.55 * scale, 3 * scale, wood);
  sphere("tree-crown", x, 4 * scale, z, 3.4 * scale, hedgeMat);
  sphere("tree-crown-upper", x, 5.4 * scale, z, 2.5 * scale, lawn);
}

function makeHedge(x: number, z: number, sx: number, sz: number): void {
  box("formal-hedge", x, 0.75, z, sx, 1.5, sz, hedgeMat);
}

function makeFountain(x: number, z: number): void {
  cylinder("fountain-basin", x, 0.35, z, 7, 0.7, lightStone, 32);
  cylinder("fountain-water", x, 0.73, z, 5.7, 0.08, waterMat, 32);
  cylinder("fountain-pedestal", x, 1.45, z, 1.15, 1.5, limestone);
  cylinder("fountain-upper-bowl", x, 2.25, z, 2.8, 0.35, lightStone, 32);
  cylinder("fountain-finial", x, 2.8, z, 0.45, 0.9, gold);
  sphere("fountain-finial-top", x, 3.35, z, 0.5, gold);
}

function makePalace(): void {
  // Main body
  box("palace-main", 0, 5, 0, 30, 10, 13, limestone);

  // Central avant-corps
  box("central-projection", 0, 5.5, -7.2, 12, 11, 2.2, lightStone);
  box("central-pediment", 0, 12, -7.2, 13, 1, 2.8, limestone);

  // Wings
  box("west-wing", -17, 4.1, 1, 7, 8.2, 11, limestone);
  box("east-wing", 17, 4.1, 1, 7, 8.2, 11, limestone);

  // Roofs
  box("main-roof", 0, 10.7, 0, 31, 1.5, 14, roofMat);
  box("central-roof", 0, 12, -7.1, 13, 1.1, 3.2, darkRoof);
  box("west-roof", -17, 8.7, 1, 8, 1.2, 12, roofMat);
  box("east-roof", 17, 8.7, 1, 8, 1.2, 12, roofMat);

  // Central entrance
  box("entrance-shadow", 0, 3, -8.45, 3.2, 6, 0.25, wood);
  box("entrance-door", 0, 2.8, -8.62, 2.5, 5.3, 0.16, gold);

  for (let x = -12; x <= 12; x += 4) {
    makeWindow(x, 3.4, -6.65);
    makeWindow(x, 7.4, -6.65);
  }

  for (const x of [-17, -12, -6, 0, 6, 12, 17]) {
    makeColumn(x, -8.8, 5.2);
  }

  // Entrance staircase
  for (let i = 0; i < 7; i++) {
    box(
      "palace-stair",
      0,
      0.25 + i * 0.28,
      -10 - i * 0.85,
      12 + i * 0.8,
      0.5,
      1.1,
      lightStone
    );
  }

  // Balustrade
  box("balustrade-west", -7, 2.2, -11, 0.5, 1.4, 8, lightStone);
  box("balustrade-east", 7, 2.2, -11, 0.5, 1.4, 8, lightStone);
}

function makeGrounds(): void {
  box("estate-ground", 0, -0.45, 0, 100, 0.8, 100, lawn);

  // Central approach
  box("main-gravel-avenue", 0, 0.02, -25, 12, 0.08, 32, pathMat);
  box("front-courtyard", 0, 0.02, -17, 48, 0.08, 15, pathMat);

  // Formal garden axes
  box("garden-axis", 0, 0.03, 22, 8, 0.08, 42, pathMat);
  box("garden-cross-axis", 0, 0.03, 23, 48, 0.08, 5, pathMat);

  // Symmetrical parterres
  for (const side of [-1, 1]) {
    for (const z of [12, 23, 34]) {
      makeHedge(side * 15, z, 12, 0.65);
      makeHedge(side * 15, z + 5, 12, 0.65);
      makeHedge(side * 9.5, z + 2.5, 0.65, 5);
      makeHedge(side * 20.5, z + 2.5, 0.65, 5);
    }
  }

  makeFountain(-15, 22);
  makeFountain(15, 22);

  // Trees along the outer garden
  for (const x of [-36, -28, 28, 36]) {
    for (const z of [-28, -10, 10, 30, 42]) {
      makeTree(x, z, 1.1);
    }
  }

  // Garden statues
  for (const x of [-24, -8, 8, 24]) {
    cylinder("statue-plinth", x, 0.8, 5, 1.5, 1.6, lightStone);
    sphere("garden-statue", x, 2.1, 5, 1.1, gold);
  }
}

function makeOrangery(): void {
  box("orangery-floor", 31, 0.2, 0, 18, 0.4, 12, pathMat);
  box("orangery-back", 31, 3.5, 5.5, 18, 7, 0.5, limestone);
  box("orangery-left", 22, 3.5, 0, 0.5, 7, 11, limestone);
  box("orangery-right", 40, 3.5, 0, 0.5, 7, 11, limestone);
  box("orangery-roof", 31, 7.2, 0, 19, 0.5, 12, roofMat);

  for (let x = 24; x <= 38; x += 3.5) {
    box("orangery-window", x, 3.5, -5.5, 2.8, 5.8, 0.12, glass);
    box("orangery-frame", x, 3.5, -5.62, 0.12, 6.1, 0.15, gold);
  }
}

function makeServiceYard(): void {
  box("service-yard", -32, 0.02, -15, 18, 0.08, 14, pathMat);
  box("stable-building", -32, 3, -24, 18, 6, 8, limestone);
  box("stable-roof", -32, 6.4, -24, 19, 1, 9, roofMat);

  for (let x = -38; x <= -26; x += 6) {
    box("stable-door", x, 2, -19.85, 3.5, 4, 0.15, wood);
  }
}

function makeScene(): void {
  makeGrounds();
  makePalace();
  makeOrangery();
  makeServiceYard();

  // Decorative roofline
  for (let x = -12; x <= 12; x += 4) {
    sphere("roof-finial", x, 11.7, -6, 0.42, gold);
  }

  // Main entrance lanterns
  for (const x of [-4.5, 4.5]) {
    cylinder("lantern-post", x, 2, -10, 0.2, 4, gold);
    sphere("lantern", x, 4.2, -10, 0.85, gold);
  }
}

makeScene();

const movementKeys = new Set<string>();

canvas.tabIndex = 0;

canvas.addEventListener("pointerdown", () => {
  canvas.focus();
});

document.addEventListener("keydown", (event: KeyboardEvent) => {
  if (["KeyW", "KeyA", "KeyS", "KeyD", "ShiftLeft", "ShiftRight"].includes(event.code)) {
    event.preventDefault();
    movementKeys.add(event.code);
  }
}, true);

document.addEventListener("keyup", (event: KeyboardEvent) => {
  movementKeys.delete(event.code);
}, true);

window.addEventListener("blur", () => {
  movementKeys.clear();
});

scene.onBeforeRenderObservable.add(() => {
  const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
  const fast = movementKeys.has("ShiftLeft") || movementKeys.has("ShiftRight");
  const speed = fast ? 30 : 14;

  const forward = new Vector3(
    -Math.cos(camera.alpha),
    0,
    -Math.sin(camera.alpha)
  );

  const right = new Vector3(
    -Math.sin(camera.alpha),
    0,
    Math.cos(camera.alpha)
  );

  const movement = Vector3.Zero();

  if (movementKeys.has("KeyW")) movement.addInPlace(forward);
  if (movementKeys.has("KeyS")) movement.subtractInPlace(forward);
  if (movementKeys.has("KeyD")) movement.addInPlace(right);
  if (movementKeys.has("KeyA")) movement.subtractInPlace(right);

  if (movement.lengthSquared() > 0) {
    movement.normalize().scaleInPlace(speed * dt);
    camera.target.addInPlace(movement);
  }
});
engine.runRenderLoop(() => {
  scene.render();
});

window.addEventListener("resize", () => {
  engine.resize();
});

if (status) {
  status.textContent = "MAISON DE KOTSKY · SCENE RENDERING";
}

if (errorPanel) {
  errorPanel.hidden = true;
  errorPanel.textContent = "";
}

// Havok is initialized after rendering starts.
// A physics initialization failure must not hide the estate.
void (async () => {
  try {
    const havok = await HavokPhysics();
    const plugin = new HavokPlugin(true, havok);
    scene.enablePhysics(new Vector3(0, -9.81, 0), plugin);

    if (status) {
      status.textContent = "MAISON DE KOTSKY · BABYLON + HAVOK READY";
    }
  } catch (error) {
    console.error("Havok initialization failed:", error);

    if (status) {
      status.textContent = "MAISON DE KOTSKY · VISUAL MODE";
    }
  }
})();

console.log("Maison de Kotsky scene initialized.");
