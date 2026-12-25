import {
  Color3,
  Color4,
  DirectionalLight,
  Engine,
  FollowCamera,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  PBRMaterial,
  Scene,
  ShadowGenerator,
  UniversalCamera,
  Vector3,
} from "@babylonjs/core";
import { HavokPlugin } from "@babylonjs/core/Physics/v2/Plugins/havokPlugin";
import { PhysicsAggregate } from "@babylonjs/core/Physics/v2/physicsAggregate";
import { PhysicsShapeType } from "@babylonjs/core/Physics/v2/IPhysicsEnginePlugin";
import HavokPhysics from "@babylonjs/havok";
import "@babylonjs/loaders/glTF";
import "./styles.css";

const canvas = document.querySelector<HTMLCanvasElement>("#renderCanvas");
const status = document.querySelector<HTMLDivElement>("#engineStatus");
const errorPanel = document.querySelector<HTMLDivElement>("#errorPanel");

if (!canvas || !status || !errorPanel) {
  throw new Error("Не знайдено обов'язкові елементи інтерфейсу.");
}

const engine = new Engine(canvas, true, {
  preserveDrawingBuffer: false,
  stencil: true,
  antialias: false,
  adaptToDeviceRatio: true,
});

let activeCamera: UniversalCamera | FollowCamera | null = null;
let firstPersonCamera: UniversalCamera;
let thirdPersonCamera: FollowCamera;
let player: Mesh;
let scene: Scene;
let cameraMode: "first" | "third" = "first";
const pressed = new Set<string>();

function makeMaterial(
  name: string,
  color: Color3,
  metallic = 0,
  roughness = 0.8,
): PBRMaterial {
  const material = new PBRMaterial(name, scene);
  material.albedoColor = color;
  material.metallic = metallic;
  material.roughness = roughness;
  return material;
}

function createEstateBlock(
  name: string,
  position: Vector3,
  dimensions: Vector3,
  material: PBRMaterial,
): Mesh {
  const block = MeshBuilder.CreateBox(
    name,
    { width: dimensions.x, height: dimensions.y, depth: dimensions.z },
    scene,
  );
  block.position.copyFrom(position);
  block.material = material;
  block.checkCollisions = true;
  return block;
}

async function createScene(): Promise<Scene> {
  scene = new Scene(engine);
  scene.clearColor = new Color4(0.055, 0.047, 0.039, 1);
  scene.collisionsEnabled = true;
  scene.gravity = new Vector3(0, -9.81, 0);

  const havokInstance = await HavokPhysics();
  const havokPlugin = new HavokPlugin(true, havokInstance);
  scene.enablePhysics(new Vector3(0, -9.81, 0), havokPlugin);

  const groundMaterial = makeMaterial(
    "limestone-ground",
    new Color3(0.38, 0.34, 0.28),
  );
  const wallMaterial = makeMaterial(
    "warm-limestone",
    new Color3(0.62, 0.52, 0.39),
  );
  const roofMaterial = makeMaterial(
    "slate-roof",
    new Color3(0.12, 0.16, 0.17),
    0.15,
    0.65,
  );
  const trimMaterial = makeMaterial(
    "aged-brass",
    new Color3(0.48, 0.31, 0.12),
    0.72,
    0.3,
  );
  const grassMaterial = makeMaterial(
    "garden-green",
    new Color3(0.13, 0.22, 0.14),
  );

  const skyLight = new HemisphericLight(
    "ambient-sky",
    new Vector3(0, 1, 0),
    scene,
  );
  skyLight.intensity = 0.72;
  skyLight.groundColor = new Color3(0.18, 0.14, 0.1);

  const sun = new DirectionalLight(
    "late-afternoon-sun",
    new Vector3(-0.55, -1, 0.35),
    scene,
  );
  sun.position = new Vector3(18, 28, -16);
  sun.intensity = 2.0;

  const shadows = new ShadowGenerator(1024, sun);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 12;

  const ground = MeshBuilder.CreateGround(
    "estate-ground",
    { width: 80, height: 80, subdivisions: 2 },
    scene,
  );
  ground.material = groundMaterial;
  ground.checkCollisions = true;
  ground.receiveShadows = true;
  new PhysicsAggregate(
    ground,
    PhysicsShapeType.MESH,
    { mass: 0, restitution: 0.05, friction: 0.9 },
    scene,
  );

  const lawn = MeshBuilder.CreateGround(
    "formal-garden",
    { width: 34, height: 26, subdivisions: 1 },
    scene,
  );
  lawn.position = new Vector3(0, 0.015, 17);
  lawn.material = grassMaterial;
  lawn.receiveShadows = true;

  // A first architectural massing study: central body, wings and roof.
  // Keep a central entrance opening so the player can walk into the court.
  createEstateBlock(
    "palace-main-left-volume",
    new Vector3(-5.25, 3.2, 0),
    new Vector3(7.5, 6.4, 9),
    wallMaterial,
  );
  createEstateBlock(
    "palace-main-right-volume",
    new Vector3(5.25, 3.2, 0),
    new Vector3(7.5, 6.4, 9),
    wallMaterial,
  );
  createEstateBlock(
    "palace-left-wing",
    new Vector3(-11, 2.3, 0.5),
    new Vector3(5, 4.6, 8),
    wallMaterial,
  );
  createEstateBlock(
    "palace-right-wing",
    new Vector3(11, 2.3, 0.5),
    new Vector3(5, 4.6, 8),
    wallMaterial,
  );
  createEstateBlock(
    "palace-roof",
    new Vector3(0, 6.8, 0),
    new Vector3(19.2, 0.8, 10.2),
    roofMaterial,
  );

  // Repeated pilasters and a simple entrance portico.
  for (let x = -7; x <= 7; x += 3.5) {
    const pilaster = MeshBuilder.CreateBox(
      `front-pilaster-${x}`,
      { width: 0.42, height: 5.5, depth: 0.5 },
      scene,
    );
    pilaster.position = new Vector3(x, 3.1, -4.72);
    pilaster.material = trimMaterial;
    pilaster.checkCollisions = true;
  }

  const portico = MeshBuilder.CreateBox(
    "entrance-portico",
    { width: 5.2, height: 0.45, depth: 2.4 },
    scene,
  );
  portico.position = new Vector3(0, 5.1, -5.5);
  portico.material = trimMaterial;

  // Garden path and low boundary walls.
  const pathMaterial = makeMaterial(
    "garden-path",
    new Color3(0.48, 0.42, 0.33),
  );
  const path = MeshBuilder.CreateGround(
    "central-garden-path",
    { width: 5, height: 28 },
    scene,
  );
  path.position = new Vector3(0, 0.03, 17);
  path.material = pathMaterial;

  createEstateBlock(
    "left-garden-wall",
    new Vector3(-18, 0.55, 17),
    new Vector3(0.5, 1.1, 28),
    wallMaterial,
  );
  createEstateBlock(
    "right-garden-wall",
    new Vector3(18, 0.55, 17),
    new Vector3(0.5, 1.1, 28),
    wallMaterial,
  );

  // Physics test object. Its fall confirms that the local Havok WASM runtime
  // initializes and simulates a dynamic body against the static ground.
  const testCrate = MeshBuilder.CreateBox(
    "havok-test-crate",
    { size: 1.5 },
    scene,
  );
  testCrate.position = new Vector3(5, 9, 4);
  testCrate.material = trimMaterial;
  new PhysicsAggregate(
    testCrate,
    PhysicsShapeType.BOX,
    { mass: 2, restitution: 0.22, friction: 0.65 },
    scene,
  );
  shadows.addShadowCaster(testCrate);

  // Simple controllable placeholder; the canonical cat model will replace it
  // in a later sprint without changing the world/physics contracts.
  player = MeshBuilder.CreateCapsule(
    "player-placeholder",
    { height: 1.8, radius: 0.35 },
    scene,
  );
  player.position = new Vector3(0, 0.9, -13);
  player.isVisible = false;
  player.checkCollisions = true;
  player.ellipsoid = new Vector3(0.35, 0.9, 0.35);
  player.ellipsoidOffset = Vector3.Zero();

  firstPersonCamera = new UniversalCamera(
    "first-person-camera",
    new Vector3(0, 0.65, 0),
    scene,
  );
  firstPersonCamera.parent = player;
  firstPersonCamera.minZ = 0.08;
  firstPersonCamera.speed = 0;
  firstPersonCamera.inertia = 0.12;
  firstPersonCamera.angularSensibility = 2400;
  firstPersonCamera.keysUp = [];
  firstPersonCamera.keysDown = [];
  firstPersonCamera.keysLeft = [];
  firstPersonCamera.keysRight = [];

  thirdPersonCamera = new FollowCamera(
    "third-person-camera",
    new Vector3(0, 4, -20),
    scene,
  );
  thirdPersonCamera.lockedTarget = player;
  thirdPersonCamera.radius = 7;
  thirdPersonCamera.heightOffset = 2.8;
  thirdPersonCamera.rotationOffset = 180;
  thirdPersonCamera.cameraAcceleration = 0.08;
  thirdPersonCamera.maxCameraSpeed = 20;
  thirdPersonCamera.lowerRadiusLimit = 3;
  thirdPersonCamera.upperRadiusLimit = 12;
  thirdPersonCamera.attachControl(canvas, true);

  scene.activeCamera = firstPersonCamera;
  firstPersonCamera.attachControl(canvas, true);
  activeCamera = firstPersonCamera;

  // Ground shadows and ambient occlusion are intentionally conservative for
  // the integrated-GPU baseline.
  scene.environmentIntensity = 0.6;

  return scene;
}

function setCameraMode(mode: "first" | "third"): void {
  if (mode === cameraMode) return;
  if (activeCamera) activeCamera.detachControl();
  cameraMode = mode;
  activeCamera = mode === "first" ? firstPersonCamera : thirdPersonCamera;
  scene.activeCamera = activeCamera;
  activeCamera.attachControl(canvas, true);
  status.textContent = `Сцена активна · камера: ${mode === "first" ? "перша особа" : "третя особа"}`;
}

function updatePlayer(deltaSeconds: number): void {
  if (!activeCamera) return;

  const forward = activeCamera.getForwardRay().direction;
  forward.y = 0;
  forward.normalize();

  const right = Vector3.Cross(Vector3.Up(), forward).normalize();
  const direction = Vector3.Zero();

  if (pressed.has("KeyW")) direction.addInPlace(forward);
  if (pressed.has("KeyS")) direction.subtractInPlace(forward);
  if (pressed.has("KeyD")) direction.addInPlace(right);
  if (pressed.has("KeyA")) direction.subtractInPlace(right);

  if (direction.lengthSquared() > 0) {
    direction.normalize();
    const speed = pressed.has("ShiftLeft") ? 7 : 4.2;
    player.moveWithCollisions(direction.scale(speed * deltaSeconds));
    player.rotation.y = Math.atan2(direction.x, direction.z);
  }
}

window.addEventListener("keydown", (event) => {
  pressed.add(event.code);
  if (event.code === "KeyV" && !event.repeat) {
    setCameraMode(cameraMode === "first" ? "third" : "first");
  }
});
window.addEventListener("keyup", (event) => pressed.delete(event.code));
window.addEventListener("blur", () => pressed.clear());

canvas.addEventListener("click", () => {
  if (document.pointerLockElement !== canvas) {
    void canvas.requestPointerLock();
  }
});

async function boot(): Promise<void> {
  try {
    await createScene();
    status.textContent = "Сцена активна · Havok Physics готовий";
    engine.runRenderLoop(() => {
      const dt = Math.min(engine.getDeltaTime() / 1000, 0.05);
      updatePlayer(dt);
      scene.render();
    });
    window.addEventListener("resize", () => engine.resize());
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error ? error.message : "Невідома помилка ініціалізації.";
    errorPanel.hidden = false;
    errorPanel.textContent = `Не вдалося запустити 3D-сцену: ${message}`;
    status.textContent = "Помилка запуску";
  }
}

void boot();
