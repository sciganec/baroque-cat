import "./styles.css";
import { LIVING_PORTRAIT_POSTER, LIVING_PORTRAIT_VIDEO } from "./livingPortrait";
import {
  ArcRotateCamera,
  Color3,
  Color4,
  DefaultRenderingPipeline,
  DirectionalLight,
  DynamicTexture,
  Engine,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  ParticleSystem,
  PhysicsAggregate,
  PhysicsShapeType,
  PointLight,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  Texture,
  TransformNode,
  Vector3,
  VideoTexture,
} from "@babylonjs/core";
import HavokPhysics from "@babylonjs/havok";

// Observer state lives at the top: UI wiring below references it before
// the observer section, and TDZ must never black-screen the estate.
interface DayScene {
  title: string; text: string;
  path: Array<[number, number]>;
  dwell: number; face: number; radius: number;
  hotspot?: string; evening?: boolean; cam?: number; start: number; floorY?: number; beta?: number;
}
const DAY_SCENES: DayScene[] = [
  { cam: -1.57, title: "Під'їзна алея", text: "Ранок у Maison de Kotsky. Маркіз виходить оглянути володіння — без поспіху, бо поспішати нікуди.", path: [[0, -24]], dwell: 5, start: 390, face: 0, radius: 34, beta: 1.38, evening: false },
  { cam: -1.57, title: "Зимовий сад", text: "Цитруси під склом, кам'яні скульптури й тиша. Літо, яке погодилося жити за розкладом дому.", path: [[12, -24], [24, -24], [30, -23]], dwell: 6, start: 450, face: 0.4, radius: 13, hotspot: "orangery" },
  { cam: -1.57, title: "Фонтан", text: "Вода повертається вгору лише для того, щоб красиво впасти. Як капітал — тільки навпаки.", path: [[26, -24], [23, -16], [23, 2], [23, 20.5], [20, 20.5]], dwell: 6, start: 540, face: 0.7, radius: 22, hotspot: "fountain" },
  { title: "Шаховий газон", text: "Партія розміром із сад. Маркіз уже бачить третій хід — і мовчить.", path: [[23, 31], [8, 31], [0, 31]], dwell: 6, start: 630, face: 0, radius: 21, hotspot: "chess-lawn" },
  { cam: -1.57, title: "Великий салон", text: "Одного дотику досить. Кільця рушають, діамант-зоря спалахує — світло вже повертається.", path: [[-12, 31], [-23, 31], [-23, 12], [-23, -14], [-8, -15], [0, -11], [0, -4], [0, 1.1]], dwell: 12, start: 720, face: 0, radius: 6.5, hotspot: "armillary" },
  { cam: -1.57, title: "Шаховий кабінет", text: "Кінь не йде прямо, як усі. Саме тому він і вирішує партію. «Найкращий хід іноді — жодного».", path: [[-4, -1], [-7.5, -2.6]], dwell: 6, start: 810, face: -1.2, radius: 6.2, hotspot: "chess" },
  { cam: -1.57, title: "Музичний салон", text: "Бах, Вівальді, Гендель. Одна прелюдія — і салон знову має пропорції.", path: [[-9.5, -1], [-10.3, -2.9]], dwell: 6, start: 900, face: -0.8, radius: 4.2, hotspot: "piano" },
  { cam: -1.57, title: "Сонячна пляма", text: "Якщо сонячна пляма перемістилася на інше крісло, Маркіз може змінити всі плани. Розклад — орієнтир, не закон.", path: [[-4, -1], [-2.2, 2.6]], dwell: 7, start: 990, face: 2.6, radius: 6.2 },
  { cam: -1.57, title: "Бібліотека. Earl Grey", text: "Пісок сиплеться сам, ложка була в чашці з першого кадру. Час працює. Маркіз — ні.", path: [[4, -1], [7.6, -0.7]], dwell: 7, start: 1050, face: 1.3, radius: 5.4, hotspot: "clepsydra" },
  { cam: -1.57, title: "Кухня", text: "Західне крило. Багет, витриманий сир, полуниці й персики. Маркіз не готує — він схвалює.", path: [[4, -1], [-4, -1], [-9.5, -1], [-15, -1], [-18.5, -1], [-17.6, 2.2]], dwell: 7, start: 1110, face: -1.9, radius: 6.5 },
  { cam: -1.57, title: "Їдальня", text: "Стіл на шість персон, порцеляна в буфеті, свічки. Вечеря — окремо від плити, як належить.", path: [[-18.5, -0.2], [-16.2, -2.2]], dwell: 6, start: 1140, face: -1.57, radius: 6.5 },
  { cam: -1.57, title: "Діамантова кімната", text: "Східне крило. Діамант — внутрішня цінність і ясність. Він не блищить для інших; він просто не тьмяніє.", path: [[-15, -1], [-4, -1], [4, -1], [10, -1], [15, -1], [16.9, 2.2]], dwell: 7, start: 1170, face: 0.8, radius: 6.5 },
  { cam: -1.57, title: "Галерея", text: "Портрети предків і герб дому. Патрон мистецтв потребує стін — і тиші між ними.", path: [[18.5, -0.2], [16.9, -2.4]], dwell: 6, start: 1200, face: 1.57, radius: 6.5 },
  { cam: -1.57, title: "Різдвяний салон", text: "Вечір. Ялинка величної постави, вогонь, оксамит і тиша. «Скромність — не завжди чеснота».", path: [[15, -1], [10, -1], [11.8, 0.6]], dwell: 9, start: 1230, face: 1.57, radius: 6.2, hotspot: "fireplace", evening: true },
  { cam: -1.57, title: "Кабінет", text: "Капітал працює, поки маркіз п'є Earl Grey. Рахунки короткі, горизонт довгий.", path: [[16.8, 3.4]], dwell: 6, start: 1260, face: 1.57, radius: 5.8, floorY: 5.2, beta: 1.35, evening: false },
  { cam: -1.57, title: "Гостьова кімната", text: "Гості салону не сплять у салоні. Чиста постіль, вода в глечику, тиша.", path: [[16.8, -2.2]], dwell: 6, start: 1290, face: 1.57, radius: 5.8, floorY: 5.2, beta: 1.35, evening: false },
  { cam: -1.57, title: "Спальня", text: "Другий поверх західного крила. Балдахін, оксамит і тиша. День закінчується без наказу — як листя падає.", path: [[-16.8, 3.8]], dwell: 8, start: 1290, face: -1.2, radius: 5.8, floorY: 5.2, beta: 1.35, evening: true },
  { cam: -1.57, title: "Гардероб", text: "Камзоли за палітрою дому: слонова кістка, старе золото, королівський синій, бордо, смарагд. Вибір — теж стратегія.", path: [[-17.6, -0.6]], dwell: 6, start: 1350, face: -1.57, radius: 5.8, floorY: 5.2, beta: 1.35, evening: false },
  { cam: -1.57, title: "Повернення", text: "«Я не ідеальний. Я просто маркіз». Per Felinam ad Astra.", path: [[0, -12], [0, -24]], dwell: 4, start: 1320, face: 3.14, radius: 34, beta: 1.38 },
];
let observerMode = true;
let sceneIndex = Math.min(18, Math.max(0, Number(new URLSearchParams(location.search).get('scene') ?? 0) || 0));
let livingPortraitVideo: HTMLVideoElement | null = null;
let livingPortraitPlane: Mesh | null = null;
let sceneAnnounced = false;
let displaySceneIndex = 0;
let lastCameraTouch = -100;
let pathIndex = 0;
let dwellLeft = DAY_SCENES[0].dwell;
let currentFloorY = 0;
let stuckTime = 0;
let lastObserverPos = { x: 0, z: -24 };
let sidestepTime = 0;
let sidestepSign = 1;
let bestTargetDist = Infinity;
let noProgressTime = 0;


import { HavokPlugin } from "@babylonjs/core/Physics/v2";

/**
 * Marquis Estate — Sprint 02: a first inhabited slice of Maison de Kotsky.
 *
 * The palace exterior from Sprint 01 is kept, but the world is now entered
 * through its doors: a salon-library with the canonical objects (armillary
 * sphere, chess knight, clepsydra, Earl Grey with the spoon already in the
 * cup), a procedural Marquis as the player character, interactions,
 * a day/evening cycle and local save of the visitor's place in the world.
 * The Marquis is an honest procedural placeholder until a canonical
 * glTF model replaces him — same silhouette rules: tuxedo markings,
 * white blaze and chest, golden eyes, burgundy kamzol with gold trim.
 */

const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement | null;
const statusEl = document.getElementById("engineStatus");
const errorPanel = document.getElementById("errorPanel");
const promptEl = document.getElementById("prompt");
const toastEl = document.getElementById("toast");
const toastTitle = document.getElementById("toastTitle");
const toastText = document.getElementById("toastText");

if (!canvas) throw new Error("Canvas #renderCanvas not found.");
canvas.style.display = "block";
canvas.style.width = "100%";
canvas.style.height = "100%";
canvas.style.touchAction = "none";

const engine = new Engine(canvas, true, {

  preserveDrawingBuffer: false,
  stencil: true,
  antialias: true,
  powerPreference: "high-performance",
}, true);
engine.setHardwareScalingLevel(Math.min(window.devicePixelRatio || 1, 1.5));

// Automatic device profile: phones and tablets get a lighter, framed
// broadcast; desktops keep the full finish.
const isCoarse = window.matchMedia("(pointer: coarse)").matches;
const isSmallScreen = Math.min(window.innerWidth, window.innerHeight) < 820;
const isMobileProfile = isCoarse || isSmallScreen;
if (isMobileProfile) {
  engine.setHardwareScalingLevel(Math.max(1, Math.min(window.devicePixelRatio || 1, 2) * 0.72));
  document.body.classList.add("mobile-profile");
}
function portraitRadiusFactor(): number {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  return aspect < 0.8 ? 1.5 : aspect < 1.15 ? 1.22 : 1;
}

const scene = new Scene(engine);
scene.clearColor = new Color4(0.62, 0.74, 0.88, 1);
scene.ambientColor = new Color3(0.32, 0.32, 0.32);
scene.fogMode = Scene.FOGMODE_EXP2;
scene.fogDensity = 0.0026;
scene.fogColor = new Color3(0.62, 0.74, 0.88);

// ---------------------------------------------------------------- materials
function material(name: string, color: Color3, emissive?: Color3): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = new Color3(0.14, 0.14, 0.14);
  if (emissive) m.emissiveColor = emissive;
  return m;
}

const limestone = material("warm-limestone", new Color3(0.71, 0.61, 0.46));
const lightStone = material("light-stone", new Color3(0.84, 0.76, 0.62));
const interiorWall = material("salon-wall", new Color3(0.83, 0.74, 0.60));
const wainscot = material("wainscot", new Color3(0.30, 0.19, 0.11));
const roofMat = material("slate-roof", new Color3(0.19, 0.23, 0.27));
const darkRoof = material("dark-roof", new Color3(0.12, 0.15, 0.18));
const gold = material("aged-brass", new Color3(0.72, 0.52, 0.20), new Color3(0.10, 0.07, 0.02));
const glass = material("blue-glass", new Color3(0.15, 0.29, 0.38));
glass.alpha = 0.82;
const windowGlow = material("window-glow", new Color3(0.20, 0.30, 0.38), new Color3(0.02, 0.03, 0.04));
const lawn = material("estate-lawn", new Color3(0.14, 0.27, 0.12));
const hedgeMat = material("boxwood", new Color3(0.10, 0.22, 0.12));
const autumnLeaf = material("autumn-leaf", new Color3(0.55, 0.30, 0.10));
const pathMat = material("gravel", new Color3(0.50, 0.44, 0.34));
const waterMat = material("fountain-water", new Color3(0.20, 0.43, 0.52), new Color3(0.02, 0.05, 0.06));
const wood = material("dark-oak", new Color3(0.24, 0.15, 0.09));
const woodLight = material("oak-light", new Color3(0.45, 0.30, 0.17));
const velvet = material("burgundy-velvet", new Color3(0.32, 0.08, 0.13));
const velvetGreen = material("emerald-velvet", new Color3(0.07, 0.25, 0.18));
const blackFur = material("tuxedo-black", new Color3(0.07, 0.07, 0.09));
const whiteFur = material("tuxedo-white", new Color3(0.96, 0.94, 0.90));
const pink = material("nose-pink", new Color3(0.85, 0.45, 0.48));
const goldenEye = material("golden-eye", new Color3(0.95, 0.68, 0.12), new Color3(0.35, 0.20, 0.02));
const kamzol = material("kamzol-burgundy", new Color3(0.30, 0.07, 0.14));
const porcelain = material("porcelain", new Color3(0.95, 0.93, 0.88));
const teaMat = material("earl-grey", new Color3(0.35, 0.18, 0.06));
const flameMat = material("flame", new Color3(1.0, 0.55, 0.15), new Color3(0.9, 0.42, 0.08));
const candleMat = material("candle-wax", new Color3(0.94, 0.89, 0.78));
const lampGlow = material("lamp-glow", new Color3(0.95, 0.80, 0.45), new Color3(0.25, 0.18, 0.05));
const cloudMat = material("cloud", new Color3(0.97, 0.97, 0.99));
cloudMat.alpha = 0.88;
const marble = material("dark-marble", new Color3(0.16, 0.15, 0.17));

// ---------------------------------------------------------------- primitives
interface Collider { minX: number; maxX: number; minZ: number; maxZ: number }
interface CircleCollider { x: number; z: number; r: number }
const colliders: Collider[] = [];
const circles: CircleCollider[] = [];

function addCollider(x: number, z: number, sx: number, sz: number): void {
  colliders.push({ minX: x - sx / 2, maxX: x + sx / 2, minZ: z - sz / 2, maxZ: z + sz / 2 });
}

function box(
  name: string, x: number, y: number, z: number,
  sx: number, sy: number, sz: number, mat: StandardMaterial,
  parent?: TransformNode, collide = false,
): Mesh {
  const mesh = MeshBuilder.CreateBox(name, { width: sx, height: sy, depth: sz }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent) mesh.parent = parent;
  if (collide && !parent) addCollider(x, z, sx, sz);
  return mesh;
}

function cylinder(
  name: string, x: number, y: number, z: number,
  diameter: number, height: number, mat: StandardMaterial,
  parent?: TransformNode, tessellation = 20,
): Mesh {
  const mesh = MeshBuilder.CreateCylinder(name, { diameter, height, tessellation }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent) mesh.parent = parent;
  return mesh;
}

function sphere(
  name: string, x: number, y: number, z: number,
  diameter: number, mat: StandardMaterial, parent?: TransformNode,
): Mesh {
  const mesh = MeshBuilder.CreateSphere(name, { diameter, segments: 16 }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent) mesh.parent = parent;
  return mesh;
}

function cone(
  name: string, x: number, y: number, z: number,
  diameter: number, height: number, mat: StandardMaterial, parent?: TransformNode,
): Mesh {
  const mesh = MeshBuilder.CreateCylinder(name, {
    diameterTop: 0, diameterBottom: diameter, height, tessellation: 16,
  }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent) mesh.parent = parent;
  return mesh;
}

function torus(
  name: string, x: number, y: number, z: number,
  diameter: number, thickness: number, mat: StandardMaterial, parent?: TransformNode,
): Mesh {
  const mesh = MeshBuilder.CreateTorus(name, { diameter, thickness, tessellation: 48 }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent) mesh.parent = parent;
  return mesh;
}

function plane(
  name: string, x: number, y: number, z: number,
  w: number, h: number, mat: StandardMaterial, parent?: TransformNode,
): Mesh {
  const mesh = MeshBuilder.CreatePlane(name, { width: w, height: h }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent) mesh.parent = parent;
  return mesh;
}

function canvasTexture(
  name: string, size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
): StandardMaterial {
  const tex = new DynamicTexture(name, { width: size, height: size }, scene, true);
  const ctx = tex.getContext() as unknown as CanvasRenderingContext2D;
  draw(ctx, size);
  tex.update();
  tex.wrapU = Texture.WRAP_ADDRESSMODE;
  tex.wrapV = Texture.WRAP_ADDRESSMODE;
  const m = new StandardMaterial(`${name}-mat`, scene);
  m.diffuseTexture = tex;
  m.specularColor = new Color3(0.08, 0.08, 0.08);
  return m;
}

const parquetMat = canvasTexture("parquet", 256, (ctx, s) => {
  ctx.fillStyle = "#6b4526"; ctx.fillRect(0, 0, s, s);
  const cell = s / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    ctx.fillStyle = (i + j) % 2 ? "#7d5430" : "#5d3b20";
    ctx.fillRect(i * cell + 2, j * cell + 2, cell - 4, cell - 4);
    ctx.strokeStyle = "rgba(40,22,10,.55)";
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      if ((i + j) % 2) { ctx.moveTo(i * cell, j * cell + k * cell / 4); ctx.lineTo((i + 1) * cell, j * cell + k * cell / 4); }
      else { ctx.moveTo(i * cell + k * cell / 4, j * cell); ctx.lineTo(i * cell + k * cell / 4, (j + 1) * cell); }
      ctx.stroke();
    }
  }
});
parquetMat.diffuseTexture?.scale(6);

const rugMat = canvasTexture("rug", 256, (ctx, s) => {
  ctx.fillStyle = "#4a1020"; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = "#c6a46b"; ctx.lineWidth = 6; ctx.strokeRect(14, 14, s - 28, s - 28);
  ctx.lineWidth = 2; ctx.strokeRect(30, 30, s - 60, s - 60);
  ctx.fillStyle = "#c6a46b";
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    ctx.save();
    ctx.translate(48 + i * 23, 48 + j * 23);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }
});

function paintingMat(name: string, sky: string, hill: string, moon: boolean): StandardMaterial {
  return canvasTexture(name, 256, (ctx, s) => {
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, sky); grad.addColorStop(1, hill);
    ctx.fillStyle = grad; ctx.fillRect(0, 0, s, s);
    if (moon) {
      ctx.fillStyle = "#f3e5c3";
      ctx.beginPath(); ctx.arc(s * 0.72, s * 0.26, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff8e6";
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 67) % s, (i * 41) % (s * 0.6), 2, 2);
    }
    ctx.fillStyle = hill;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.78);
    ctx.quadraticCurveTo(s * 0.35, s * 0.55, s * 0.62, s * 0.76);
    ctx.quadraticCurveTo(s * 0.85, s * 0.9, s, s * 0.8);
    ctx.lineTo(s, s); ctx.lineTo(0, s); ctx.fill();
    // A small seated cat silhouette: the house signature.
    ctx.fillStyle = "rgba(12,10,14,.92)";
    const cx = s * 0.42, cy = s * 0.80;
    ctx.beginPath(); ctx.ellipse(cx, cy, 20, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 34, 15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 44); ctx.lineTo(cx - 10, cy - 62); ctx.lineTo(cx - 2, cy - 48);
    ctx.moveTo(cx + 13, cy - 44); ctx.lineTo(cx + 10, cy - 62); ctx.lineTo(cx + 2, cy - 48);
    ctx.fill();
    ctx.strokeStyle = "rgba(12,10,14,.92)"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx + 16, cy + 18);
    ctx.quadraticCurveTo(cx + 44, cy + 16, cx + 42, cy - 12); ctx.stroke();
  });
}

const armsMat = canvasTexture("coat-of-arms", 256, (ctx, s) => {
  ctx.fillStyle = "#1d1a24"; ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = "#c6a46b"; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(s * 0.5, 18); ctx.lineTo(s - 34, 44); ctx.lineTo(s - 34, s * 0.55);
  ctx.quadraticCurveTo(s - 34, s - 40, s * 0.5, s - 16);
  ctx.quadraticCurveTo(34, s - 40, 34, s * 0.55);
  ctx.lineTo(34, 44); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = "#c6a46b";
  ctx.font = `${Math.round(s * 0.34)}px Georgia, serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("⚜", s * 0.5, s * 0.40);
  ctx.font = `${Math.round(s * 0.11)}px Georgia, serif`;
  ctx.fillText("♞  ◆  ⏳", s * 0.5, s * 0.68);
});

// ---------------------------------------------------------------- lighting
const hemi = new HemisphericLight("skyLight", new Vector3(0, 1, 0), scene);
hemi.intensity = 0.75;
hemi.groundColor = new Color3(0.36, 0.31, 0.27);

const sun = new DirectionalLight("sun", new Vector3(-0.5, -1, 0.35), scene);
sun.position = new Vector3(35, 55, -25);
sun.intensity = 1.35;
const shadows = new ShadowGenerator(1024, sun);
if (isMobileProfile) {
  const shadowMap = shadows.getShadowMap();
  if (shadowMap) shadowMap.refreshRate = 2;
}
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 16;

const salonLight = new PointLight("salonLight", new Vector3(0, 5.6, 0), scene);
salonLight.diffuse = new Color3(1, 0.82, 0.58);
salonLight.intensity = 0.55;
salonLight.range = 26;

const fireLight = new PointLight("fireLight", new Vector3(12.2, 1.4, 0), scene);
fireLight.diffuse = new Color3(1, 0.55, 0.25);
fireLight.intensity = 0.7;
fireLight.range = 12;

// ---------------------------------------------------------------- exterior
const swayingCrowns: Mesh[] = [];
const snowCaps: Mesh[] = [];
const snowMat = material("snow", new Color3(0.94, 0.96, 0.99));
const fountainWaters: Mesh[] = [];
const lampMeshes: Mesh[] = [];

function makeColumn(x: number, z: number, height = 5): void {
  cylinder("column-base", x, 0.25, z, 1.35, 0.5, lightStone);
  cylinder("column-shaft", x, height / 2 + 0.5, z, 0.82, height, lightStone);
  cylinder("column-capital", x, height + 0.65, z, 1.25, 0.45, gold);
  circles.push({ x, z, r: 0.75 });
}

function makeWindow(x: number, y: number, z: number): void {
  box("window-frame", x, y, z, 1.55, 2.35, 0.22, lightStone);
  box("window-glass", x, y, z - 0.13, 1.12, 1.88, 0.08, windowGlow);
  box("window-mullion-v", x, y, z - 0.20, 0.09, 1.85, 0.08, gold);
  box("window-mullion-h", x, y, z - 0.20, 1.08, 0.09, 0.08, gold);
  box("window-sill", x, y - 1.22, z - 0.12, 1.85, 0.18, 0.45, lightStone);
  for (const side of [-1, 1]) {
    box("window-shutter", x + side * 1.12, y, z - 0.10, 0.62, 2.3, 0.07, velvetGreen);
    for (let slat = 0; slat < 5; slat++) {
      box("shutter-slat", x + side * 1.12, y - 0.85 + slat * 0.42, z - 0.15, 0.52, 0.06, 0.03, gold);
    }
  }
}

function makeTree(x: number, z: number, scale = 1, autumn = false): void {
  cylinder("tree-trunk", x, 1.5 * scale, z, 0.55 * scale, 3 * scale, wood);
  const crown = sphere("tree-crown", x, 4 * scale, z, 3.4 * scale, autumn ? autumnLeaf : hedgeMat);
  const upper = sphere("tree-crown-upper", x, 5.4 * scale, z, 2.5 * scale, autumn ? gold : lawn);
  shadows.addShadowCaster(crown);
  swayingCrowns.push(crown, upper);
  circles.push({ x, z, r: 0.55 * scale });
}

function makeHedge(x: number, z: number, sx: number, sz: number): void {
  box("formal-hedge", x, 0.75, z, sx, 1.5, sz, hedgeMat, undefined, true);
  snowCaps.push(box("snow-cap", x, 1.56, z, sx * 0.98, 0.14, sz * 0.98, snowMat));
}

function makeLamp(x: number, z: number): void {
  cylinder("lamp-post", x, 1.8, z, 0.16, 3.6, marble);
  const globe = sphere("lamp-globe", x, 3.85, z, 0.62, lampGlow);
  cone("lamp-cap", x, 4.35, z, 0.9, 0.5, gold);
  snowCaps.push(cone("snow-cap", x, 4.52, z, 0.95, 0.42, snowMat));
  lampMeshes.push(globe);
  circles.push({ x, z, r: 0.35 });
}

function makeFountain(x: number, z: number): void {
  cylinder("fountain-basin", x, 0.35, z, 7, 0.7, lightStone, undefined, 32);
  const water = cylinder("fountain-water", x, 0.73, z, 5.7, 0.08, waterMat, undefined, 32);
  fountainWaters.push(water);
  cylinder("fountain-pedestal", x, 1.45, z, 1.15, 1.5, limestone);
  cylinder("fountain-upper-bowl", x, 2.25, z, 2.8, 0.35, lightStone, undefined, 32);
  cylinder("fountain-finial", x, 2.8, z, 0.45, 0.9, gold);
  sphere("fountain-finial-top", x, 3.35, z, 0.5, gold);
  torus("fountain-rim", x, 0.72, z, 7.0, 0.16, gold).rotation.x = Math.PI / 2;
  torus("fountain-upper-rim", x, 2.44, z, 2.8, 0.10, gold).rotation.x = Math.PI / 2;
  for (let spout = 0; spout < 8; spout++) {
    const a = spout / 8 * Math.PI * 2;
    sphere("fountain-spout", x + Math.cos(a) * 1.35, 2.1, z + Math.sin(a) * 1.35, 0.16, gold);
    const jet = cylinder("water-jet", x + Math.cos(a) * 1.95, 1.55, z + Math.sin(a) * 1.95,
      0.07, 1.5, waterMat, undefined, 8);
    jet.rotation.z = Math.cos(a) * 0.5;
    jet.rotation.x = -Math.sin(a) * 0.5;
    fountainWaters.push(jet);
  }
  for (let lily = 0; lily < 6; lily++) {
    const a = lily / 6 * Math.PI * 2 + 0.4;
    cylinder("lily-pad", x + Math.cos(a) * 2.2, 0.79, z + Math.sin(a) * 2.2, 0.55, 0.04, hedgeMat, undefined, 14);
    sphere("lily-bloom", x + Math.cos(a) * 2.2, 0.90, z + Math.sin(a) * 2.2, 0.18,
      material("lily-pink", new Color3(0.96, 0.72, 0.82)));
  }
  circles.push({ x, z, r: 3.7 });
}

function makeGrounds(): void {
  box("estate-ground", 0, -0.45, 0, 104, 0.8, 104, lawn);
  box("main-gravel-avenue", 0, 0.02, -27, 11, 0.08, 34, pathMat);
  box("front-courtyard", 0, 0.02, -16, 50, 0.08, 13, pathMat);
  box("garden-axis", 0, 0.03, 24, 8, 0.08, 42, pathMat);
  box("garden-cross-axis", 0, 0.03, 23, 50, 0.08, 5, pathMat);

  for (const side of [-1, 1]) {
    for (const z of [12, 23, 34]) {
      makeHedge(side * 15, z, 12, 0.65);
      makeHedge(side * 15, z + 5, 12, 0.65);
      makeHedge(side * 9.5, z + 2.5, 0.65, 5);
      makeHedge(side * 20.5, z + 2.5, 0.65, 5);
    }
  }
  // Rose pergola across the garden axis, sundial, palace terrace.
  for (const side of [-1, 1]) {
    for (const pz of [13.5, 17.5]) {
      cylinder("pergola-post", side * 3.6, 1.7, pz, 0.32, 3.4, lightStone, undefined, 12);
      sphere("pergola-finial", side * 3.6, 3.6, pz, 0.34, gold);
      for (let rose = 0; rose < 6; rose++) {
        sphere("pergola-rose", side * 3.6 + Math.sin(rose * 2.4) * 0.3, 0.7 + rose * 0.48,
          pz + Math.cos(rose * 2.4) * 0.3, 0.20,
          material("rose-red", new Color3(0.72, 0.14, 0.24)));
        sphere("pergola-leaf", side * 3.6 + Math.cos(rose * 1.7) * 0.34, 0.95 + rose * 0.48,
          pz + Math.sin(rose * 1.7) * 0.34, 0.26, hedgeMat);
      }
      circles.push({ x: side * 3.6, z: pz, r: 0.45 });
    }
    box("pergola-beam", side * 3.6, 3.55, 15.5, 0.28, 0.24, 4.8, wood);
  }
  for (let slat = 0; slat < 7; slat++) {
    box("pergola-slat", 0, 3.78, 13.2 + slat * 0.75, 8.2, 0.14, 0.3, woodLight);
  }
  cylinder("sundial-pedestal", 8.5, 0.65, 15.5, 0.8, 1.3, limestone, undefined, 14);
  cylinder("sundial-plate", 8.5, 1.38, 15.5, 1.5, 0.12, gold, undefined, 24);
  const gnomon = cone("sundial-gnomon", 8.5, 1.75, 15.5, 0.5, 0.75, ebonyMat());
  gnomon.scaling.z = 0.18;
  circles.push({ x: 8.5, z: 15.5, r: 0.7 });
  box("palace-terrace", 0, 0.28, 10.5, 26, 0.55, 5.5, pathMat);
  for (let bal = 0; bal < 17; bal++) {
    cylinder("terrace-baluster", -12 + bal * 1.5, 0.95, 13.1, 0.16, 0.8, lightStone, undefined, 8);
  }
  box("terrace-rail", 0, 1.42, 13.1, 25.5, 0.14, 0.3, lightStone);
  for (const side of [-1, 1]) {
    cylinder("terrace-urn", side * 11, 0.95, 12.2, 1.0, 0.85, marble, undefined, 14);
    sphere("terrace-flowers", side * 11, 1.55, 12.2, 0.85,
      material("terrace-bloom", new Color3(0.85, 0.45, 0.55)));
  }
  makeFountain(-15, 22);
  makeFountain(15, 22);
  for (const side of [-1, 1]) {
    for (const bz of [16.5, 27.5]) {
      const bench = new TransformNode("garden-bench", scene);
      bench.position.set(side * 15, 0, bz);
      bench.rotation.y = bz < 22 ? 0 : Math.PI;
      box("bench-seat", 0, 0.55, 0, 2.4, 0.14, 0.65, woodLight, bench);
      box("bench-back", 0, 1.05, -0.32, 2.4, 0.7, 0.1, woodLight, bench);
      for (const dx of [-1.0, 1.0]) {
        box("bench-leg", dx, 0.27, 0, 0.14, 0.55, 0.6, ebonyMat(), bench);
        sphere("bench-finial", dx, 1.48, -0.32, 0.14, gold, bench);
      }
      circles.push({ x: side * 15, z: bz, r: 1.0 });
    }
  }

  // Chess parterre behind the palace: a lawn board the Marquis can survey.
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    box("lawn-chess", -7 + i * 2, 0.045, 34 + j * 2, 1.96, 0.05, 1.96, (i + j) % 2 ? lightStone : velvetGreen);
  }

  // Giant lawn chess pieces: a game at garden scale, mid-position.
  const ivoryPiece = material("chess-ivory", new Color3(0.94, 0.90, 0.80));
  const ebonyPiece = material("chess-ebony", new Color3(0.10, 0.09, 0.11));
  const lawnPiece = (kind: string, x: number, z: number, mat: StandardMaterial, h: number): void => {
    const root = new TransformNode(`lawn-${kind}`, scene);
    root.position.set(x, 0, z);
    cylinder("piece-base", 0, 0.18, 0, 1.25, 0.36, mat, root, 24);
    cylinder("piece-plinth", 0, 0.48, 0, 0.95, 0.28, gold, root, 24);
    cylinder("piece-stem", 0, 0.62 + h * 0.28, 0, 0.62, h * 0.56, mat, root, 20);
    torus("piece-collar", 0, 0.68 + h * 0.52, 0, 0.72, 0.10, gold, root).rotation.x = Math.PI / 2;
    const topY = 0.75 + h * 0.62;
    if (kind === "pawn") {
      sphere("pawn-head", 0, topY + 0.32, 0, 0.78, mat, root);
    } else if (kind === "rook") {
      cylinder("rook-top", 0, topY + 0.30, 0, 0.95, 0.62, mat, root, 20);
      for (let c = 0; c < 4; c++) {
        const a = c / 4 * Math.PI * 2 + Math.PI / 4;
        box("rook-crenel", Math.cos(a) * 0.34, topY + 0.72, Math.sin(a) * 0.34, 0.30, 0.28, 0.30, mat, root);
      }
    } else if (kind === "bishop") {
      const mitre = cone("bishop-mitre", 0, topY + 0.55, 0, 0.85, 1.25, mat, root);
      mitre.rotation.z = 0.12;
      sphere("bishop-ball", 0.08, topY + 1.28, 0, 0.26, gold, root);
    } else if (kind === "knight") {
      const neck = box("knight-neck", 0, topY + 0.42, 0, 0.52, 1.05, 0.72, mat, root);
      neck.rotation.x = -0.28;
      const muzzle = box("knight-muzzle", 0, topY + 0.78, 0.42, 0.44, 0.42, 0.95, mat, root);
      muzzle.rotation.x = 0.35;
      cone("knight-ear", 0, topY + 1.12, -0.18, 0.24, 0.5, mat, root);
      sphere("knight-eye", 0.24, topY + 0.88, 0.28, 0.09, gold, root);
      sphere("knight-eye", -0.24, topY + 0.88, 0.28, 0.09, gold, root);
      for (let mane = 0; mane < 4; mane++) {
        cone("knight-mane", 0, topY + 0.95 - mane * 0.28, -0.42, 0.30, 0.5, gold, root).rotation.x = -0.5;
      }
    } else if (kind === "queen") {
      cone("queen-crown", 0, topY + 0.42, 0, 0.95, 0.9, mat, root);
      for (let c = 0; c < 6; c++) {
        const a = c / 6 * Math.PI * 2;
        sphere("queen-point", Math.cos(a) * 0.38, topY + 0.92, Math.sin(a) * 0.38, 0.17, gold, root);
      }
      sphere("queen-orb", 0, topY + 1.05, 0, 0.30, gold, root);
    } else {
      cylinder("king-crown", 0, topY + 0.34, 0, 0.85, 0.7, mat, root, 20);
      box("king-cross-v", 0, topY + 1.05, 0, 0.16, 0.72, 0.16, gold, root);
      box("king-cross-h", 0, topY + 1.12, 0, 0.48, 0.15, 0.16, gold, root);
    }
    for (const mesh of root.getChildMeshes(false)) shadows.addShadowCaster(mesh);
    circles.push({ x, z, r: 0.85 });
  };
  // A readable mid-game: ivory advances from the palace side.
  const setup: Array<[string, number, number, StandardMaterial, number]> = [
    ["king", -1, 34, ivoryPiece, 2.5], ["queen", 1, 34, ivoryPiece, 2.3],
    ["rook", -7, 34, ivoryPiece, 1.8], ["rook", 7, 34, ivoryPiece, 1.8],
    ["bishop", -3, 36, ivoryPiece, 2.0], ["knight", 3, 38, ivoryPiece, 1.9],
    ["pawn", -5, 38, ivoryPiece, 1.25], ["pawn", -1, 40, ivoryPiece, 1.25],
    ["pawn", 5, 38, ivoryPiece, 1.25],
    ["king", 1, 44, ebonyPiece, 2.5], ["queen", -1, 44, ebonyPiece, 2.3],
    ["rook", -7, 44, ebonyPiece, 1.8], ["rook", 7, 44, ebonyPiece, 1.8],
    ["bishop", 3, 42, ebonyPiece, 2.0], ["knight", -3, 40, ebonyPiece, 1.9],
    ["pawn", 5, 40, ebonyPiece, 1.25], ["pawn", 1, 38, ebonyPiece, 1.25],
    ["pawn", -5, 42, ebonyPiece, 1.25],
  ];
  for (const [kind, x, z, mat, h] of setup) lawnPiece(kind, x, z, mat, h);
  // Gold coordinate markers along the board edge.
  for (let i = 0; i < 8; i++) {
    sphere("board-marker", -7 + i * 2, 0.22, 32.6, 0.34, gold);
    sphere("board-marker", -8.6, 0.22, 34 + i * 2, 0.34, gold);
  }

  let treeIndex = 0;
  for (const x of [-38, -30, 30, 38]) {
    for (const z of [-30, -12, 10, 30, 43]) {
      if (x === 30 && z < 0) continue;
      makeTree(x, z, 1.05 + (treeIndex % 3) * 0.12, treeIndex % 4 === 1);
      treeIndex++;
    }
  }
  for (const x of [-27, -8, 8, 27]) {
    cylinder("statue-plinth", x, 0.8, 5, 1.5, 1.6, lightStone);
    sphere("garden-statue", x, 2.1, 5, 1.1, gold);
    circles.push({ x, z: 5, r: 0.9 });
  }
  for (const x of [-6.5, 6.5]) for (const z of [-36, -26, -16]) makeLamp(x, z);
  for (const x of [-6.5, 6.5]) for (const z of [14, 24, 34]) makeLamp(x, z);
  // Topiary cones and flower rings frame the avenue like a portrait.
  for (const side of [-1, 1]) {
    for (const z of [-38, -30, -22, -14]) {
      cylinder("topiary-pot", side * 8.6, 0.35, z, 0.9, 0.7, autumnLeaf);
      const coneTop = cone("topiary", side * 8.6, 1.85, z, 1.25, 2.6, hedgeMat);
      shadows.addShadowCaster(coneTop);
      sphere("topiary-ball", side * 8.6, 3.35, z, 0.42, gold);
      circles.push({ x: side * 8.6, z, r: 0.65 });
      for (let f = 0; f < 7; f++) {
        const a = f / 7 * Math.PI * 2;
        sphere("avenue-flower", side * 8.6 + Math.cos(a) * 0.85, 0.32, z + Math.sin(a) * 0.85,
          0.20, f % 2 ? flameMat : velvet);
      }
    }
  }

  // Boundary: low stone wall with iron-green hedge, gates on the avenue.
  for (const side of [-1, 1]) {
    box("boundary-wall", side * 31, 0.7, -46, 40, 1.4, 0.7, limestone, undefined, true);
    box("boundary-wall-side", side * 46, 0.7, 0, 0.7, 1.4, 92, limestone, undefined, true);
  }
  box("boundary-wall-back", 0, 0.7, 46, 92, 1.4, 0.7, limestone, undefined, true);
  for (const side of [-1, 1]) {
    cylinder("gate-pillar", side * 6, 1.9, -46, 1.3, 3.8, lightStone);
    sphere("gate-finial", side * 6, 4.15, -46, 0.8, gold);
    box("gate-pillar-cap", side * 6, 3.85, -46, 1.7, 0.28, 1.7, gold);
    // Wrought-iron gate leaves, open in welcome.
    const leaf = new TransformNode("gate-leaf", scene);
    leaf.position.set(side * 5.4, 0, -46);
    leaf.rotation.y = side * -0.65;
    for (let bar = 0; bar < 6; bar++) {
      cylinder("gate-bar", -side * (0.5 + bar * 0.85), 1.55, 0, 0.07, 3.1, ebonyMat(), leaf, 8);
      cone("gate-spear", -side * (0.5 + bar * 0.85), 3.28, 0, 0.14, 0.36, gold, leaf);
    }
    box("gate-rail-top", -side * 2.6, 2.95, 0, 5.4, 0.12, 0.08, ebonyMat(), leaf);
    box("gate-rail-mid", -side * 2.6, 1.55, 0, 5.4, 0.10, 0.08, gold, leaf);
    box("gate-rail-low", -side * 2.6, 0.35, 0, 5.4, 0.12, 0.08, ebonyMat(), leaf);
  }
}

// ---------------------------------------------------------------- palace
const doorPivots: TransformNode[] = [];
let doorOpenAmount = 0;
let doorTarget = 0;

function makeDoors(): void {
  for (const side of [-1, 1]) {
    const pivot = new TransformNode(`door-pivot-${side}`, scene);
    pivot.position.set(side * 1.6, 0, -6.55);
    const leaf = box("palace-door", -side * 0.8, 2.6, 0, 1.6, 5.2, 0.18, wood, pivot);
    box("door-panel", -side * 0.8, 3.6, -0.13, 1.15, 1.7, 0.06, velvet, pivot);
    box("door-panel-low", -side * 0.8, 1.35, -0.13, 1.15, 1.7, 0.06, velvet, pivot);
    sphere("door-knob", -side * 0.22, 2.55, -0.22, 0.2, gold, pivot);
    shadows.addShadowCaster(leaf);
    doorPivots.push(pivot);
  }
  box("door-architrave", 0, 5.45, -6.7, 4.4, 0.55, 0.5, lightStone);
  const arms = plane("coat-of-arms-plane", 0, 7.6, -8.42, 2.6, 2.6, armsMat);
  arms.rotation.y = Math.PI;
}

function makePalace(): void {
  // Hollow main body: salon inside, facade outside. Front wall z=-6.5.
  box("front-wall-west", -8.3, 5, -6.5, 13.4, 10, 0.6, limestone, undefined, true);
  box("front-wall-east", 8.3, 5, -6.5, 13.4, 10, 0.6, limestone, undefined, true);
  box("front-wall-lintel", 0, 7.6, -6.5, 3.2, 4.8, 0.6, limestone);
  box("back-wall", 0, 5, 6.5, 30, 10, 0.6, limestone, undefined, true);
  // Side walls carry door gaps (z -1.9..-0.1) into the two wings.
  for (const side of [-1, 1]) {
    box("side-wall-front", side * 15, 5, -4.35, 0.6, 10, 4.9, limestone, undefined, true);
    box("side-wall-back", side * 15, 5, 3.35, 0.6, 10, 6.9, limestone, undefined, true);
    box("side-wall-lintel", side * 15, 6.7, -1, 0.6, 6.6, 1.8, limestone);
    box("wing-door-frame", side * 15, 3.45, -1, 0.75, 0.3, 2.1, gold);
  }
  // Central avant-corps as a frame, not a block: the door stays passable.
  box("avant-west", -5.4, 5.5, -7.3, 1.4, 11, 1.6, lightStone, undefined, true);
  box("avant-east", 5.4, 5.5, -7.3, 1.4, 11, 1.6, lightStone, undefined, true);
  box("avant-top", 0, 10.2, -7.3, 12.2, 1.8, 1.6, lightStone);
  box("central-pediment", 0, 11.6, -7.3, 13, 1, 2.4, limestone);
  cone("pediment-finial", 0, 12.7, -7.3, 0.7, 1.2, gold);

  // Two hollow two-storey wings: kitchen/dining + bedroom/wardrobe west,
  // diamond/gallery + cabinet/guest east. Floors at y=0 and y=5.
  for (const side of [-1, 1]) {
    const cx = side * 18.5;
    box("wing-front", cx, 5, -4.5, 7, 10, 0.6, limestone, undefined, true);
    box("wing-back", cx, 5, 6.5, 7, 10, 0.6, limestone, undefined, true);
    box("wing-outer", side * 22, 5, 1, 0.6, 10, 11.6, limestone, undefined, true);
    box("wing-floor", cx, 0.06, 1, 6.8, 0.12, 10.8, parquetMat);
    box("wing-slab", cx, 5.05, 1, 6.8, 0.28, 10.8, interiorWall);
    box("wing-ceiling", cx, 9.85, 1, 6.8, 0.3, 10.8, interiorWall);
    // Room partition across the wing (door gap at the wing centre).
    for (const floorY of [0, 5.2]) {
      box("wing-partition-w", cx - 2.1, floorY + 1.35, 0.6, 2.6, 2.7, 0.35, interiorWall, undefined, true);
      box("wing-partition-e", cx + 2.1, floorY + 1.35, 0.6, 2.6, 2.7, 0.35, interiorWall, undefined, true);
      box("wing-partition-lintel", cx, floorY + 3.5, 0.6, 1.7, 0.35, 0.35, interiorWall);
    }
    // Windows both floors, front and outer side; floor band and cornice.
    for (const wy of [2.6, 7.4]) {
      makeWindow(cx - 1.8, wy, -4.85);
      makeWindow(cx + 1.8, wy, -4.85);
    }
    box("wing-band", cx, 5.05, -4.88, 7.3, 0.42, 0.25, lightStone);
    box("wing-cornice", cx, 9.95, -4.88, 7.3, 0.5, 0.3, lightStone);
    box("wing-band-side", side * 22.35, 5.05, 1, 0.25, 0.42, 11.6, lightStone);
    // Chimney and dormers: a house that is lived in, in winter too.
    box("chimney", cx + side * 1.6, 11.6, 3.5, 1.1, 2.4, 1.1, limestone);
    box("chimney-cap", cx + side * 1.6, 12.9, 3.5, 1.4, 0.25, 1.4, roofMat);
    for (const dx of [-1.8, 1.8]) {
      box("dormer", cx + dx, 10.9, -3.6, 1.2, 1.5, 1.0, limestone);
      cone("dormer-roof", cx + dx, 11.95, -3.6, 1.5, 0.8, roofMat);
      box("dormer-window", cx + dx, 10.9, -4.15, 0.7, 1.0, 0.08, windowGlow);
    }
  }
  // Main block floor band: the two storeys read from the avenue.
  snowCaps.push(box("roof-snow-main", 0, 11.52, 0, 31.6, 0.18, 14.6, snowMat));
  snowCaps.push(box("roof-snow-west", -18.5, 11.52, 1, 8.1, 0.18, 12.1, snowMat));
  snowCaps.push(box("roof-snow-east", 18.5, 11.52, 1, 8.1, 0.18, 12.1, snowMat));
  box("main-band", 0, 5.05, -6.88, 30.4, 0.42, 0.25, lightStone);
  box("main-cornice", 0, 9.95, -6.88, 30.4, 0.5, 0.3, lightStone);
  const mainRoof = box("main-roof", 0, 10.7, 0, 31.5, 1.5, 14.5, roofMat);
  box("central-roof", 0, 12.35, -7.1, 13, 0.7, 3.2, darkRoof);
  box("west-roof", -18.5, 10.7, 1, 8, 1.5, 12, roofMat);
  box("east-roof", 18.5, 10.7, 1, 8, 1.5, 12, roofMat);
  shadows.addShadowCaster(mainRoof);
  for (let x = -12; x <= 12; x += 4) sphere("roof-finial", x, 11.7, -6, 0.42, gold);

  for (let x = -12; x <= 12; x += 4) {
    if (x !== 0) makeWindow(x, 3.4, -6.85);
    makeWindow(x, 7.4, -6.85);
  }
  for (const x of [-12, -6, -3.4, 3.4, 6, 12]) makeColumn(x, -9.2, 5.2);
  // Portico entablature and triangular pediment over the central columns.
  box("portico-beam", 0, 5.65, -9.2, 15.5, 0.85, 1.5, lightStone);
  box("portico-frieze", 0, 5.25, -9.95, 15.5, 0.22, 0.1, gold);
  for (const side of [-1, 1]) {
    const slope = box("pediment-slope", side * 3.85, 6.95, -9.2, 8.3, 0.42, 1.7, limestone);
    slope.rotation.z = side * -0.185;
    const slopeTrim = box("pediment-trim", side * 3.85, 6.78, -10.02, 8.3, 0.16, 0.1, gold);
    slopeTrim.rotation.z = side * -0.185;
  }
  box("pediment-apex", 0, 7.72, -9.2, 0.7, 0.5, 1.7, lightStone);
  const crest = plane("pediment-crest", 0, 6.55, -10.02, 1.7, 1.7, armsMat);
  crest.rotation.y = Math.PI;
  for (const x of [-7.4, 7.4]) cone("portico-finial", x, 6.55, -9.2, 0.55, 1.0, gold);
  // Balustrade along the terrace, urns flanking the steps, red runner.
  for (const side of [-1, 1]) {
    box("balustrade-rail", side * 6.9, 1.05, -8.6, 0.18, 0.14, 3.4, lightStone);
    for (let b = 0; b < 7; b++) {
      cylinder("baluster", side * 6.9, 0.6, -10.1 + b * 0.5, 0.13, 0.85, lightStone, undefined, 10);
    }
    cylinder("urn", side * 3.4, 0.55, -12.3, 0.85, 1.1, lightStone, undefined, 16);
    sphere("urn-flowers", side * 3.4, 1.35, -12.3, 0.95, hedgeMat);
    for (let f = 0; f < 7; f++) {
      const a = f / 7 * Math.PI * 2;
      sphere("urn-bloom", side * 3.4 + Math.cos(a) * 0.36, 1.55, -12.3 + Math.sin(a) * 0.36, 0.17,
        material("urn-rose", new Color3(0.72, 0.16, 0.24)));
    }
    circles.push({ x: side * 3.4, z: -12.3, r: 0.6 });
  }
  box("red-runner", 0, 0.16, -10.2, 2.2, 0.05, 5.6, velvet);

  // Shallow terrace steps: a threshold, not an obstacle course.
  for (let i = 0; i < 4; i++) {
    box("palace-step", 0, 0.05 + i * 0.045, -11.6 + i * 0.9, 13 - i * 0.7, 0.1 + i * 0.09, 1.0, lightStone);
  }
  box("terrace", 0, 0.11, -8.6, 15, 0.22, 3.4, lightStone);
  for (const x of [-4.5, 4.5]) {
    cylinder("lantern-post", x, 2, -10.4, 0.18, 4, gold);
    lampMeshes.push(sphere("entrance-lantern", x, 4.2, -10.4, 0.8, lampGlow));
  }
  makeDoors();
}

function makeOrangery(): void {
  box("orangery-floor", 33, 0.12, -14, 17, 0.24, 11, pathMat);
  box("orangery-back", 33, 3.5, -8.8, 17, 7, 0.5, limestone, undefined, true);
  box("orangery-left", 24.8, 3.5, -14, 0.5, 7, 11, limestone, undefined, true);
  box("orangery-right", 41.2, 3.5, -14, 0.5, 7, 11, limestone, undefined, true);
  box("orangery-roof", 33, 7.2, -14, 18, 0.5, 12, roofMat);
  for (let x = 26.5; x <= 39.5; x += 3.25) {
    if (Math.abs(x - 33) > 1.8) box("orangery-window", x, 3.5, -19.3, 2.7, 5.8, 0.12, glass);
    box("orangery-frame", x - 1.55, 3.5, -19.4, 0.14, 6.1, 0.15, gold);
  }
  box("orangery-lintel", 33, 6.6, -19.3, 17, 0.9, 0.3, limestone);
  box("orangery-mullion-h", 33, 3.5, -19.42, 16.6, 0.09, 0.08, gold);
  for (const px of [29.5, 36.5]) {
    cylinder("palm-pot", px, 0.6, -12.5, 1.2, 1.2, autumnLeaf, undefined, 16);
    const trunk = cylinder("palm-trunk", px, 2.6, -12.5, 0.28, 3.2, wood, undefined, 10);
    trunk.rotation.z = px < 33 ? 0.08 : -0.08;
    for (let frond = 0; frond < 7; frond++) {
      const a = frond / 7 * Math.PI * 2;
      const leafMesh = cone("palm-frond", px + Math.cos(a) * 1.15, 4.55, -12.5 + Math.sin(a) * 1.15,
        0.5, 2.6, hedgeMat, undefined);
      leafMesh.rotation.z = Math.cos(a) * 1.15;
      leafMesh.rotation.x = -Math.sin(a) * 1.15;
      swayingCrowns.push(leafMesh);
    }
  }
  addCollider(33, -19.4, 17, 0.4);
  // Citrus trees in terracotta pots, visible through the glass.
  for (const x of [28, 31, 35, 38]) {
    cylinder("citrus-pot", x, 0.55, -15.5, 1.1, 1.1, autumnLeaf);
    cylinder("citrus-trunk", x, 1.7, -15.5, 0.22, 1.4, wood);
    const crown = sphere("citrus-crown", x, 3.0, -15.5, 1.9, hedgeMat);
    swayingCrowns.push(crown);
    for (let i = 0; i < 8; i++) {
      sphere("orange", x + Math.sin(i * 2.4) * 0.8, 2.7 + (i % 3) * 0.35, -15.5 + Math.cos(i * 2.4) * 0.8, 0.22, flameMat);
    }
    circles.push({ x, z: -15.5, r: 0.8 });
  }
}

function makePotager(): void {
  // Kitchen garden: raised beds, herbs, beehives.
  const soil = material("soil", new Color3(0.30, 0.20, 0.13));
  const crops: Array<[number, number, StandardMaterial, number]> = [
    [-38, 2, hedgeMat, 0.34], [-33.5, 2, material("tomato", new Color3(0.75, 0.16, 0.12)), 0.22],
    [-38, 7, material("strawberry", new Color3(0.85, 0.25, 0.35)), 0.18],
    [-33.5, 7, material("basil", new Color3(0.18, 0.48, 0.22)), 0.26],
  ];
  for (const [bx, bz, cropMat, cropR] of crops) {
    box("potager-bed", bx, 0.32, bz, 3.6, 0.55, 3.2, wood);
    box("potager-soil", bx, 0.62, bz, 3.35, 0.12, 2.95, soil);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      sphere("potager-crop", bx - 1.25 + col * 0.83, 0.88, bz - 0.95 + row * 0.95, cropR * 2, hedgeMat);
      sphere("potager-fruit", bx - 1.25 + col * 0.83 + 0.16, 1.02, bz - 0.95 + row * 0.95, cropR, cropMat);
    }
    circles.push({ x: bx, z: bz, r: 2.1 });
  }
  for (const hx of [-41, -39.2]) {
    for (let tier = 0; tier < 3; tier++) {
      cylinder("beehive", hx, 0.45 + tier * 0.52, 11.5, 1.05 - tier * 0.14, 0.5,
        material("hive-straw", new Color3(0.82, 0.68, 0.38)), undefined, 14);
    }
    cone("beehive-roof", hx, 2.15, 11.5, 1.15, 0.6, wood);
    circles.push({ x: hx, z: 11.5, r: 0.8 });
  }
  box("potager-fence-n", -35.75, 0.55, -0.4, 10.5, 1.1, 0.12, woodLight);
  box("potager-fence-s", -35.75, 0.55, 13.4, 10.5, 1.1, 0.12, woodLight);
  for (let post = 0; post < 8; post++) {
    box("potager-post", -40.8 + post * 1.45, 0.75, -0.4, 0.14, 1.5, 0.14, wood);
    box("potager-post", -40.8 + post * 1.45, 0.75, 13.4, 0.14, 1.5, 0.14, wood);
  }
}

function makeServiceYard(): void {
  box("service-yard", -33, 0.02, -16, 18, 0.08, 14, pathMat);
  box("stable-building", -33, 3, -25, 18, 6, 8, limestone, undefined, true);
  box("stable-roof", -33, 6.4, -25, 19, 1, 9, roofMat);
  for (let x = -39; x <= -27; x += 6) box("stable-door", x, 2, -20.85, 3.5, 4, 0.15, wood);
  for (const [x, z] of [[-28, -14], [-26.5, -13], [-27.2, -15.4]] as const) {
    cylinder("barrel", x, 0.55, z, 0.95, 1.1, woodLight);
    torus("barrel-hoop", x, 0.85, z, 0.98, 0.05, marble).rotation.x = Math.PI / 2;
    circles.push({ x, z, r: 0.65 });
  // Dovecote tower, well and a cart in the service yard.
  cylinder("dovecote-tower", -40, 3.4, -12, 2.6, 6.8, lightStone, undefined, 18);
  cone("dovecote-roof", -40, 7.9, -12, 3.4, 2.4, roofMat);
  sphere("dovecote-finial", -40, 9.35, -12, 0.4, gold);
  for (let hole = 0; hole < 12; hole++) {
    const a = hole / 12 * Math.PI * 2;
    box("dovecote-hole", -40 + Math.cos(a) * 1.28, 5.6 + (hole % 2) * 0.7, -12 + Math.sin(a) * 1.28,
      0.34, 0.44, 0.1, ebonyMat()).rotation.y = -a + Math.PI / 2;
  }
  for (let dove = 0; dove < 5; dove++) {
    const a = dove / 5 * Math.PI * 2 + 0.5;
    const dx = -40 + Math.cos(a) * 1.55, dz = -12 + Math.sin(a) * 1.55;
    sphere("dove-body", dx, 6.35, dz, 0.30, porcelain);
    sphere("dove-head", dx + Math.cos(a) * 0.14, 6.55, dz + Math.sin(a) * 0.14, 0.17, porcelain);
    cone("dove-tail", dx - Math.cos(a) * 0.22, 6.32, dz - Math.sin(a) * 0.22, 0.16, 0.3, porcelain)
      .rotation.z = Math.cos(a) * 1.2;
  }
  circles.push({ x: -40, z: -12, r: 1.7 });
  cylinder("well-ring", -27, 0.55, -13, 1.9, 1.1, limestone, undefined, 18);
  cylinder("well-water", -27, 0.95, -13, 1.55, 0.08, waterMat, undefined, 18);
  for (const side of [-1, 1]) box("well-post", -27 + side * 0.95, 1.5, -13, 0.16, 3.0, 0.16, wood);
  const wellRoof = cone("well-roof", -27, 3.55, -13, 2.9, 1.3, roofMat, undefined);
  wellRoof.scaling.z = 0.75;
  cylinder("well-roller", -27, 2.75, -13, 0.22, 1.9, woodLight).rotation.z = Math.PI / 2;
  cylinder("well-rope", -27, 1.95, -13, 0.045, 1.6, wood, undefined, 6);
  cylinder("well-bucket", -27, 1.15, -13, 0.5, 0.55, woodLight, undefined, 12);
  circles.push({ x: -27, z: -13, r: 1.3 });
  const cart = new TransformNode("cart", scene);
  cart.position.set(-33, 0, -10.5);
  cart.rotation.y = 0.5;
  box("cart-bed", 0, 1.05, 0, 3.2, 0.18, 1.7, woodLight, cart);
  for (const side of [-1, 1]) {
    box("cart-side", 0, 1.45, side * 0.8, 3.2, 0.65, 0.1, wood, cart);
    torus("cart-wheel", -0.4, 0.85, side * 0.95, 1.7, 0.12, wood, cart);
    for (let spoke = 0; spoke < 4; spoke++) {
      const sp = box("cart-spoke", -0.4, 0.85, side * 0.95, 0.09, 1.55, 0.07, woodLight, cart);
      sp.rotation.z = spoke * Math.PI / 4;
    }
    cylinder("cart-shaft", 2.3, 0.95, side * 0.55, 0.09, 2.4, wood, cart, 8).rotation.z = Math.PI / 2 - 0.12;
  }
  cylinder("cart-barrel", -0.7, 1.65, 0, 0.95, 1.05, woodLight, cart);
  sphere("cart-sack", 0.8, 1.55, 0.2, 0.95, material("sack", new Color3(0.78, 0.68, 0.5)), cart);
  circles.push({ x: -33, z: -10.5, r: 2.0 });
  }
}

// ---------------------------------------------------------------- interior
const armillaryRings: Mesh[] = [];
let armillarySpin = 0.25;
let armillaryBoost = 0;
const flameMeshes: Mesh[] = [];
let grandDiamond: Mesh | undefined;
let knightPiece: TransformNode;
let knightHome = new Vector3();
let knightMoved = false;
let knightAnim = 1;
let clepsydra: TransformNode;
let clepsydraFlip = 0;
let clepsydraTarget = 0;
let teaSteamOn = true;

function makeBookshelf(x: number, z: number, rotY: number): void {
  const shelf = new TransformNode("bookshelf", scene);
  shelf.position.set(x, 0, z);
  shelf.rotation.y = rotY;
  box("shelf-back", 0, 2.6, 0.28, 4.6, 5.2, 0.18, wood, shelf);
  for (const side of [-1, 1]) box("shelf-side", side * 2.25, 2.6, 0, 0.18, 5.2, 0.75, wood, shelf);
  box("shelf-crown", 0, 5.32, 0, 4.8, 0.28, 0.9, gold, shelf);
  const spineColors = [
    new Color3(0.42, 0.12, 0.16), new Color3(0.10, 0.24, 0.30), new Color3(0.13, 0.32, 0.20),
    new Color3(0.55, 0.38, 0.16), new Color3(0.30, 0.18, 0.38), new Color3(0.62, 0.52, 0.34),
  ];
  const spineMats = spineColors.map((c, i) => material(`book-spine-${i}`, c));
  for (let level = 0; level < 4; level++) {
    const y = 0.55 + level * 1.22;
    box("shelf-board", 0, y - 0.32, 0, 4.5, 0.12, 0.72, woodLight, shelf);
    let bx = -2.05;
    let n = 0;
    while (bx < 1.95) {
      const w = 0.16 + ((level * 7 + n * 3) % 4) * 0.045;
      const h = 0.78 + ((level + n) % 3) * 0.09;
      if ((level * 11 + n) % 13 !== 6) {
        box("book", bx + w / 2, y + h / 2 - 0.26, -0.02, w, h, 0.5, spineMats[(level + n) % spineMats.length], shelf);
      }
      bx += w + 0.025;
      n++;
    }
  }
}

function makeArmchair(x: number, z: number, rotY: number, mat: StandardMaterial): void {
  const chair = new TransformNode("armchair", scene);
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;
  box("chair-seat", 0, 0.62, 0, 1.5, 0.5, 1.35, mat, chair);
  const back = box("chair-back", 0, 1.55, 0.62, 1.5, 1.9, 0.42, mat, chair);
  back.rotation.x = 0.10;
  for (const side of [-1, 1]) {
    const arm = cylinder("chair-arm", side * 0.82, 1.05, 0, 0.42, 1.3, mat, chair);
    arm.rotation.x = Math.PI / 2;
    sphere("chair-arm-front", side * 0.82, 1.05, -0.62, 0.46, mat, chair);
    cylinder("chair-leg", side * 0.6, 0.2, -0.5, 0.14, 0.4, wood, chair);
    cylinder("chair-leg", side * 0.6, 0.2, 0.5, 0.14, 0.4, wood, chair);
  }
  box("chair-cushion", 0, 0.92, -0.08, 1.25, 0.22, 1.1, gold, chair);
  circles.push({ x, z, r: 1.05 });
}

function makeTable(x: number, z: number, radius: number, topMat: StandardMaterial): void {
  cylinder("table-top", x, 1.02, z, radius * 2, 0.12, topMat, undefined, 28);
  cylinder("table-pedestal", x, 0.5, z, 0.32, 1.0, wood);
  cylinder("table-foot", x, 0.08, z, radius * 1.1, 0.16, wood, undefined, 24);
  circles.push({ x, z, r: radius + 0.25 });
}

function makeArmillary(x: number, z: number): void {
  makeTable(x, z, 1.05, marble);
  const root = new TransformNode("armillary", scene);
  root.position.set(x, 1.08, z);
  cylinder("armillary-stand", 0, 0.28, 0, 0.16, 0.56, gold, root);
  cylinder("armillary-base", 0, 0.05, 0, 0.85, 0.1, gold, root);
  const center = new TransformNode("armillary-center", scene);
  center.position.set(0, 1.25, 0);
  center.parent = root;
  sphere("armillary-sun", 0, 0, 0, 0.34, gold, center);
  const ringSpecs: Array<[number, number, number, number]> = [
    [1.9, 0, 0, 0], [1.65, Math.PI / 2, 0, 0.4], [1.4, 0.5, 0.9, 0], [1.15, 1.1, 0.2, 0.8],
  ];
  for (const [d, rx, ry, rz] of ringSpecs) {
    const ring = torus("armillary-ring", 0, 0, 0, d, 0.045, gold, center);
    ring.rotation.set(rx, ry, rz);
    armillaryRings.push(ring);
  }
  // The diamond-star hidden in one ring, from the armillary story.
  const diamond = sphere("armillary-diamond", 0.82, 0.18, 0, 0.16,
    material("diamond", new Color3(0.85, 0.95, 1), new Color3(0.35, 0.45, 0.55)), center);
  diamond.scaling.y = 1.7;
}

function makeChessTable(x: number, z: number): void {
  // A proper cabinet chess set: inlaid board, turned pieces, mid-game.
  box("chess-table", x, 0.92, z, 2.7, 0.16, 2.7, wood, undefined, true);
  box("chess-table-inlay", x, 1.005, z, 2.78, 0.03, 2.78, gold);
  for (const dx of [-1.15, 1.15]) for (const dz of [-1.15, 1.15]) {
    cylinder("chess-leg", x + dx, 0.44, z + dz, 0.18, 0.88, wood);
    sphere("chess-leg-ball", x + dx, 0.10, z + dz, 0.22, gold);
  }
  const ivory = material("chess-ivory-in", new Color3(0.94, 0.90, 0.80));
  const ebony = material("chess-ebony-in", new Color3(0.10, 0.09, 0.11));
  const sq = 0.24;
  const origin = -3.5 * sq;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    box("chess-square", x + origin + i * sq, 1.04, z + origin + j * sq,
      sq * 0.98, 0.05, sq * 0.98, (i + j) % 2 ? ivory : ebony);
  }
  box("chess-frame", x, 1.02, z, 2.12, 0.04, 2.12, woodLight);
  const piece = (kind: string, file: number, rank: number, mat: StandardMaterial): TransformNode => {
    const root = new TransformNode(`in-${kind}`, scene);
    root.position.set(x + origin + file * sq, 1.065, z + origin + rank * sq);
    cylinder("p-base", 0, 0.025, 0, 0.17, 0.05, mat, root, 18);
    cylinder("p-plinth", 0, 0.07, 0, 0.13, 0.04, gold, root, 18);
    const heights: Record<string, number> = { pawn: 0.16, rook: 0.22, bishop: 0.28, knight: 0.26, queen: 0.34, king: 0.38 };
    const h = heights[kind];
    cylinder("p-stem", 0, 0.09 + h / 2, 0, 0.085, h, mat, root, 14);
    torus("p-collar", 0, 0.10 + h * 0.72, 0, 0.10, 0.018, gold, root).rotation.x = Math.PI / 2;
    const top = 0.12 + h;
    if (kind === "pawn") sphere("p-head", 0, top + 0.05, 0, 0.11, mat, root);
    else if (kind === "rook") {
      cylinder("p-top", 0, top + 0.045, 0, 0.14, 0.09, mat, root, 14);
      for (let c = 0; c < 4; c++) {
        const a = c / 4 * Math.PI * 2 + Math.PI / 4;
        box("p-crenel", Math.cos(a) * 0.05, top + 0.115, Math.sin(a) * 0.05, 0.045, 0.05, 0.045, mat, root);
      }
    } else if (kind === "bishop") {
      cone("p-mitre", 0, top + 0.09, 0, 0.12, 0.20, mat, root).rotation.z = 0.14;
      sphere("p-ball", 0.015, top + 0.21, 0, 0.04, gold, root);
    } else if (kind === "queen") {
      cone("p-crown", 0, top + 0.07, 0, 0.14, 0.15, mat, root);
      for (let c = 0; c < 6; c++) {
        const a = c / 6 * Math.PI * 2;
        sphere("p-point", Math.cos(a) * 0.055, top + 0.155, Math.sin(a) * 0.055, 0.026, gold, root);
      }
      sphere("p-orb", 0, top + 0.18, 0, 0.045, gold, root);
    } else if (kind === "king") {
      cylinder("p-crown", 0, top + 0.05, 0, 0.13, 0.10, mat, root, 14);
      box("p-cross-v", 0, top + 0.17, 0, 0.025, 0.13, 0.025, gold, root);
      box("p-cross-h", 0, top + 0.185, 0, 0.08, 0.024, 0.025, gold, root);
    }
    return root;
  };
  // Mid-game, ivory to move — the knight decides it.
  const setup: Array<[string, number, number, StandardMaterial]> = [
    ["king", 4, 0, ivory], ["queen", 3, 1, ivory], ["rook", 0, 0, ivory], ["rook", 7, 1, ivory],
    ["bishop", 2, 2, ivory], ["pawn", 1, 2, ivory], ["pawn", 4, 3, ivory], ["pawn", 6, 2, ivory],
    ["king", 4, 7, ebony], ["queen", 3, 6, ebony], ["rook", 0, 7, ebony], ["rook", 7, 6, ebony],
    ["bishop", 5, 5, ebony], ["pawn", 2, 5, ebony], ["pawn", 4, 4, ebony], ["pawn", 6, 5, ebony],
  ];
  for (const [kind, f, r, mat] of setup) piece(kind, f, r, mat);
  // The knight: the one piece that moves, ivory, on f3.
  knightPiece = new TransformNode("chess-knight", scene);
  knightHome = new Vector3(x + origin + 5 * sq, 1.065, z + origin + 2 * sq);
  knightPiece.position.copyFrom(knightHome);
  knightPiece.rotation.y = Math.PI;
  cylinder("knight-base", 0, 0.025, 0, 0.17, 0.05, ivory, knightPiece, 18);
  cylinder("knight-plinth", 0, 0.07, 0, 0.13, 0.04, gold, knightPiece, 18);
  const neck = box("knight-neck", 0, 0.24, 0.01, 0.10, 0.30, 0.14, ivory, knightPiece);
  neck.rotation.x = 0.32;
  const muzzle = box("knight-muzzle", 0, 0.40, -0.09, 0.09, 0.10, 0.24, ivory, knightPiece);
  muzzle.rotation.x = -0.30;
  cone("knight-ear", -0.035, 0.50, 0.04, 0.045, 0.12, ivory, knightPiece);
  cone("knight-ear", 0.035, 0.50, 0.04, 0.045, 0.12, ivory, knightPiece);
  sphere("knight-eye", -0.05, 0.42, -0.05, 0.02, goldenEye, knightPiece);
  sphere("knight-eye", 0.05, 0.42, -0.05, 0.02, goldenEye, knightPiece);
  for (let mane = 0; mane < 3; mane++) {
    cone("knight-mane", 0, 0.44 - mane * 0.11, 0.09, 0.06, 0.12, gold, knightPiece).rotation.x = -0.5;
  }
  // Captured pieces resting beside the board, and a scoresheet.
  piece("pawn", -1, 3, ebony).position.x = x - 1.18;
  piece("bishop", 8, 4, ivory).position.x = x + 1.18;
  const sheet = box("scoresheet", x + 1.05, 1.03, z - 0.85, 0.42, 0.015, 0.58, porcelain);
  sheet.rotation.y = 0.3;
}

function makeClepsydraAndTea(x: number, z: number): void {
  makeTable(x, z, 0.95, woodLight);
  clepsydra = new TransformNode("clepsydra", scene);
  clepsydra.position.set(x - 0.42, 1.55, z);
  const upper = cone("clepsydra-upper", 0, 0.22, 0, 0.52, 0.55, glass, clepsydra);
  upper.rotation.x = Math.PI;
  cone("clepsydra-lower", 0, -0.22, 0, 0.52, 0.55, glass, clepsydra);
  cone("clepsydra-sand", 0, -0.38, 0, 0.34, 0.26, gold, clepsydra);
  for (const side of [-1, 1]) cylinder("clepsydra-post", side * 0.34, 0, 0, 0.05, 1.05, gold, clepsydra);
  torus("clepsydra-ring", 0, 0, 0, 0.72, 0.04, gold, clepsydra).rotation.x = Math.PI / 2;
  // Earl Grey. The spoon is in the cup from the first frame. Canon.
  const cupX = x + 0.45, cupZ = z + 0.18;
  cylinder("saucer", cupX, 1.11, cupZ, 0.52, 0.05, porcelain);
  cylinder("teacup", cupX, 1.24, cupZ, 0.38, 0.24, porcelain);
  cylinder("tea-surface", cupX, 1.35, cupZ, 0.32, 0.03, teaMat);
  torus("cup-handle", cupX + 0.24, 1.24, cupZ, 0.20, 0.045, porcelain).rotation.y = Math.PI / 2;
  const spoon = box("teaspoon", cupX - 0.05, 1.42, cupZ - 0.05, 0.045, 0.02, 0.42, gold);
  spoon.rotation.set(-0.5, 0.4, 0);
  sphere("spoon-bowl", cupX - 0.13, 1.33, cupZ - 0.16, 0.11, gold).scaling.y = 0.35;
}

function makeFireplace(): void {
  box("fireplace-surround", 14.35, 1.9, 0, 0.9, 3.8, 4.6, marble, undefined, true);
  box("fireplace-opening", 13.95, 1.15, 0, 0.5, 2.3, 2.6, material("soot", new Color3(0.05, 0.04, 0.04)));
  box("mantel", 14.2, 3.95, 0, 1.15, 0.22, 5.0, lightStone);
  for (const dz of [-0.5, 0.1, 0.6]) {
    const log = cylinder("fire-log", 13.85, 0.32, dz, 0.24, 1.5, wood);
    log.rotation.x = Math.PI / 2;
    log.rotation.y = dz;
  }
  for (let i = 0; i < 5; i++) {
    const flame = cone("fire-flame", 13.8, 0.85, -0.7 + i * 0.35, 0.42, 1.15, flameMat);
    flameMeshes.push(flame);
  }
  for (const dz of [-1.7, 1.7]) {
    cylinder("mantel-candle", 14.2, 4.35, dz, 0.11, 0.55, candleMat);
    flameMeshes.push(cone("candle-flame", 14.2, 4.78, dz, 0.11, 0.3, flameMat));
  }
  const painting = plane("mantel-painting", 14.62, 5.6, 0, 3.4, 2.2,
    paintingMat("painting-night", "#1c2a4a", "#101820", true));
  painting.rotation.y = -Math.PI / 2;
  box("painting-frame", 14.68, 5.6, 0, 0.1, 2.45, 3.65, gold);
}

function makePiano(x: number, z: number): void {
  const piano = new TransformNode("piano", scene);
  piano.position.set(x, 0, z);
  piano.rotation.y = -2.2;
  box("piano-body", 0, 1.05, 0, 2.6, 0.42, 3.6, marble, piano);
  const lid = box("piano-lid", 0.35, 1.85, 0.25, 2.5, 0.09, 3.4, marble, piano);
  lid.rotation.z = -0.42;
  box("piano-keys", 0, 1.02, -1.95, 2.2, 0.1, 0.5, porcelain, piano);
  for (const [dx, dz] of [[-1.1, -1.5], [1.1, -1.5], [0.8, 1.5]] as const) {
    cylinder("piano-leg", dx, 0.45, dz, 0.18, 0.9, marble, piano);
  }
  cylinder("piano-candle", -0.8, 1.55, -1.2, 0.1, 0.5, candleMat, piano);
  flameMeshes.push(cone("piano-candle-flame", -0.8, 1.95, -1.2, 0.09, 0.26, flameMat, piano));
  for (let k = 0; k < 21; k++) {
    box("piano-black-key", -1.0 + k * 0.1, 1.10, -2.02, 0.045, 0.05, 0.30, ebonyMat(), piano);
  }
  const sheetMusic = box("sheet-music", 0, 1.62, -1.55, 0.85, 0.62, 0.03, porcelain, piano);
  sheetMusic.rotation.x = -0.35;
  box("music-stand", 0, 1.32, -1.62, 0.95, 0.05, 0.06, gold, piano);
  for (const dx of [-0.18, 0, 0.18]) {
    box("piano-pedal", dx, 0.16, -1.55, 0.09, 0.05, 0.30, gold, piano);
  }
  box("piano-bench", 0, 0.62, -2.75, 1.5, 0.16, 0.5, velvet, piano);
  for (const dx of [-0.62, 0.62]) cylinder("bench-leg", dx, 0.28, -2.75, 0.09, 0.56, wood, piano);
  circles.push({ x, z, r: 2.2 });
}

function makeKitchen(): void {
  // West end of the salon: copper, marble, and the canon tastes.
  const copper = material("copper", new Color3(0.72, 0.38, 0.20));
  box("kitchen-stove", -13.9, 0.75, 2.8, 1.4, 1.5, 3.4, marble, undefined, true);
  box("stove-top", -13.9, 1.55, 2.8, 1.5, 0.1, 3.5, ebonyMat());
  for (const dz of [1.9, 2.8, 3.7]) {
    cylinder("copper-pot", -13.9, 1.85, dz, 0.62, 0.5, copper);
    sphere("pot-lid", -13.9, 2.14, dz, 0.55, gold).scaling.y = 0.45;
    flameMeshes.push(cone("stove-flame", -13.35, 1.68, dz, 0.22, 0.4, flameMat));
  }
  cylinder("stove-pipe", -14.3, 3.6, 2.8, 0.34, 3.6, copper);
  cone("stove-hood", -13.9, 3.3, 2.8, 3.4, 1.8, copper).rotation.x = Math.PI;
  sphere("stove-kettle", -13.9, 1.95, 2.2, 0.62, copper);
  cylinder("kettle-spout", -13.55, 2.05, 2.2, 0.09, 0.5, copper).rotation.z = 0.8;
  // Marble work table with baguette, aged cheese, strawberries, peaches.
  box("kitchen-table-top", -11.6, 1.02, 2.8, 2.6, 0.14, 1.5, lightStone, undefined, true);
  for (const [dx, dz] of [[-1.15, -0.6], [1.15, -0.6], [-1.15, 0.6], [1.15, 0.6]] as const) {
    cylinder("table-leg", -11.6 + dx, 0.5, 2.8 + dz, 0.12, 1.0, wood);
  }
  const baguette = cylinder("baguette", -12.2, 1.22, 2.45, 0.30, 1.5,
    material("baguette-crust", new Color3(0.82, 0.58, 0.30)));
  baguette.rotation.z = Math.PI / 2;
  baguette.rotation.y = 0.4;
  const cheese = cylinder("aged-cheese", -11.1, 1.28, 3.25, 0.85, 0.38,
    material("cheese", new Color3(0.95, 0.78, 0.35)), undefined, 24);
  cheese.rotation.y = 0.6;
  cylinder("fruit-bowl", -10.7, 1.18, 2.35, 0.85, 0.22, porcelain);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    sphere("strawberry", -10.7 + Math.cos(a) * 0.24, 1.36, 2.35 + Math.sin(a) * 0.24, 0.17,
      material("strawberry-red", new Color3(0.82, 0.12, 0.18)));
    sphere("peach", -12.35 + Math.cos(a) * 0.2, 1.24, 3.35 + Math.sin(a) * 0.2, 0.24,
      material("peach-skin", new Color3(0.98, 0.62, 0.42)));
  }
  // Shelves with jars and hanging herbs on the west wall.
  for (const y of [2.6, 3.5]) {
    box("kitchen-shelf", -14.35, y, 2.8, 0.5, 0.09, 3.6, woodLight);
    for (let j = 0; j < 5; j++) {
      cylinder("pantry-jar", -14.35, y + 0.32, 1.45 + j * 0.68, 0.34, 0.55,
        j % 2 ? porcelain : glass);
      cylinder("jar-lid", -14.35, y + 0.64, 1.45 + j * 0.68, 0.36, 0.08, gold);
    }
  }
  for (let hI = 0; hI < 4; hI++) {
    cone("hanging-herbs", -14.2, 4.35, 1.7 + hI * 0.75, 0.42, 0.9, hedgeMat).rotation.x = Math.PI;
  }
  const sign = plane("kitchen-sign", -14.52, 5.6, 2.8, 2.6, 0.8,
    paintingMat("kitchen-sign-mat", "#3a2415", "#1c120a", false));
  sign.rotation.y = Math.PI / 2;
}
function ebonyMat(): StandardMaterial {
  return material("ebony-dark", new Color3(0.08, 0.08, 0.10));
}

function makeDiamondRoom(): void {
  // East back corner: vitrines, velvet rope, one grand diamond turning.
  const diamondMat = material("grand-diamond", new Color3(0.62, 0.78, 0.92), new Color3(0.10, 0.16, 0.24));
  cylinder("diamond-pedestal", 12.2, 0.65, 4.2, 1.05, 1.3, marble, undefined, 24);
  cylinder("pedestal-cap", 12.2, 1.36, 4.2, 1.25, 0.14, gold, undefined, 24);
  grandDiamond = cone("grand-diamond", 12.2, 2.25, 4.2, 1.15, 1.45, diamondMat);
  grandDiamond.rotation.x = Math.PI;
  sphere("diamond-crown", 12.2, 3.02, 4.2, 0.75, diamondMat).scaling.y = 0.55;
  circles.push({ x: 12.2, z: 4.2, r: 0.95 });
  for (const dz of [2.6, 5.4]) {
    box("vitrine-base", 13.9, 0.55, dz, 1.1, 1.1, 1.5, wood, undefined, true);
    box("vitrine-glass", 13.9, 1.55, dz, 1.0, 0.95, 1.4, glass);
    box("vitrine-top", 13.9, 2.08, dz, 1.15, 0.1, 1.55, gold);
    for (let d = 0; d < 3; d++) {
      const gem = cone("vitrine-diamond", 13.9, 1.45, dz - 0.42 + d * 0.42, 0.34, 0.5, diamondMat);
      gem.rotation.x = Math.PI;
    }
  }
  // Velvet rope on gold posts guarding the grand diamond.
  for (const [x, z] of [[10.9, 3.1], [10.9, 5.3], [13.5, 3.1], [13.5, 5.3]] as const) {
    cylinder("rope-post", x, 0.5, z, 0.09, 1.0, gold);
    sphere("rope-post-ball", x, 1.06, z, 0.16, gold);
  }
  for (const z of [3.1, 5.3]) {
    const rope = cylinder("velvet-rope", 12.2, 0.92, z, 0.07, 2.6, velvet);
    rope.rotation.z = Math.PI / 2;
  }
  const glow = new PointLight("diamondGlow", new Vector3(12.2, 3.2, 4.2), scene);
  glow.diffuse = new Color3(0.75, 0.88, 1);
  glow.intensity = 0.9;
  glow.range = 7;
}

function makeInterior(): void {
  const floor = box("salon-floor", 0, 0.06, 0, 29.4, 0.12, 12.4, parquetMat);
  floor.receiveShadows = true;
  box("salon-rug", 0, 0.145, 0.4, 13, 0.05, 7.5, rugMat);
  box("rug-border-n", 0, 0.175, 0.4 - 3.55, 12.6, 0.02, 0.28, gold);
  box("rug-border-s", 0, 0.175, 0.4 + 3.55, 12.6, 0.02, 0.28, gold);
  box("rug-border-w", -6.3, 0.175, 0.4, 0.28, 0.02, 7.1, gold);
  box("rug-border-e", 6.3, 0.175, 0.4, 0.28, 0.02, 7.1, gold);
  const medallion = cylinder("rug-medallion", 0, 0.175, 0.4, 2.6, 0.02, gold, undefined, 32);
  medallion.scaling.z = 0.62;
  for (const px of [-11, -5.5, 5.5, 11]) {
    box("wall-panel", px, 4.1, -6.05, 3.6, 4.6, 0.08, wainscot);
    box("wall-panel-trim-t", px, 6.42, -6.0, 3.7, 0.1, 0.06, gold);
    box("wall-panel-trim-b", px, 1.78, -6.0, 3.7, 0.1, 0.06, gold);
  }
  box("salon-ceiling", 0, 7.6, 0, 29.4, 0.3, 12.4, interiorWall);
  // Inner wall skin + wainscot so the room reads finished from inside.
  box("inner-back", 0, 3.8, 6.14, 29.4, 7.6, 0.12, interiorWall);
  box("inner-west", -14.64, 3.8, 0, 0.12, 7.6, 12.4, interiorWall);
  box("inner-east", 14.64, 3.8, 0, 0.12, 7.6, 12.4, interiorWall);
  box("wainscot-back", 0, 0.75, 6.05, 29.4, 1.5, 0.1, wainscot);
  box("wainscot-west", -14.55, 0.75, 0, 0.1, 1.5, 12.4, wainscot);
  box("wainscot-east", 14.55, 0.75, 0, 0.1, 1.5, 12.4, wainscot);
  box("cornice-back", 0, 7.15, 6.05, 29.4, 0.35, 0.18, gold);

  makeBookshelf(-9.5, 5.55, Math.PI);
  makeBookshelf(-4.7, 5.55, Math.PI);
  makeBookshelf(4.7, 5.55, Math.PI);
  makeBookshelf(9.5, 5.55, Math.PI);
  addCollider(-7.1, 5.55, 9.6, 1.0);
  addCollider(7.1, 5.55, 9.6, 1.0);
  // The window bay between shelves: armillary under the stars.
  makeArmillary(0, 4.3);
  box("bay-window-glass", 0, 3.6, 6.18, 3.4, 5.4, 0.08, windowGlow);
  box("bay-window-frame-v", 0, 3.6, 6.1, 0.14, 5.4, 0.12, gold);
  box("bay-window-frame-h", 0, 3.6, 6.1, 3.4, 0.14, 0.12, gold);

  makeFireplace();
  makeArmchair(10.7, 4.9, Math.PI + 0.3, velvet);
  makeArmchair(14.0, -4.9, 0.3, velvetGreen);
  makeClepsydraAndTea(9.0, 0.8);
  makeChessTable(-7.5, -0.6);
  makeArmchair(-9.0, -0.6, Math.PI / 2, velvet);
  makeArmchair(-6.0, 2.9, -Math.PI / 2, velvetGreen);
  makePiano(-12.2, 3.4);
  // Tea trolley with porcelain service near the armchairs.
  const trolley = new TransformNode("tea-trolley", scene);
  trolley.position.set(4.45, 0, 4.9);
  trolley.rotation.y = -0.4;
  for (const ty of [0.45, 0.95]) box("trolley-shelf", 0, ty, 0, 1.5, 0.07, 0.95, wood, trolley);
  for (const dx of [-0.65, 0.65]) for (const dz of [-0.38, 0.38]) {
    cylinder("trolley-leg", dx, 0.5, dz, 0.06, 1.0, gold, trolley, 8);
    torus("trolley-wheel", dx, 0.14, dz, 0.28, 0.045, gold, trolley);
  }
  sphere("teapot", -0.35, 1.18, 0, 0.42, porcelain, trolley).scaling.y = 0.85;
  cone("teapot-lid", -0.35, 1.42, 0, 0.2, 0.16, gold, trolley);
  cylinder("teapot-spout", -0.62, 1.22, 0, 0.07, 0.34, porcelain, trolley, 8).rotation.z = 0.9;
  torus("teapot-handle", -0.08, 1.2, 0, 0.24, 0.04, gold, trolley).rotation.y = Math.PI / 2;
  for (const cx of [0.25, 0.58]) {
    cylinder("trolley-cup", cx, 1.06, 0.15, 0.2, 0.14, porcelain, trolley, 14);
    cylinder("trolley-saucer", cx, 1.0, 0.15, 0.3, 0.03, gold, trolley, 14);
  }
  cylinder("cake-stand", 0.35, 0.62, -0.1, 0.55, 0.05, gold, trolley, 18);
  cylinder("cake", 0.35, 0.78, -0.1, 0.48, 0.26, material("cake", new Color3(0.92, 0.78, 0.62)), trolley, 18);
  for (let berry = 0; berry < 6; berry++) {
    const a = berry / 6 * Math.PI * 2;
    sphere("cake-berry", 0.35 + Math.cos(a) * 0.16, 0.95, -0.1 + Math.sin(a) * 0.16, 0.09,
      material("berry-red", new Color3(0.72, 0.12, 0.2)), trolley);
  }
  circles.push({ x: 4.2, z: 2.2, r: 0.85 });
  // Harp and violin on a stand in the music salon.
  const harp = new TransformNode("harp", scene);
  harp.position.set(-13.2, 0, 1.8);
  harp.rotation.y = 0.7;
  cylinder("harp-pillar", -0.55, 1.15, 0, 0.14, 2.3, gold, harp, 10);
  box("harp-base", 0, 0.12, 0, 1.5, 0.24, 0.5, wood, harp);
  const harpNeck = box("harp-neck", 0.05, 2.32, 0, 1.45, 0.16, 0.14, gold, harp);
  harpNeck.rotation.z = -0.28;
  const soundboard = box("harp-soundboard", 0.62, 1.05, 0, 0.16, 2.1, 0.42, woodLight, harp);
  soundboard.rotation.z = 0.18;
  for (let str = 0; str < 9; str++) {
    const t = str / 8;
    cylinder("harp-string", -0.45 + t * 0.95, 1.25, 0, 0.018, 2.05 - t * 0.55,
      material("string", new Color3(0.92, 0.88, 0.72)), harp, 4);
  }
  sphere("harp-crown", -0.55, 2.42, 0, 0.24, gold, harp);
  circles.push({ x: -13.2, z: 1.8, r: 0.8 });
  const violinStand = new TransformNode("violin-stand", scene);
  violinStand.position.set(-13.9, 0, -5.2);
  violinStand.rotation.y = -0.5;
  cylinder("stand-pole", 0, 0.75, 0, 0.06, 1.5, ebonyMat(), violinStand, 8);
  for (let leg = 0; leg < 3; leg++) {
    const a = leg / 3 * Math.PI * 2;
    cylinder("stand-leg", Math.cos(a) * 0.3, 0.12, Math.sin(a) * 0.3, 0.045, 0.7, ebonyMat(), violinStand, 6)
      .rotation.z = Math.cos(a) * 0.7;
  }
  const violinBody = sphere("violin-body", 0, 1.55, 0, 0.62,
    material("violin", new Color3(0.55, 0.26, 0.10)), violinStand);
  violinBody.scaling.set(0.85, 1.25, 0.32);
  box("violin-neck", 0, 2.15, 0, 0.09, 0.55, 0.07, ebonyMat(), violinStand);
  sphere("violin-scroll", 0, 2.48, 0, 0.13, wood, violinStand);
  cylinder("violin-bow", 0.42, 1.6, 0.1, 0.025, 1.5, woodLight, violinStand, 6).rotation.z = 0.12;
  circles.push({ x: -13.9, z: -5.2, r: 0.55 });
  // Metronome and music stand in the music salon; reading lamp in library.
  const metro = new TransformNode("metronome", scene);
  metro.position.set(-10.1, 1.32, -4.7);
  cone("metro-body", 0, 0.28, 0, 0.52, 0.58, wood, metro).scaling.z = 0.72;
  box("metro-face", 0, 0.28, -0.17, 0.3, 0.44, 0.03, porcelain, metro);
  const pendulum = box("metro-pendulum", 0, 0.3, -0.2, 0.035, 0.42, 0.02, gold, metro);
  pendulum.rotation.z = 0.32;
  sphere("metro-weight", 0.13, 0.42, -0.2, 0.09, gold, metro);
  const stand = new TransformNode("music-stand", scene);
  stand.position.set(-12.9, 0, -1.6);
  stand.rotation.y = 0.6;
  cylinder("stand-pole2", 0, 0.7, 0, 0.05, 1.4, ebonyMat(), stand, 8);
  const sheet2 = box("stand-sheet", 0, 1.55, 0, 0.85, 0.62, 0.03, porcelain, stand);
  sheet2.rotation.x = -0.42;
  for (let line = 0; line < 4; line++) {
    const staff = box("stand-staff", 0, 1.42 + line * 0.11, -0.035 - line * 0.045, 0.72, 0.018, 0.01, ebonyMat(), stand);
    staff.rotation.x = -0.42;
  }
  circles.push({ x: -12.9, z: -1.6, r: 0.45 });
  const lamp = new TransformNode("reading-lamp", scene);
  lamp.position.set(5.1, 0, 4.9);
  cylinder("lamp-base", 0, 0.06, 0, 0.5, 0.1, gold, lamp, 16);
  cylinder("lamp-pole", 0, 0.85, 0, 0.06, 1.6, gold, lamp, 8);
  cone("lamp-shade", 0, 1.78, 0, 0.78, 0.52, velvet, lamp).rotation.x = Math.PI;
  sphere("lamp-bulb", 0, 1.62, 0, 0.2, lampGlow, lamp);
  circles.push({ x: 5.1, z: 4.9, r: 0.4 });
  // Library reading table at center, pair of armchairs facing it.
  box("reading-table", 7, 0.78, 1.2, 2.6, 0.12, 1.3, wood);
  for (const dx of [-1.15, 1.15]) for (const dz of [-0.5, 0.5])
    box("reading-leg", 7 + dx, 0.38, 1.2 + dz, 0.12, 0.76, 0.12, wood);
  box("open-book", 7, 0.88, 1.2, 0.8, 0.05, 0.55, porcelain).rotation.y = 0.2;
  for (const dx of [-0.8, 0.8]) {
    box("library-armchair", 7 + dx, 0.55, 2.6, 0.95, 1.1, 0.9, velvet);
    box("library-armchair-back", 7 + dx, 1.05, 3.0, 0.95, 1.0, 0.22, velvet);
  }
  circles.push({ x: 7, z: 1.2, r: 1.1 });
  // Enfilade thresholds: gold strips on one axis through all doors.
  for (const dx of [-9.5, -4, 4, 10, -15, 15])
    box("enfilade-threshold", dx, 0.04, -1, 0.5, 0.08, 2.2, gold);
  // Kitchen-dining shared door threshold and vestibule stair.
  box("kitchen-dining-threshold", -18.5, 0.04, 0.6, 2.2, 0.08, 0.5, gold);
  for (let step = 0; step < 10; step++)
    box("vestibule-steps", 3.1, 0.25 + step * 0.5, -2.5 + step * 0.55, 1.4, 0.5, 0.55, woodLight);
  box("vestibule-rail", 2.35, 2.2, -2.0, 0.08, 0.08, 5.6, gold).rotation.x = -0.72;
  // Trophy cabinet and demonstration board in the chess cabinet.
  const trophy = new TransformNode("trophy-cabinet", scene);
  trophy.position.set(-7.2, 0, 5.55); trophy.rotation.y = Math.PI;
  box("trophy-case", 0, 1.5, 0, 2.6, 3.0, 0.55, wood, trophy);
  box("trophy-glass", 0, 1.65, 0.3, 2.35, 2.5, 0.06, glass, trophy).isPickable = false;
  for (const shelfY of [0.75, 1.55, 2.35]) {
    box("trophy-shelf", 0, shelfY, 0.12, 2.35, 0.07, 0.42, woodLight, trophy);
    for (let cup = 0; cup < 3; cup++) {
      const cx = -0.75 + cup * 0.75;
      cylinder("trophy-stem", cx, shelfY + 0.16, 0.12, 0.09, 0.26, gold, trophy, 10);
      cone("trophy-cup", cx, shelfY + 0.48, 0.12, 0.42, 0.42, gold, trophy).rotation.x = Math.PI;
      torus("trophy-rim", cx, shelfY + 0.68, 0.12, 0.42, 0.035, gold, trophy).rotation.x = Math.PI / 2;
    }
  }
  circles.push({ x: -7.2, z: 5.55, r: 1.0 });
  const demo = new TransformNode("demo-board", scene);
  demo.position.set(-5.2, 3.4, 6.02); demo.rotation.y = Math.PI;
  box("demo-frame", 0, 0, 0, 2.5, 2.5, 0.12, wood, demo);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    box("demo-square", -1.05 + i * 0.3, -1.05 + j * 0.3, 0.08, 0.29, 0.29, 0.03,
      (i + j) % 2 ? ebonyMat() : porcelain, demo);
  }
  for (const [px, py, white] of [[0, 0, 1], [7, 0, 1], [4, 0, 1], [2, 2, 1], [5, 3, 0], [4, 7, 0], [0, 7, 0], [7, 7, 0]] as const) {
    cylinder("demo-piece", -1.05 + px * 0.3, -1.05 + py * 0.3, 0.13, 0.2, 0.05,
      white ? porcelain : ebonyMat(), demo, 14).rotation.x = Math.PI / 2;
  }
  // Jeweler's bench in the diamond room: balance scale, loupe, cushions.
  const bench = new TransformNode("jeweler-bench", scene);
  const diamondMat = material("bench-diamond", new Color3(0.82, 0.93, 1), new Color3(0.35, 0.48, 0.62));
  bench.position.set(17.0, 0, 1.7);
  bench.rotation.y = -0.6;
  box("bench-top", 0, 0.95, 0, 2.2, 0.12, 1.0, wood, bench);
  for (const dx of [-0.95, 0.95]) box("bench-leg", dx, 0.45, 0, 0.14, 0.9, 0.85, wood, bench);
  cylinder("scale-post", -0.55, 1.45, 0, 0.07, 0.9, gold, bench, 10);
  box("scale-beam", -0.55, 1.92, 0, 1.15, 0.06, 0.06, gold, bench);
  for (const side of [-1, 1]) {
    cylinder("scale-chain", -0.55 + side * 0.52, 1.72, 0, 0.02, 0.36, gold, bench, 6);
    cylinder("scale-pan", -0.55 + side * 0.52, 1.52, 0, 0.42, 0.06, gold, bench, 16);
  }
  sphere("scale-gem", -1.07, 1.62, 0, 0.16, diamondMat, bench).scaling.y = 1.4;
  cylinder("scale-weight", -0.03, 1.60, 0, 0.14, 0.12, ebonyMat(), bench, 12);
  torus("loupe", 0.45, 1.25, 0.15, 0.42, 0.05, gold, bench).rotation.x = 0.5;
  cylinder("loupe-handle", 0.72, 1.08, 0.28, 0.05, 0.4, wood, bench, 8).rotation.z = 0.8;
  for (let cushion = 0; cushion < 3; cushion++) {
    box("gem-cushion", 0.15 + cushion * 0.42, 1.06, -0.28, 0.36, 0.1, 0.36, velvet, bench);
    sphere("cushion-gem", 0.15 + cushion * 0.42, 1.2, -0.28, 0.13, diamondMat, bench).scaling.y = 1.4;
  }
  circles.push({ x: 17.0, z: 1.7, r: 1.0 });
  // Hanging copper pans, bread oven and the Marquis's own bowl.
  const copperMat = material("copper-pan", new Color3(0.72, 0.38, 0.20));
  cylinder("pan-rail", -20.9, 3.6, 3.0, 0.06, 4.4, gold, undefined, 10).rotation.x = Math.PI / 2;
  for (let pan = 0; pan < 5; pan++) {
    const pz = 1.3 + pan * 0.85;
    cylinder("pan-hook", -20.9, 3.42, pz, 0.03, 0.36, gold, undefined, 6);
    cylinder("copper-pan", -20.9, 2.95, pz, 0.62 - (pan % 2) * 0.12, 0.09, copperMat, undefined, 20)
      .rotation.z = Math.PI / 2;
    box("pan-handle", -20.9, 3.32, pz, 0.05, 0.3, 0.09, ebonyMat());
  }
  box("bread-oven", -20.6, 1.1, 5.3, 1.7, 2.2, 2.0, limestone, undefined, true);
  const ovenMouth = cylinder("oven-mouth", -19.7, 1.15, 5.3, 1.05, 0.18,
    material("oven-dark", new Color3(0.08, 0.05, 0.04), new Color3(0.35, 0.12, 0.02)), undefined, 20);
  ovenMouth.rotation.z = Math.PI / 2;
  torus("oven-arch", -19.68, 1.15, 5.3, 1.12, 0.09, gold).rotation.y = Math.PI / 2;
  for (let loaf = 0; loaf < 3; loaf++) {
    sphere("bread-loaf", -19.45, 0.32, 4.55 + loaf * 0.72, 0.52,
      material("bread", new Color3(0.78, 0.55, 0.30))).scaling.set(1.25, 0.62, 0.8);
  }
  cylinder("marquis-bowl", -17.2, 0.14, 4.9, 0.72, 0.26, porcelain, undefined, 20);
  torus("bowl-rim", -17.2, 0.28, 4.9, 0.72, 0.045, gold).rotation.x = Math.PI / 2;
  cylinder("bowl-milk", -17.2, 0.26, 4.9, 0.6, 0.04,
    material("milk", new Color3(0.97, 0.95, 0.90)), undefined, 20);
  // Writing desk: letters, quill, wax seal — and a telescope.
  const desk = new TransformNode("writing-desk", scene);
  desk.position.set(-3.4, 0, 4.4);
  desk.rotation.y = 0.25;
  box("desk-top", 0, 0.92, 0, 2.4, 0.12, 1.15, wood, desk);
  for (const dx of [-1.05, 1.05]) box("desk-pedestal", dx, 0.45, 0, 0.45, 0.9, 1.0, wood, desk);
  for (const dx of [-1.05, 1.05]) for (let drawer = 0; drawer < 3; drawer++) {
    box("desk-drawer", dx, 0.25 + drawer * 0.28, 0.52, 0.38, 0.2, 0.04, woodLight, desk);
    sphere("drawer-knob", dx, 0.25 + drawer * 0.28, 0.56, 0.07, gold, desk);
  }
  box("letter-paper", -0.25, 1.0, 0.05, 0.85, 0.03, 0.6, porcelain, desk).rotation.y = 0.15;
  cylinder("wax-seal", 0.02, 1.04, 0.22, 0.17, 0.045,
    material("wax", new Color3(0.62, 0.10, 0.14)), desk, 16);
  sphere("seal-stamp", 0.35, 1.08, -0.25, 0.13, gold, desk);
  cylinder("seal-handle", 0.35, 1.22, -0.25, 0.06, 0.22, wood, desk, 10);
  cylinder("inkwell", -0.85, 1.06, -0.3, 0.2, 0.16, ebonyMat(), desk, 14);
  const quill = cone("quill", -0.62, 1.22, -0.12, 0.14, 0.62, porcelain, desk);
  quill.rotation.z = 0.9; quill.scaling.z = 0.25;
  for (let env = 0; env < 3; env++) {
    box("envelope", 0.72, 1.0 + env * 0.035, 0.28, 0.62, 0.03, 0.42, porcelain, desk)
      .rotation.y = env * 0.22 - 0.2;
  }
  circles.push({ x: -3.4, z: 4.4, r: 1.15 });
  const scope = new TransformNode("telescope", scene);
  scope.position.set(2.8, 0, 4.9);
  scope.rotation.y = -0.4;
  for (let leg = 0; leg < 3; leg++) {
    const a = leg / 3 * Math.PI * 2;
    cylinder("scope-leg", Math.cos(a) * 0.42, 0.65, Math.sin(a) * 0.42, 0.06, 1.4, wood, scope, 8)
      .rotation.z = Math.cos(a) * 0.55;
  }
  const tube = cylinder("scope-tube", 0, 1.75, 0, 0.34, 1.9, gold, scope, 18);
  tube.rotation.z = 1.05;
  const tubeEnd = cylinder("scope-eyepiece", -0.82, 1.32, 0, 0.16, 0.4, ebonyMat(), scope, 12);
  tubeEnd.rotation.z = 1.05;
  torus("scope-ring", 0.55, 2.08, 0, 0.37, 0.05, ebonyMat(), scope).rotation.y = Math.PI / 2 - 0.5;
  circles.push({ x: 2.8, z: 4.9, r: 0.8 });
  // Marble statue of the Marquis on the avenue, carriage by the yard.
  const statue = new TransformNode("marquis-statue", scene);
  statue.position.set(7.5, 0, -18);
  statue.rotation.y = -0.5;
  box("statue-plinth", 0, 0.5, 0, 1.7, 1.0, 1.7, limestone, statue);
  box("statue-cap", 0, 1.08, 0, 1.95, 0.18, 1.95, marble, statue);
  cylinder("statue-body", 0, 1.95, 0, 0.85, 1.6, marble, statue, 16).scaling.z = 0.8;
  sphere("statue-head", 0, 3.05, 0, 0.78, marble, statue);
  for (const side of [-1, 1]) {
    cone("statue-ear", side * 0.26, 3.48, 0, 0.3, 0.42, marble, statue);
    cylinder("statue-paw", side * 0.3, 1.45, 0.42, 0.24, 0.75, marble, statue, 10);
  }
  torus("statue-tail", 0.55, 1.5, -0.2, 0.75, 0.13, marble, statue).rotation.y = 0.6;
  sphere("statue-diamond", 0, 2.45, 0.42, 0.2, gold, statue).scaling.y = 1.4;
  circles.push({ x: 7.5, z: -18, r: 1.2 });
  const carriage = new TransformNode("carriage", scene);
  carriage.position.set(-30, 0, -18);
  carriage.rotation.y = 0.35;
  box("carriage-body", 0, 1.55, 0, 3.4, 1.7, 1.9,
    material("carriage-blue", new Color3(0.10, 0.16, 0.42)), carriage);
  box("carriage-roof", 0, 2.52, 0, 3.6, 0.22, 2.05, ebonyMat(), carriage);
  box("carriage-trim", 0, 0.78, 0, 3.5, 0.16, 2.0, gold, carriage);
  for (const side of [-1, 1]) {
    box("carriage-window", -0.7, 1.85, side * 0.97, 1.1, 0.85, 0.06, glass, carriage);
    box("carriage-door", 0.85, 1.45, side * 0.97, 0.95, 1.5, 0.06,
      material("carriage-door", new Color3(0.13, 0.20, 0.50)), carriage);
    sphere("carriage-crest", 0.85, 1.6, side * 1.02, 0.3, gold, carriage).scaling.z = 0.3;
    for (const wx of [-1.25, 1.25]) {
      torus("carriage-wheel", wx, wx < 0 ? 0.62 : 0.85, side * 1.05,
        wx < 0 ? 1.15 : 1.6, 0.09, wood, carriage);
      for (let spoke = 0; spoke < 4; spoke++) {
        const sp = box("wheel-spoke", wx, wx < 0 ? 0.62 : 0.85, side * 1.05,
          wx < 0 ? 1.05 : 1.5, 0.07, 0.07, gold, carriage);
        sp.rotation.z = spoke * Math.PI / 4;
      }
    }
    cylinder("carriage-lamp", 1.85, 1.9, side * 0.85, 0.24, 0.42, gold, carriage, 10);
    sphere("lamp-glow", 1.85, 1.9, side * 0.85, 0.17, material("lamp-glow", new Color3(1, 0.85, 0.5), new Color3(0.7, 0.45, 0.15)), carriage);
  }
  box("driver-bench", 2.15, 1.75, 0, 0.7, 0.18, 1.7, velvet, carriage);
  cylinder("carriage-shaft", 3.1, 1.05, 0, 0.09, 2.4, wood, carriage, 8).rotation.z = Math.PI / 2 - 0.18;
  circles.push({ x: -30, z: -18, r: 2.4 });
  // Winter garden: canary cage, orchids, tea table among citrus.
  const cage = new TransformNode("canary-cage", scene);
  cage.position.set(27.5, 0, -16.5);
  cylinder("cage-stand", 0, 0.8, 0, 0.09, 1.6, gold, cage, 10);
  cylinder("cage-base", 0, 1.65, 0, 1.15, 0.12, gold, cage, 24);
  for (let bar = 0; bar < 14; bar++) {
    const a = bar / 14 * Math.PI * 2;
    cylinder("cage-bar", Math.cos(a) * 0.52, 2.25, Math.sin(a) * 0.52, 0.028, 1.15, gold, cage, 6);
  }
  torus("cage-ring", 0, 2.82, 0, 1.05, 0.04, gold, cage).rotation.x = Math.PI / 2;
  cone("cage-dome", 0, 3.12, 0, 1.0, 0.55, gold, cage);
  sphere("cage-finial", 0, 3.5, 0, 0.16, gold, cage);
  cylinder("cage-perch", 0, 2.15, 0, 0.045, 0.9, wood, cage, 8).rotation.z = Math.PI / 2;
  const canary = sphere("canary", 0.12, 2.32, 0, 0.3,
    material("canary", new Color3(0.98, 0.82, 0.25), new Color3(0.25, 0.18, 0.03)), cage);
  canary.scaling.set(1.15, 0.95, 0.85);
  sphere("canary-head", 0.32, 2.5, 0, 0.2, canary.material as never, cage);
  cone("canary-beak", 0.48, 2.48, 0, 0.09, 0.16,
    material("beak", new Color3(0.85, 0.45, 0.15)), cage).rotation.z = -Math.PI / 2;
  box("canary-tail", -0.18, 2.22, 0, 0.34, 0.05, 0.14,
    material("canary-tail", new Color3(0.90, 0.70, 0.20)), cage).rotation.z = 0.5;
  circles.push({ x: 27.5, z: -16.5, r: 0.7 });
  for (const [ox, oz] of [[30.5, -17.5], [35.5, -17.5], [38.5, -16]] as const) {
    cylinder("orchid-pot", ox, 0.55, oz, 0.62, 1.1, marble, undefined, 14);
    cylinder("orchid-stem", ox, 1.5, oz, 0.045, 1.0, hedgeMat, undefined, 6);
    for (let bloom = 0; bloom < 5; bloom++) {
      sphere("orchid-bloom", ox + Math.sin(bloom * 1.7) * 0.22, 1.75 + bloom * 0.17,
        oz + Math.cos(bloom * 1.7) * 0.22, 0.24,
        material("orchid", new Color3(0.92, 0.55, 0.78)), undefined).scaling.y = 0.55;
    }
    sphere("orchid-leaves", ox, 1.18, oz, 0.55, hedgeMat).scaling.y = 0.5;
  }
  const teaTable = new TransformNode("garden-tea-table", scene);
  teaTable.position.set(33, 0, -15.5);
  cylinder("tea-table-top", 0, 0.92, 0, 1.5, 0.09, marble, teaTable, 24);
  cylinder("tea-table-leg", 0, 0.45, 0, 0.14, 0.9, gold, teaTable, 12);
  sphere("garden-teapot", -0.3, 1.14, 0.1, 0.42, porcelain, teaTable).scaling.y = 0.8;
  cylinder("garden-cup", 0.35, 1.03, -0.2, 0.24, 0.14, porcelain, teaTable, 16);
  for (const side of [-1, 1]) {
    box("garden-chair-seat", side * 1.25, 0.55, 0, 0.65, 0.1, 0.65, velvet, teaTable);
    box("garden-chair-back", side * 1.55, 1.05, 0, 0.1, 1.0, 0.65, velvet, teaTable);
    for (const dz of [-0.25, 0.25]) cylinder("garden-chair-leg", side * 1.25, 0.27, dz, 0.06, 0.55, gold, teaTable, 8);
  }
  circles.push({ x: 33, z: -15.5, r: 1.5 });
  // Library: book cart, manuscript case, fireplace tools.
  const cart = new TransformNode("book-cart", scene);
  cart.position.set(9.25, 0, -4.9);
  cart.rotation.y = 0.4;
  for (const shelfY of [0.45, 1.05]) {
    box("cart-shelf", 0, shelfY, 0, 1.5, 0.08, 0.8, wood, cart);
    for (let book = 0; book < 6; book++) {
      box("cart-book", -0.58 + book * 0.23, shelfY + 0.26, 0, 0.17, 0.44, 0.55,
        material("book-spine", new Color3(0.35 + (book % 3) * 0.22, 0.16 + (book % 2) * 0.2, 0.30)), cart)
        .rotation.z = book === 5 ? -0.18 : 0;
    }
  }
  for (const dx of [-0.7, 0.7]) box("cart-side", dx, 0.8, 0, 0.08, 1.15, 0.8, wood, cart);
  cylinder("cart-handle", 0.95, 1.25, 0, 0.05, 0.8, gold, cart, 8).rotation.x = Math.PI / 2;
  for (const dx of [-0.6, 0.6]) for (const dz of [-0.3, 0.3])
    sphere("cart-wheel", dx, 0.14, dz, 0.26, ebonyMat(), cart);
  circles.push({ x: 6.2, z: -3.4, r: 0.85 });
  const manuscript = new TransformNode("manuscript-case", scene);
  manuscript.position.set(9.3, 0, -4.6);
  manuscript.rotation.y = -0.35;
  box("case-pedestal", 0, 0.55, 0, 1.6, 1.1, 0.9, wood, manuscript);
  const openBook = box("manuscript-book", 0, 1.22, 0, 1.25, 0.09, 0.8, porcelain, manuscript);
  openBook.rotation.x = -0.22;
  box("manuscript-spine", 0, 1.2, 0, 0.07, 0.12, 0.8, velvet, manuscript).rotation.x = -0.22;
  for (let line = 0; line < 4; line++) {
    box("manuscript-line", -0.32, 1.29 - line * 0.015, -0.24 + line * 0.16, 0.45, 0.015, 0.05, ebonyMat(), manuscript);
    box("manuscript-line", 0.32, 1.29 - line * 0.015, -0.24 + line * 0.16, 0.45, 0.015, 0.05, ebonyMat(), manuscript);
  }
  box("case-glass", 0, 1.45, 0, 1.55, 0.75, 0.95, glass, manuscript).isPickable = false;
  box("case-frame", 0, 1.86, 0, 1.65, 0.08, 1.05, gold, manuscript);
  circles.push({ x: 10.6, z: -4.6, r: 0.9 });
  const tools = new TransformNode("fireplace-tools", scene);
  tools.position.set(14.1, 0, -1.2);
  cylinder("tools-stand", 0, 0.65, 0, 0.07, 1.3, ebonyMat(), tools, 10);
  cylinder("tools-base", 0, 0.06, 0, 0.55, 0.1, gold, tools, 18);
  sphere("tools-finial", 0, 1.38, 0, 0.15, gold, tools);
  for (let tool = 0; tool < 3; tool++) {
    const a = tool / 3 * Math.PI * 2;
    cylinder("fire-tool", Math.cos(a) * 0.3, 0.62, Math.sin(a) * 0.3, 0.035, 1.15, ebonyMat(), tools, 6)
      .rotation.z = Math.cos(a) * 0.22;
    sphere("tool-handle", Math.cos(a) * 0.42, 1.22, Math.sin(a) * 0.3, 0.09, gold, tools);
  }
  box("log-basket", 14.0, 0.32, -5.6, 1.1, 0.62, 0.8,
    material("wicker", new Color3(0.62, 0.45, 0.25)), undefined, true);
  for (let log = 0; log < 4; log++) {
    cylinder("basket-log", 13.75 + (log % 2) * 0.5, 0.72, -5.8 + Math.floor(log / 2) * 0.4,
      0.24, 0.95, wood, undefined, 10).rotation.x = Math.PI / 2;
  }
  // Kitchen and diamond room now live in the wings: build, then shift
  // every mesh/collider/light the builders created into place.
  const shiftBuilt = (build: () => void, dx: number, dz: number): void => {
    const meshMark = scene.meshes.length;
    const colliderMark = colliders.length;
    const circleMark = circles.length;
    const lightMark = scene.lights.length;
    build();
    for (const mesh of scene.meshes.slice(meshMark)) {
      if (!mesh.parent) { mesh.position.x += dx; mesh.position.z += dz; }
    }
    for (const c of colliders.slice(colliderMark)) {
      c.minX += dx; c.maxX += dx; c.minZ += dz; c.maxZ += dz;
    }
    for (const c of circles.slice(circleMark)) { c.x += dx; c.z += dz; }
    for (const light of scene.lights.slice(lightMark)) {
      const point = light as PointLight;
      if (point.position) { point.position.x += dx; point.position.z += dz; }
    }
  };
  shiftBuilt(makeKitchen, -6.5, 0.6);
  shiftBuilt(makeDiamondRoom, 6.5, 0);
  // Library ladder leaning on the shelves, a globe, velvet curtains.
  const ladder = new TransformNode("library-ladder", scene);
  ladder.position.set(4.6, 0, 5.55);
  ladder.rotation.x = 0.16;
  for (const side of [-1, 1]) box("ladder-rail", side * 0.42, 2.5, 0, 0.1, 5.0, 0.08, wood, ladder);
  for (let rung = 0; rung < 9; rung++) {
    cylinder("ladder-rung", 0, 0.45 + rung * 0.52, 0, 0.055, 0.84, woodLight, ladder, 10).rotation.z = Math.PI / 2;
  }
  const globeStand = new TransformNode("globe", scene);
  globeStand.position.set(9.25, 0, 4.9);
  cylinder("globe-base", 0, 0.55, 0, 0.75, 1.1, wood, globeStand, 16);
  const globeBall = sphere("globe-ball", 0, 1.75, 0, 1.05,
    material("globe-sea", new Color3(0.16, 0.32, 0.48)), globeStand);
  globeBall.rotation.z = 0.41;
  for (let land = 0; land < 7; land++) {
    const a = land / 7 * Math.PI * 2;
    sphere("globe-land", Math.cos(a) * 0.48, 1.75 + Math.sin(land * 2.3) * 0.3,
      Math.sin(a) * 0.48, 0.30, material("globe-land-mat", new Color3(0.72, 0.60, 0.36)), globeStand);
  }
  torus("globe-meridian", 0, 1.75, 0, 1.12, 0.035, gold, globeStand).rotation.y = 0.6;
  circles.push({ x: 6.9, z: 0.9, r: 0.65 });
  for (const side of [-1, 1]) {
    const curtain = box("velvet-curtain", side * 2.05, 3.7, -6.0, 0.85, 5.6, 0.22, velvet);
    curtain.rotation.z = side * 0.05;
    cylinder("curtain-rod-end", side * 2.6, 6.55, -6.0, 0.16, 0.3, gold).rotation.z = Math.PI / 2;
    torus("curtain-tieback", side * 2.05, 2.1, -5.85, 0.5, 0.05, gold).rotation.x = Math.PI / 2;
  }
  cylinder("curtain-rod", 0, 6.55, -6.0, 0.07, 5.4, gold).rotation.z = Math.PI / 2;
  // Mantel clock between the candles.
  box("mantel-clock", 13.95, 4.62, 0, 0.5, 1.15, 1.0, wood);
  const clockFace = cylinder("clock-face", 13.66, 4.70, 0, 0.78, 0.08, porcelain, undefined, 24);
  clockFace.rotation.z = Math.PI / 2;
  box("clock-hand-h", 13.60, 4.82, 0, 0.03, 0.26, 0.045, ebonyMat());
  const minuteHand = box("clock-hand-m", 13.60, 4.70, 0.16, 0.03, 0.045, 0.34, ebonyMat());
  minuteHand.rotation.x = 0.0;
  cone("clock-finial", 13.95, 5.42, 0, 0.3, 0.45, gold);

  // Long salon sofa facing the fireplace axis.
  const sofa = new TransformNode("sofa", scene);
  sofa.position.set(1.6, 0, 5.1); sofa.rotation.y = Math.PI;
  box("sofa-seat", 0, 0.62, 0, 4.6, 0.55, 1.5, velvetGreen, sofa);
  box("sofa-back", 0, 1.45, 0.72, 4.6, 1.6, 0.4, velvetGreen, sofa);
  for (const side of [-1, 1]) {
    const arm = cylinder("sofa-arm", side * 2.35, 1.05, 0, 0.45, 1.5, velvetGreen, sofa);
    arm.rotation.x = Math.PI / 2;
  }
  for (const dx of [-1.4, 0, 1.4]) box("sofa-cushion", dx, 0.95, -0.1, 1.3, 0.24, 1.2, velvet, sofa);
  addCollider(1.6, 5.1, 5.2, 1.9);

  // Paintings and the house arms inside.
  const p1 = plane("painting-autumn", -14.5, 4.4, 2.6, 3.6, 2.4,
    paintingMat("painting-autumn", "#7a4a22", "#2e2013", false));
  p1.rotation.y = Math.PI / 2;
  box("painting-frame-w", -14.58, 4.4, 2.6, 0.1, 2.65, 3.85, gold);
  const armsIn = plane("arms-inside", 2.6, 5.9, 6.12, 2.2, 2.2, armsMat);
  armsIn.rotation.y = Math.PI;

  // Chandelier: brass ring, candles, crystal drops.
  const chandelier = new TransformNode("chandelier", scene);
  chandelier.position.set(0, 6.1, 0);
  cylinder("chandelier-chain", 0, 0.75, 0, 0.06, 1.5, gold, chandelier);
  torus("chandelier-ring", 0, 0, 0, 2.6, 0.09, gold, chandelier).rotation.x = Math.PI / 2;
  torus("chandelier-ring-small", 0, 0.55, 0, 1.6, 0.07, gold, chandelier).rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const cx = Math.cos(a) * 1.3, cz = Math.sin(a) * 1.3;
    cylinder("chandelier-candle", cx, 0.28, cz, 0.09, 0.5, candleMat, chandelier);
    flameMeshes.push(cone("chandelier-flame", cx, 0.66, cz, 0.1, 0.28, flameMat, chandelier));
    sphere("crystal-drop", Math.cos(a + 0.31) * 1.3, -0.32, Math.sin(a + 0.31) * 1.3, 0.13, glass, chandelier);
  }
  // Vestibule inside the main doors: mirror, console, coat stand, runner.
  box("vestibule-runner", 0, 0.16, -3.2, 2.4, 0.05, 6.2, velvet);
  box("runner-border-l", -1.25, 0.17, -3.2, 0.12, 0.03, 6.2, gold);
  box("runner-border-r", 1.25, 0.17, -3.2, 0.12, 0.03, 6.2, gold);
  const mirror = new TransformNode("vestibule-mirror", scene);
  mirror.position.set(-3.55, 0, -5.7);
  box("mirror-frame", 0, 2.5, 0, 1.7, 3.6, 0.14, gold, mirror);
  box("mirror-glass", 0, 2.5, 0.09, 1.4, 3.3, 0.05,
    material("mirror", new Color3(0.78, 0.86, 0.92), new Color3(0.18, 0.22, 0.26)), mirror);
  sphere("mirror-crest", 0, 4.5, 0, 0.32, gold, mirror).scaling.y = 1.4;
  box("console-table", -3.55, 0.95, -5.15, 1.9, 0.12, 0.65, marble);
  for (const dx of [-0.8, 0.8]) cylinder("console-leg", -3.55 + dx, 0.45, -5.15, 0.08, 0.9, gold, undefined, 10);
  cylinder("console-vase", -3.95, 1.3, -5.15, 0.34, 0.6, porcelain, undefined, 14);
  for (let rose = 0; rose < 5; rose++) {
    sphere("console-rose", -3.95 + Math.sin(rose * 2.2) * 0.2, 1.78 + (rose % 2) * 0.14,
      -5.15 + Math.cos(rose * 2.2) * 0.2, 0.17,
      material("rose-red", new Color3(0.72, 0.14, 0.22)));
  }
  sphere("console-bowl", -3.1, 1.08, -5.15, 0.42, gold).scaling.y = 0.45;
  circles.push({ x: -3.55, z: -5.3, r: 0.8 });
  const coatStand = new TransformNode("coat-stand", scene);
  coatStand.position.set(3.3, 0, -5.2);
  cylinder("coat-pole", 0, 1.1, 0, 0.09, 2.2, wood, coatStand, 10);
  cylinder("coat-base", 0, 0.08, 0, 0.65, 0.14, wood, coatStand, 16);
  for (let hook = 0; hook < 4; hook++) {
    const a = hook / 4 * Math.PI * 2 + 0.4;
    cylinder("coat-hook", Math.cos(a) * 0.3, 2.05, Math.sin(a) * 0.3, 0.045, 0.65, gold, coatStand, 8)
      .rotation.z = Math.cos(a) * 1.1;
  }
  cylinder("top-hat", 0.42, 2.28, 0.1, 0.52, 0.55, ebonyMat(), coatStand, 18);
  cylinder("top-hat-brim", 0.42, 2.02, 0.1, 0.85, 0.05, ebonyMat(), coatStand, 18);
  cone("hanging-cloak", -0.45, 1.45, -0.1, 0.75, 1.5,
    material("cloak-blue", new Color3(0.12, 0.18, 0.45)), coatStand).rotation.x = Math.PI;
  cylinder("umbrella", 0.25, 0.75, 0.42, 0.16, 1.5, velvet, coatStand, 10).rotation.z = 0.16;
  circles.push({ x: 3.3, z: -5.2, r: 0.55 });
  // Gallery paintings: framed landscapes on the partition wall.
  const painting = (x: number, z: number, sky: Color3, kind: string) => {
    const p = new TransformNode("painting", scene);
    p.position.set(x, 0, z); p.rotation.y = Math.PI / 2;
    box("paint-frame", 0, 3.1, 0, 2.5, 1.9, 0.14, gold, p);
    box("paint-canvas", 0, 3.1, 0.09, 2.2, 1.6, 0.05, material("canvas", sky), p);
    if (kind === "mountains") {
      for (const [mx, mh] of [[-0.6, 0.9], [0.1, 1.15], [0.7, 0.8]] as const) {
        cone("paint-peak", mx, 2.75 + mh / 2, 0.14, 0.95, mh,
          material("peak", new Color3(0.35, 0.42, 0.55)), p).scaling.z = 0.12;
        cone("paint-snow", mx, 2.75 + mh - 0.12, 0.15, 0.34, 0.3, porcelain, p).scaling.z = 0.12;
      }
      sphere("paint-sun", 0.78, 3.62, 0.14, 0.34,
        material("paint-sun", new Color3(0.98, 0.8, 0.35), new Color3(0.5, 0.35, 0.1)), p).scaling.z = 0.15;
    } else if (kind === "sea") {
      box("paint-sea", 0, 2.72, 0.13, 2.2, 0.75, 0.04,
        material("paint-sea", new Color3(0.14, 0.38, 0.55)), p);
      box("paint-ship-hull", 0.25, 3.02, 0.16, 0.85, 0.18, 0.05, wood, p);
      cone("paint-sail", 0.25, 3.5, 0.16, 0.7, 0.95, porcelain, p).scaling.z = 0.1;
      sphere("paint-moon", -0.8, 3.66, 0.14, 0.3, porcelain, p).scaling.z = 0.15;
    } else {
      box("paint-table", 0, 2.62, 0.13, 2.2, 0.35, 0.04, wood, p);
      cylinder("paint-vase", -0.35, 3.15, 0.15, 0.42, 0.75, porcelain, p, 12).scaling.z = 0.25;
      for (let f = 0; f < 6; f++) {
        sphere("paint-flower", -0.35 + Math.sin(f * 2.4) * 0.34, 3.68 + (f % 2) * 0.16, 0.16, 0.24,
          material("paint-flower", new Color3(0.85, 0.35, 0.45)), p).scaling.z = 0.2;
      }
      sphere("paint-lemon", 0.55, 2.95, 0.16, 0.3,
        material("lemon", new Color3(0.95, 0.8, 0.2)), p).scaling.z = 0.25;
      sphere("paint-grape", 0.88, 2.92, 0.16, 0.34,
        material("grape", new Color3(0.35, 0.2, 0.5)), p).scaling.z = 0.25;
    }
  };
  painting(15.45, -4.6, new Color3(0.72, 0.82, 0.9), "mountains");
  painting(15.45, -1.9, new Color3(0.25, 0.32, 0.5), "sea");
  painting(15.45, 3.4, new Color3(0.88, 0.8, 0.66), "still");
  // Gallery bench and candelabra pair.
  box("gallery-bench", 18.4, 0.62, -2.4, 0.85, 0.22, 2.6, velvet);
  for (const dz of [-1.05, 1.05]) box("bench-leg", 18.4, 0.28, -2.4 + dz, 0.7, 0.55, 0.16, wood);
  circles.push({ x: 18.4, z: -2.4, r: 0.85 });
  for (const cz of [-4.9, 0.1]) {
    cylinder("candelabra-pole", 16.1, 0.95, cz, 0.09, 1.9, gold, undefined, 10);
    cylinder("candelabra-base", 16.1, 0.08, cz, 0.55, 0.14, gold, undefined, 14);
    for (const dx of [-0.32, 0, 0.32]) {
      cylinder("candelabra-candle", 16.1 + dx, 2.08, cz, 0.09, 0.42, porcelain, undefined, 8);
      sphere("candelabra-flame", 16.1 + dx, 2.38, cz, 0.13,
        material("flame", new Color3(1, 0.72, 0.3), new Color3(0.9, 0.45, 0.1))).scaling.y = 1.7;
    }
    circles.push({ x: 16.1, z: cz, r: 0.4 });
  }
  // Bedroom dressing: rug, slippers, nightstand book and tea, screen.
  const by = 5.2;
  box("bedroom-rug", -18.2, by + 0.06, 3.4, 4.6, 0.05, 3.6,
    material("rug-blue", new Color3(0.16, 0.22, 0.48)));
  box("bedroom-rug-inner", -18.2, by + 0.09, 3.4, 3.9, 0.03, 2.9, velvet);
  for (const dz of [-0.28, 0.28]) {
    const slipper = sphere("slipper", -17.15, by + 0.14, 3.6 + dz, 0.42, velvet);
    slipper.scaling.set(1.5, 0.45, 0.75);
    sphere("slipper-pompom", -16.88, by + 0.26, 3.6 + dz, 0.16, porcelain);
  }
  box("nightstand-book", -20.85, by + 1.02, 2.15, 0.55, 0.1, 0.75,
    material("book-cover", new Color3(0.14, 0.3, 0.22)));
  box("nightstand-pages", -20.85, by + 1.09, 2.15, 0.48, 0.04, 0.68, porcelain);
  cylinder("night-tea-cup", -20.7, by + 1.06, 2.95, 0.26, 0.16, porcelain, undefined, 14);
  cylinder("night-tea", -20.7, by + 1.15, 2.95, 0.22, 0.03,
    material("tea", new Color3(0.55, 0.32, 0.12)), undefined, 14);
  cylinder("night-saucer", -20.7, by + 0.99, 2.95, 0.4, 0.04, porcelain, undefined, 14);
  const screen = new TransformNode("bedroom-screen", scene);
  screen.position.set(-16.2, by, 5.6); screen.rotation.y = 0.5;
  for (let panel = 0; panel < 3; panel++) {
    const px = (panel - 1) * 0.95;
    const pz = panel === 1 ? 0 : 0.28;
    const leaf = box("screen-panel", px, 1.05, pz, 0.92, 2.1, 0.07,
      material("screen-silk", new Color3(0.85, 0.78, 0.62)), screen);
    leaf.rotation.y = (panel - 1) * 0.45;
    box("screen-frame-top", px, 2.12, pz, 0.98, 0.09, 0.1, wood, screen).rotation.y = (panel - 1) * 0.45;
    sphere("screen-bird", px, 1.45, pz + 0.07, 0.3,
      material("screen-bird", new Color3(0.2, 0.45, 0.6)), screen).scaling.z = 0.2;
  }
  box("bed-throw", -18.55, by + 1.06, 3.6, 1.5, 0.12, 2.15,
    material("throw-emerald", new Color3(0.1, 0.42, 0.3)));
  for (const dz of [-0.7, 0, 0.7]) {
    sphere("throw-tassel", -17.78, by + 0.95, 3.6 + dz, 0.13, gold);
  }
  // Dining room: chandelier, epergne, decanter, sideboard silver.
  const chand = new TransformNode("dining-chandelier", scene);
  chand.position.set(-18.5, 1.35, -2.2);
  cylinder("chand-chain", 0, 4.35, 0, 0.05, 1.3, gold, chand, 8);
  for (let seg = 0; seg < 16; seg++) {
    const a = seg / 16 * Math.PI * 2;
    box("chand-ring-seg", Math.cos(a) * 0.92, 3.55, Math.sin(a) * 0.92, 0.42, 0.09, 0.14, gold, chand)
      .rotation.y = -a;
  }
  sphere("chand-orb", 0, 3.25, 0, 0.42, gold, chand);
  for (let arm = 0; arm < 8; arm++) {
    const a = arm / 8 * Math.PI * 2;
    cylinder("chand-candle", Math.cos(a) * 0.92, 3.85, Math.sin(a) * 0.92, 0.09, 0.5, porcelain, chand, 8);
    sphere("chand-flame", Math.cos(a) * 0.92, 4.2, Math.sin(a) * 0.92, 0.14,
      material("flame", new Color3(1, 0.72, 0.3), new Color3(0.9, 0.45, 0.1)), chand).scaling.y = 1.7;
    sphere("chand-crystal", Math.cos(a + 0.39) * 0.92, 3.32, Math.sin(a + 0.39) * 0.92, 0.16,
      material("crystal", new Color3(0.85, 0.92, 1), new Color3(0.25, 0.3, 0.38)), chand).scaling.y = 1.8;
  }
  const silver = material("silver", new Color3(0.82, 0.85, 0.9));
  cylinder("epergne-stem", -18.5, 1.35, -2.2, 0.16, 0.7, silver, undefined, 12);
  sphere("epergne-bowl", -18.5, 1.78, -2.2, 0.95, silver).scaling.y = 0.42;
  for (let fruit = 0; fruit < 7; fruit++) {
    const a = fruit / 7 * Math.PI * 2;
    sphere("epergne-fruit", -18.5 + Math.cos(a) * 0.34, 2.02 + (fruit % 2) * 0.14, -2.2 + Math.sin(a) * 0.34, 0.3,
      material("fruit", fruit % 3 === 0 ? new Color3(0.85, 0.45, 0.15)
        : fruit % 3 === 1 ? new Color3(0.75, 0.15, 0.2) : new Color3(0.55, 0.75, 0.3)));
  }
  sphere("epergne-top", -18.5, 2.32, -2.2, 0.34,
    material("peach", new Color3(0.98, 0.72, 0.5)));
  const decanter = sphere("decanter", -17.55, 1.22, -1.55, 0.5,
    material("wine-glass", new Color3(0.45, 0.1, 0.18)));
  decanter.scaling.y = 0.95;
  cylinder("decanter-neck", -17.55, 1.62, -1.55, 0.14, 0.5,
    material("wine-glass", new Color3(0.45, 0.1, 0.18)), undefined, 10);
  sphere("decanter-stopper", -17.55, 1.94, -1.55, 0.17, silver);
  for (const dz of [-3.6, -0.8]) {
    cylinder("sideboard-candlestick", -21.25, 1.45, dz, 0.1, 0.75, silver, undefined, 10);
    cylinder("sideboard-candle", -21.25, 1.98, dz, 0.09, 0.4, porcelain, undefined, 8);
    sphere("sideboard-flame", -21.25, 2.28, dz, 0.13,
      material("flame", new Color3(1, 0.72, 0.3), new Color3(0.9, 0.45, 0.1))).scaling.y = 1.7;
  }
  sphere("sideboard-tureen", -21.25, 1.28, -2.2, 0.72, silver).scaling.y = 0.62;
  sphere("tureen-lid", -21.25, 1.58, -2.2, 0.5, silver).scaling.y = 0.45;
  sphere("tureen-knob", -21.25, 1.82, -2.2, 0.16, gold);
  // Wardrobe dressing: cheval mirror, hat boxes, shoe rack, valet stand.
  const wy = 5.2;
  const cheval = new TransformNode("cheval-mirror", scene);
  cheval.position.set(-16.3, wy, -4.3); cheval.rotation.y = 0.6;
  box("cheval-frame", 0, 1.35, 0, 1.05, 2.5, 0.12, gold, cheval);
  box("cheval-glass", 0, 1.35, 0.08, 0.85, 2.3, 0.05,
    material("mirror", new Color3(0.78, 0.86, 0.92), new Color3(0.18, 0.22, 0.26)), cheval);
  for (const dx of [-0.62, 0.62]) {
    cylinder("cheval-leg", dx, 0.75, 0, 0.07, 1.5, wood, cheval, 8);
    sphere("cheval-finial", dx, 1.55, 0, 0.14, gold, cheval);
  }
  for (let i = 0; i < 3; i++) {
    cylinder("hat-box", -20.9, wy + 0.35 + i * 0.62, -4.2, 0.95 - i * 0.12, 0.58,
      material("hat-box", [new Color3(0.85, 0.78, 0.62), new Color3(0.16, 0.22, 0.48),
        new Color3(0.32, 0.08, 0.13)][i]), undefined, 18);
    cylinder("hat-box-lid", -20.9, wy + 0.66 + i * 0.62, -4.2, 1.0 - i * 0.12, 0.08, gold, undefined, 18);
  }
  box("shoe-rack", -19.6, wy + 0.35, -4.35, 2.2, 0.1, 0.55, wood);
  box("shoe-rack-low", -19.6, wy + 0.08, -4.35, 2.2, 0.08, 0.55, wood);
  for (let i = 0; i < 4; i++) {
    for (const dz of [-0.14, 0.14]) {
      const shoe = sphere("wardrobe-shoe", -20.35 + i * 0.52, wy + 0.5, -4.35 + dz, 0.34,
        material("shoe", i % 2 ? new Color3(0.1, 0.1, 0.12) : new Color3(0.32, 0.08, 0.13)));
      shoe.scaling.set(1.5, 0.5, 0.7);
      box("shoe-buckle", -20.35 + i * 0.52 + 0.14, wy + 0.58, -4.35 + dz, 0.1, 0.05, 0.14, gold);
    }
  }
  const valet = new TransformNode("valet-stand", scene);
  valet.position.set(-15.9, wy, -1.2); valet.rotation.y = -0.4;
  cylinder("valet-pole", 0, 0.85, 0, 0.07, 1.7, wood, valet, 8);
  cylinder("valet-base", 0, 0.06, 0, 0.55, 0.1, wood, valet, 14);
  box("valet-bar", 0, 1.62, 0, 1.15, 0.08, 0.12, wood, valet);
  cone("valet-kamzol", 0, 1.05, 0.05, 0.95, 1.15,
    material("valet-kamzol", new Color3(0.12, 0.18, 0.45)), valet).rotation.x = Math.PI;
  box("valet-jabot", 0, 1.42, 0.22, 0.3, 0.5, 0.08, porcelain, valet);
  // Cabinet dressing: abacus, coin stacks, estate map, strongbox keys.
  const cy = 5.2;
  const abacus = new TransformNode("abacus", scene);
  abacus.position.set(18.15, cy + 1.02, 2.75); abacus.rotation.y = 0.35;
  box("abacus-frame", 0, 0.32, 0, 0.95, 0.72, 0.07, wood, abacus);
  for (let row = 0; row < 4; row++) {
    cylinder("abacus-rod", 0, 0.12 + row * 0.15, 0.06, 0.025, 0.85, gold, abacus, 6).rotation.z = Math.PI / 2;
    for (let bead = 0; bead < 6; bead++) {
      sphere("abacus-bead", -0.34 + bead * 0.13 + (row % 2) * 0.05, 0.12 + row * 0.15, 0.07, 0.1,
        material("bead", row % 2 ? new Color3(0.72, 0.52, 0.2) : new Color3(0.32, 0.08, 0.13)), abacus);
    }
  }
  for (let stack = 0; stack < 4; stack++) {
    const sx = 19.15 + (stack % 2) * 0.34, sz = 3.95 + Math.floor(stack / 2) * 0.34;
    for (let coin = 0; coin < 5 + stack; coin++) {
      cylinder("coin-stack", sx, cy + 1.04 + coin * 0.045, sz, 0.26, 0.04, gold, undefined, 16);
    }
  }
  const estateMap = new TransformNode("estate-map", scene);
  estateMap.position.set(21.55, cy, 3.4); estateMap.rotation.y = -Math.PI / 2;
  box("map-frame", 0, 2.3, 0, 2.6, 1.9, 0.12, wood, estateMap);
  box("map-parchment", 0, 2.3, 0.08, 2.35, 1.65, 0.05,
    material("parchment", new Color3(0.88, 0.8, 0.62)), estateMap);
  box("map-house", 0, 2.55, 0.12, 1.15, 0.4, 0.04, velvet, estateMap);
  box("map-wing-l", -0.85, 2.5, 0.12, 0.4, 0.3, 0.04, velvet, estateMap);
  box("map-wing-r", 0.85, 2.5, 0.12, 0.4, 0.3, 0.04, velvet, estateMap);
  box("map-avenue", 0, 1.95, 0.12, 0.22, 0.85, 0.04,
    material("map-path", new Color3(0.6, 0.5, 0.35)), estateMap);
  for (const [mx, mz] of [[-0.8, 1.9], [0.8, 1.9], [-0.55, 2.95], [0.55, 2.95]] as const) {
    sphere("map-tree", mx, mz, 0.12, 0.3, hedgeMat, estateMap).scaling.z = 0.2;
  }
  sphere("map-compass", 0.92, 2.95, 0.13, 0.3, gold, estateMap).scaling.z = 0.2;
  const keyRing = torus("key-ring", 18.9, cy + 1.06, 3.15, 0.34, 0.05, gold);
  keyRing.rotation.x = Math.PI / 2;
  for (let key = 0; key < 3; key++) {
    box("cabinet-key", 19.08 + key * 0.09, cy + 1.05, 3.3 + key * 0.05, 0.05, 0.03, 0.34, gold)
      .rotation.y = key * 0.4;
  }
  // Guest room dressing: open trunk, washstand, guest book, towel rail.
  const gy = 5.2;
  const trunk = new TransformNode("guest-trunk", scene);
  trunk.position.set(19.8, gy, -3.9); trunk.rotation.y = -0.25;
  box("trunk-body", 0, 0.42, 0, 1.7, 0.84, 0.95, wood, trunk);
  for (const dx of [-0.55, 0, 0.55]) box("trunk-strap", dx, 0.44, 0, 0.14, 0.88, 0.99, gold, trunk);
  const trunkLid = box("trunk-lid", 0, 1.18, -0.62, 1.7, 0.12, 0.95, wood, trunk);
  trunkLid.rotation.x = -1.15;
  box("trunk-linen", -0.35, 0.92, 0, 0.8, 0.22, 0.7, porcelain, trunk);
  box("trunk-coat", 0.42, 0.95, 0, 0.65, 0.26, 0.65,
    material("guest-coat", new Color3(0.1, 0.42, 0.3)), trunk);
  box("washstand", 21.2, gy + 0.5, -1.4, 0.85, 1.0, 1.15, wood);
  cylinder("wash-basin", 21.2, gy + 1.08, -1.4, 0.72, 0.2, porcelain, undefined, 18);
  cylinder("wash-water", 21.2, gy + 1.17, -1.4, 0.62, 0.04,
    material("wash-water", new Color3(0.45, 0.65, 0.8)), undefined, 18);
  sphere("pitcher", 21.25, gy + 1.32, -2.05, 0.5, porcelain).scaling.y = 1.25;
  cylinder("pitcher-neck", 21.25, gy + 1.72, -2.05, 0.3, 0.3, porcelain, undefined, 14);
  const pitcherHandle = torus("pitcher-handle", 21.55, gy + 1.45, -2.05, 0.42, 0.07, porcelain);
  pitcherHandle.rotation.y = Math.PI / 2;
  cylinder("towel-rail", 20.72, gy + 1.55, -1.4, 0.05, 0.95, gold, undefined, 8).rotation.x = Math.PI / 2;
  box("guest-towel", 20.72, gy + 1.12, -1.4, 0.06, 0.85, 0.62, porcelain);
  box("guest-towel-stripe", 20.68, gy + 0.82, -1.4, 0.05, 0.12, 0.62,
    material("towel-stripe", new Color3(0.16, 0.22, 0.48)));
  box("guest-book-stand", 16.4, gy + 0.55, -4.1, 0.75, 1.1, 0.55, wood);
  const guestBook = box("guest-book", 16.4, gy + 1.16, -4.1, 0.62, 0.09, 0.48,
    material("guest-book", new Color3(0.32, 0.08, 0.13)));
  guestBook.rotation.x = -0.28;
  box("guest-book-pages", 16.4, gy + 1.22, -4.08, 0.54, 0.04, 0.4, porcelain).rotation.x = -0.28;
  cylinder("guest-quill-pot", 16.75, gy + 1.18, -3.85, 0.16, 0.22, gold, undefined, 10);
  box("guest-rug", 18.6, gy + 0.06, -2.2, 3.6, 0.05, 2.8,
    material("guest-rug", new Color3(0.1, 0.42, 0.3)));
  box("guest-rug-inner", 18.6, gy + 0.09, -2.2, 3.0, 0.03, 2.2,
    material("guest-rug-inner", new Color3(0.85, 0.78, 0.62)));
  // Pendulum wall clock in the chess cabinet; cat bed by the kitchen stove.
  const clock = new TransformNode("wall-clock", scene);
  clock.position.set(-8.6, 3.9, 6.05); clock.rotation.y = Math.PI;
  cylinder("clock-face", 0, 0, 0, 1.05, 0.12, porcelain, clock, 24).rotation.x = Math.PI / 2;
  torus("clock-rim", 0, 0, 0.07, 1.05, 0.06, gold, clock);
  box("clock-hand-h", 0.1, 0.12, 0.09, 0.05, 0.34, 0.02, ebonyMat(), clock).rotation.z = -0.7;
  box("clock-hand-m", -0.05, 0.2, 0.09, 0.04, 0.46, 0.02, ebonyMat(), clock).rotation.z = 0.25;
  box("clock-case", 0, -0.95, -0.04, 0.62, 1.15, 0.16, wood, clock);
  cylinder("clock-pendulum", 0, -0.95, 0.06, 0.04, 0.85, gold, clock, 8).rotation.z = 0.14;
  sphere("clock-bob", 0.06, -1.38, 0.06, 0.24, gold, clock).scaling.z = 0.4;
  const catBed = new TransformNode("cat-bed", scene);
  catBed.position.set(-16.3, 0, 5.4);
  cylinder("cat-bed-base", 0, 0.16, 0, 1.5, 0.32, velvet, catBed, 20);
  torus("cat-bed-rim", 0, 0.34, 0, 1.45, 0.18, velvetGreen, catBed).rotation.x = Math.PI / 2;
  cylinder("cat-bed-cushion", 0, 0.34, 0, 1.15, 0.14, porcelain, catBed, 20);
  circles.push({ x: -16.3, z: 5.4, r: 0.85 });
  // Christmas wreath and stockings over the fireplace.
  const wreath = new TransformNode("wreath", scene);
  wreath.position.set(14.55, 3.6, 0);
  wreath.rotation.y = -Math.PI / 2;
  torus("wreath-ring", 0, 0, 0, 1.15, 0.22,
    material("wreath-green", new Color3(0.12, 0.38, 0.2)), wreath);
  for (let berry = 0; berry < 10; berry++) {
    const a = berry / 10 * Math.PI * 2;
    sphere("wreath-berry", Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0.14, 0.11,
      material("berry-red", new Color3(0.72, 0.1, 0.14)), wreath);
  }
  box("wreath-bow-l", -0.16, -0.68, 0.12, 0.34, 0.2, 0.08, velvet, wreath).rotation.z = 0.5;
  box("wreath-bow-r", 0.16, -0.68, 0.12, 0.34, 0.2, 0.08, velvet, wreath).rotation.z = -0.5;
  for (const dz of [-0.9, 0, 0.9]) {
    box("stocking", 14.5, 2.15, dz, 0.1, 0.85, 0.42, velvet);
    box("stocking-cuff", 14.5, 2.62, dz, 0.12, 0.18, 0.48, porcelain);
    box("stocking-toe", 14.5, 1.78, dz + 0.18, 0.1, 0.24, 0.55, velvet);
  }
  // Living portrait: the armillary micro-scene in a gilded frame on the
  // library partition. It wakes only while the broadcast is in the
  // grand salon or library; otherwise it rests as a still poster.
  const portrait = new TransformNode("living-portrait", scene);
  portrait.position.set(-1.1, 0, 6.05); portrait.rotation.y = Math.PI;
  box("portrait-frame", 0, 2.9, 0, 2.25, 3.0, 0.14, gold, portrait);
  box("portrait-frame-inner", 0, 2.9, 0.05, 2.05, 2.8, 0.08, wood, portrait);
  sphere("portrait-crest", 0, 4.55, 0, 0.34, gold, portrait).scaling.y = 1.35;
  const portraitTex = new VideoTexture(
    "living-portrait-video",
    [LIVING_PORTRAIT_VIDEO],
    scene, true, true, Texture.TRILINEAR_SAMPLINGMODE,
    { autoPlay: false, loop: true, muted: true,
      poster: LIVING_PORTRAIT_POSTER },
  );
  portraitTex.vScale = -1;
  const portraitMat = new StandardMaterial("living-portrait-mat", scene);
  portraitMat.diffuseTexture = portraitTex;
  portraitMat.emissiveTexture = portraitTex;
  portraitMat.disableLighting = true;
  portraitMat.specularColor = new Color3(0, 0, 0);
  const portraitPlane = MeshBuilder.CreatePlane(
    "living-portrait-plane", { width: 1.92, height: 2.64 }, scene);
  portraitPlane.position.set(0, 2.9, 0.11);
  portraitPlane.parent = portrait;
  portraitPlane.material = portraitMat;
  portraitPlane.isVisible = false;
  livingPortraitPlane = portraitPlane;
  livingPortraitVideo = portraitTex.video;
  livingPortraitVideo.muted = true;
  livingPortraitVideo.playsInline = true;
  livingPortraitVideo.preload = "auto";
  // Poster plane behind the video plane: the portrait is never a
  // black rectangle, even before the video can play.
  const posterMat = new StandardMaterial("living-portrait-poster-mat", scene);
  const posterTex = new DynamicTexture(
    "living-portrait-poster-tex", { width: 480, height: 640 }, scene, true);
  posterTex.vScale = -1;
  const posterImg = new Image();
  posterImg.onload = () => {
    const ctx = posterTex.getContext() as CanvasRenderingContext2D;
    ctx.drawImage(posterImg, 0, 0, 480, 640);
    posterTex.update();
  };
  posterImg.src = LIVING_PORTRAIT_POSTER;
  posterMat.diffuseTexture = posterTex;
  posterMat.emissiveTexture = posterTex;
  posterMat.disableLighting = true;
  posterMat.backFaceCulling = false;
  portraitMat.backFaceCulling = false;
  const posterPlane = MeshBuilder.CreatePlane(
    "living-portrait-poster", { width: 1.92, height: 2.64 }, scene);
  posterPlane.position.set(0, 2.9, 0.1);
  posterPlane.parent = portrait;
  posterPlane.material = posterMat;
  makeHouseRooms();
}

function makeHouseRooms(): void {
  // Separate rooms per canon + supplement (estate/HOUSE_PROGRAM.md).
  // Main ground floor partitions with doors on the corridor axis z=-1:
  // music | chess | grand salon (double height) | library | Christmas.
  for (const px of [-9.5, -4, 4, 10]) {
    box("room-partition-f", px, 1.35, -4.05, 0.35, 2.7, 4.3, interiorWall, undefined, true);
    box("room-partition-b", px, 1.35, 3.05, 0.35, 2.7, 6.3, interiorWall, undefined, true);
    box("room-door-lintel", px, 3.5, -1, 0.35, 0.35, 1.8, interiorWall);
    box("room-door-frame", px, 3.38, -1, 0.5, 0.24, 2.05, gold);
    const leaf = box("room-door-leaf", px + 0.55, 1.65, -0.05, 0.09, 3.3, 1.55, wood);
    leaf.rotation.y = 0.5;
    sphere("room-door-knob", px + 0.62, 1.6, 0.55, 0.11, gold);
    box("room-plaque", px - 0.24, 2.9, -2.6, 0.06, 0.5, 1.1, gold);
    // Upper partition continues above side rooms (grand salon stays open).
    if (px !== -4 && px !== 4) box("room-partition-upper", px, 7.5, 0, 0.35, 5, 12.4, interiorWall);
  }
  // First-floor slabs over side rooms; grand salon double-height.
  box("slab-west", -9.5, 5.05, 0, 11, 0.28, 12.4, interiorWall);
  box("slab-east", 9.5, 5.05, 0, 11, 0.28, 12.4, interiorWall);
  // Library gallery balcony with balustrade overlooking the grand salon axis.
  box("gallery-balcony", 7, 5.18, 5.35, 6, 0.24, 1.7, wood);
  for (let b = 0; b < 13; b++) cylinder("gallery-baluster", 4.3 + b * 0.45, 5.75, 4.62, 0.09, 0.9, gold, undefined, 8);
  box("gallery-rail", 7, 6.24, 4.62, 6, 0.12, 0.14, wood);
  // Staircases in the north wing rooms (dining west, gallery east).
  for (const side of [-1, 1]) {
    const sx = side * 20.9;
    for (let step = 0; step < 12; step++) {
      box("stair-step", sx, 0.22 + step * 0.42, -3.9 + step * 0.36, 1.7, 0.18, 0.42, woodLight);
    }
    const rail = cylinder("stair-rail", sx - side * 0.8, 3.1, -1.9, 0.07, 6.4, gold, undefined, 8);
    rail.rotation.x = Math.PI / 2 - 0.86;
    for (let post = 0; post < 5; post++) {
      cylinder("stair-post", sx - side * 0.8, 0.9 + post * 1.05, -3.7 + post * 0.9, 0.06, 1.1, gold, undefined, 8);
    }
    addCollider(sx, -1.9, 1.9, 4.6);
  }
  for (const [lx, ly, lz] of [[-18.5, 4.2, 3.4], [-18.5, 4.2, -2.2], [18.5, 4.2, 3.4], [18.5, 4.2, -2.2],
    [-12, 4.4, 0], [-7, 4.4, 0], [7, 4.4, 0], [12.5, 4.4, 0], [-18.5, 9.2, 3.4], [18.5, 9.2, 3.4]] as const) {
    const roomLight = new PointLight("room-light", new Vector3(lx, ly, lz), scene);
    roomLight.diffuse = new Color3(1, 0.85, 0.62);
    roomLight.intensity = 0.3;
    roomLight.range = 11;
  }
  // Dining room (west wing north): table for six, sideboard with porcelain.
  const dining = new TransformNode("dining-room", scene);
  dining.position.set(-18.5, 0, -2.2);
  box("dining-table", 0, 0.95, 0, 3.6, 0.14, 1.7, wood, dining);
  box("dining-cloth", 0, 1.05, 0, 3.3, 0.06, 1.45, porcelain, dining);
  for (const dx of [-1.55, 1.55]) box("dining-leg", dx, 0.45, 0, 0.18, 0.9, 1.4, wood, dining);
  for (let seat = 0; seat < 6; seat++) {
    const sx = -1.25 + (seat % 3) * 1.25, sz = seat < 3 ? -1.25 : 1.25;
    box("dining-chair-seat", sx, 0.58, sz, 0.62, 0.1, 0.62, velvet, dining);
    box("dining-chair-back", sx, 1.1, sz + (sz < 0 ? -0.3 : 0.3), 0.62, 1.05, 0.1, velvet, dining);
    cylinder("dining-plate", sx, 1.12, sz * 0.55, 0.42, 0.04, porcelain, dining, 18);
    cylinder("dining-glass", sx + 0.32, 1.22, sz * 0.55, 0.11, 0.22, glass, dining, 10);
  }
  for (const dx of [-0.7, 0, 0.7]) {
    cylinder("candlestick", dx, 1.28, 0, 0.09, 0.42, gold, dining, 10);
    flameMeshes.push(cone("dining-flame", dx, 1.62, 0, 0.09, 0.24, flameMat, dining));
  }
  sphere("dining-fruit", 0, 1.22, 0.45, 0.5, material("fruit-bowl-mat", new Color3(0.75, 0.35, 0.2)), dining).scaling.y = 0.55;
  circles.push({ x: -18.5, z: -2.2, r: 1.9 });
  box("sideboard", -21.3, 0.85, -2.2, 0.8, 1.7, 3.4, wood, undefined, true);
  for (let plate = 0; plate < 4; plate++) {
    cylinder("sideboard-plate", -21.25, 1.95, -3.4 + plate * 0.8, 0.55, 0.05, porcelain, undefined, 18)
      .rotation.z = Math.PI / 2 - 0.25;
  }
  // Gallery (east wing north): portraits, house arms, pedestals.
  for (let p = 0; p < 3; p++) {
    const pz = -3.6 + p * 1.9;
    const portrait = plane("gallery-portrait", 21.62, 2.9, pz, 1.35, 1.9,
      paintingMat(`gallery-portrait-${p}`, ["#4a3220", "#24304a", "#3a2438"][p], "#171008", p === 1));
    portrait.rotation.y = -Math.PI / 2;
    box("gallery-frame", 21.7, 2.9, pz, 0.1, 2.1, 1.55, gold);
    cylinder("gallery-pedestal", 20.6, 0.6, pz, 0.55, 1.2, marble, undefined, 14);
    sphere("gallery-bust", 20.6, 1.55, pz, 0.52, marble).scaling.y = 1.25;
    cone("gallery-bust-ear", 20.48, 1.92, pz - 0.14, 0.16, 0.3, marble);
    cone("gallery-bust-ear", 20.48, 1.92, pz + 0.14, 0.16, 0.3, marble);
    circles.push({ x: 20.6, z: pz, r: 0.5 });
  }
  const galleryArms = plane("gallery-arms", 18.5, 3.2, -4.12, 1.9, 1.9, armsMat);
  galleryArms.rotation.y = 0;
  // Bedroom (west wing upper south): canopy bed, velvet, silence.
  const bed = new TransformNode("canopy-bed", scene);
  bed.position.set(-19.2, 5.2, 3.6);
  box("bed-base", 0, 0.45, 0, 2.2, 0.7, 3.4, wood, bed);
  box("bed-mattress", 0, 0.95, 0, 2.05, 0.35, 3.25, porcelain, bed);
  box("bed-blanket", 0, 1.08, 0.55, 2.1, 0.22, 2.1, velvet, bed);
  box("bed-pillow", 0, 1.22, -1.25, 1.5, 0.28, 0.7, porcelain, bed);
  for (const dx of [-1.05, 1.05]) for (const dz of [-1.65, 1.65]) {
    cylinder("bed-post", dx, 1.7, dz, 0.11, 3.4, wood, bed, 10);
    sphere("bed-finial", dx, 3.5, dz, 0.17, gold, bed);
  }
  box("bed-canopy", 0, 3.35, 0, 2.35, 0.14, 3.55, velvet, bed);
  box("bed-headboard", 0, 1.7, -1.72, 2.2, 2.2, 0.14, velvet, bed);
  box("nightstand", -17.4, 5.75, 1.9, 0.8, 1.1, 0.8, wood);
  cylinder("nightstand-candle", -17.4, 6.5, 1.9, 0.09, 0.4, candleMat);
  flameMeshes.push(cone("bedroom-flame", -17.4, 6.85, 1.9, 0.09, 0.26, flameMat));
  // Wardrobe (west wing upper north): kamzols in the dossier palette.
  box("wardrobe", -21.2, 7.1, -2.2, 0.9, 3.8, 4.6, wood);
  const palette = [0xe8dcc0, 0xc9a227, 0x1d2f6e, 0x6e1423, 0x141416, 0x0f5c46];
  palette.forEach((hex, i) => {
    const kamzolMat = material(`wardrobe-kamzol-${i}`, Color3.FromHexString("#" + hex.toString(16).padStart(6, "0")));
    cone("wardrobe-kamzol", -20.65, 7.0, -4.0 + i * 0.72, 0.55, 1.9, kamzolMat).rotation.x = Math.PI;
    sphere("wardrobe-button", -20.45, 7.3, -4.0 + i * 0.72, 0.07, gold);
  });
  // Cabinet (east wing upper south): capital works here.
  const cabinetDesk = new TransformNode("cabinet-desk", scene);
  cabinetDesk.position.set(18.6, 5.2, 3.4);
  cabinetDesk.rotation.y = Math.PI;
  box("cabinet-desk-top", 0, 0.92, 0, 2.6, 0.12, 1.2, wood, cabinetDesk);
  for (const dx of [-1.1, 1.1]) box("cabinet-desk-pedestal", dx, 0.45, 0, 0.5, 0.9, 1.05, wood, cabinetDesk);
  for (let paper = 0; paper < 4; paper++) {
    box("ledger-paper", -0.6 + paper * 0.38, 1.0 + paper * 0.02, 0.1, 0.55, 0.03, 0.75, porcelain, cabinetDesk)
      .rotation.y = paper * 0.18 - 0.25;
  }
  for (let coin = 0; coin < 7; coin++) {
    cylinder("gold-coin", 0.75 + (coin % 3) * 0.22, 1.02 + Math.floor(coin / 3) * 0.05,
      -0.25 + (coin % 2) * 0.25, 0.18, 0.04, gold, cabinetDesk, 14);
  }
  box("strongbox", 20.9, 5.75, 5.3, 1.2, 1.1, 0.9, ebonyMat());
  torus("strongbox-ring", 20.28, 5.85, 5.3, 0.34, 0.05, gold).rotation.y = Math.PI / 2;
  // Guest room (east wing upper north): guests sleep not in the salon.
  box("guest-bed", 19.6, 5.75, -2.6, 1.8, 0.9, 3.0, wood);
  box("guest-mattress", 19.6, 6.35, -2.6, 1.65, 0.3, 2.85, porcelain);
  box("guest-blanket", 19.6, 6.48, -2.0, 1.7, 0.2, 1.7, velvetGreen);
  box("guest-pillow", 19.6, 6.6, -3.7, 1.2, 0.26, 0.6, porcelain);
  box("guest-trunk", 17.2, 5.6, -3.8, 1.3, 0.8, 0.75, wood);
  box("guest-trunk-band", 17.2, 5.62, -3.8, 1.34, 0.84, 0.14, gold);
}

// ---------------------------------------------------------------- the Marquis
const marquis = new TransformNode("marquis", scene);
marquis.scaling.setAll(0.85); // smaller in grand rooms: more air around him
const marquisParts: { legL?: TransformNode; legR?: TransformNode; armL?: TransformNode; armR?: TransformNode; tail?: TransformNode; head?: TransformNode; eyes?: Mesh[]; ears?: Mesh[]; tailSegs?: Mesh[] } = {};

function makeMarquis(): void {
  // Bipedal baroque aristocrat, ~1.45 m. Faces +Z.
  const hips = sphere("marquis-hips", 0, 0.62, 0, 0.62, blackFur, marquis);
  hips.scaling.set(1, 0.85, 0.9);
  const torso = sphere("marquis-torso", 0, 1.02, 0, 0.78, kamzol, marquis);
  torso.scaling.set(1, 1.12, 0.88);
  const chest = sphere("marquis-chest", 0, 1.06, 0.24, 0.52, whiteFur, marquis);
  chest.scaling.set(0.72, 1.05, 0.55);
  // Gold trim, buttons, cravat, sash.
  torus("kamzol-trim", 0, 0.78, 0, 0.68, 0.045, gold, marquis).rotation.x = Math.PI / 2;
  for (let i = 0; i < 3; i++) sphere("kamzol-button", 0.17, 1.22 - i * 0.22, 0.36, 0.07, gold, marquis);
  const cravat = cone("cravat", 0, 1.38, 0.26, 0.34, 0.42, whiteFur, marquis);
  cravat.rotation.x = Math.PI;
  sphere("diamond-brooch", 0, 1.42, 0.40, 0.11,
    material("brooch", new Color3(0.85, 0.95, 1), new Color3(0.3, 0.4, 0.5)), marquis).scaling.y = 1.6;
  const sash = torus("sash", 0, 1.05, 0, 0.72, 0.09, velvetGreen, marquis);
  sash.rotation.set(Math.PI / 2, 0, 0.5);
  // Coat tails and a gold watch chain: one precise gesture, well dressed.
  for (const side of [-1, 1]) {
    const tailCoat = box("coat-tail", side * 0.18, 0.52, -0.34, 0.30, 0.62, 0.07, kamzol, marquis);
    tailCoat.rotation.x = 0.22;
    tailCoat.rotation.z = side * 0.08;
  }
  const chain = torus("watch-chain", 0.10, 1.02, 0.38, 0.20, 0.018, gold, marquis);
  chain.rotation.set(0.35, 0.2, 0.5);
  sphere("pocket-watch", 0.24, 0.88, 0.40, 0.10, gold, marquis).scaling.z = 0.45;

  const head = new TransformNode("marquis-head", scene);
  head.position.set(0, 1.62, 0);
  head.parent = marquis;
  marquisParts.head = head;
  const skull = sphere("marquis-skull", 0, 0.08, 0, 0.62, blackFur, head);
  skull.scaling.set(1, 0.92, 0.95);
  const muzzle = sphere("marquis-muzzle", 0, -0.04, 0.24, 0.36, whiteFur, head);
  muzzle.scaling.set(1.05, 0.72, 0.8);
  // White blaze up the face — the canonical marking.
  const blaze = sphere("marquis-blaze", 0, 0.16, 0.26, 0.20, whiteFur, head);
  blaze.scaling.set(0.55, 1.5, 0.5);
  cone("marquis-nose", 0, 0.02, 0.42, 0.11, 0.09, pink, head).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    (marquisParts.eyes ??= []).push(sphere("marquis-eye", side * 0.15, 0.16, 0.27, 0.145, goldenEye, head));
    const pupil = sphere("marquis-pupil", side * 0.15, 0.16, 0.335, 0.055, blackFur, head);
    pupil.scaling.set(0.45, 1.25, 0.4);
    const ear = cone("marquis-ear", side * 0.20, 0.48, -0.02, 0.26, 0.42, blackFur, head);
    (marquisParts.ears ??= []).push(ear);
    ear.rotation.z = -side * 0.18;
    const inner = cone("marquis-ear-inner", side * 0.20, 0.46, 0.045, 0.15, 0.30, pink, head);
    inner.rotation.z = -side * 0.18;
    // Whiskers.
    for (let i = 0; i < 3; i++) {
      const w = cylinder("whisker", side * 0.34, -0.02 + i * 0.05, 0.34, 0.012, 0.5, whiteFur, head);
      w.rotation.z = side * (Math.PI / 2 - 0.12 + i * 0.14);
      w.rotation.y = side * 0.35;
    }
  }

  const makeArm = (side: number): TransformNode => {
    const arm = new TransformNode(`marquis-arm-${side}`, scene);
    arm.position.set(side * 0.42, 1.28, 0);
    arm.parent = marquis;
    const sleeve = cylinder("kamzol-sleeve", side * 0.07, -0.24, 0, 0.24, 0.52, kamzol, arm);
    sleeve.rotation.z = side * 0.22;
    cylinder("cuff-gold-band", side * 0.12, -0.44, 0, 0.28, 0.07, gold, arm);
    cylinder("cuff", side * 0.13, -0.53, 0, 0.30, 0.15, whiteFur, arm);
    const paw = sphere("paw", side * 0.15, -0.68, 0.03, 0.23, whiteFur, arm);
    paw.scaling.set(0.9, 1.05, 1.1);
    for (let tI = -1; tI <= 1; tI++) {
      sphere("paw-toe", side * 0.15 + tI * 0.07, -0.76, 0.12, 0.075, whiteFur, arm);
    }
    if (side === 1) {
      const ring = torus("family-ring", side * 0.15, -0.70, 0.13, 0.085, 0.02, gold, arm);
      ring.rotation.x = Math.PI / 2.4;
      sphere("ring-emerald", side * 0.15, -0.65, 0.18, 0.05, velvetGreen, arm);
    }
    return arm;
  };
  // Monocle on the right eye, gold rim.
  const monocle = torus("monocle", 0.15, 0.16, 0.345, 0.105, 0.014, gold, head);
  monocle.rotation.x = 0.08;
  marquisParts.armL = makeArm(-1);
  marquisParts.armR = makeArm(1);

  const makeLeg = (side: number): TransformNode => {
    const leg = new TransformNode(`marquis-leg-${side}`, scene);
    leg.position.set(side * 0.19, 0.58, 0);
    leg.parent = marquis;
    cylinder("marquis-thigh", 0, -0.18, 0, 0.27, 0.40, blackFur, leg);
    cylinder("silk-stocking", 0, -0.42, 0, 0.20, 0.22, whiteFur, leg);
    const foot = sphere("marquis-shoe", 0, -0.53, 0.10, 0.27, marble, leg);
    foot.scaling.set(0.82, 0.52, 1.45);
    box("shoe-buckle", 0, -0.47, 0.24, 0.11, 0.05, 0.04, gold, leg);
    return leg;
  };
  marquisParts.legL = makeLeg(-1);
  marquisParts.legR = makeLeg(1);

  // Tail: a chain of segments with a white tip, animated in the loop.
  const tail = new TransformNode("marquis-tail", scene);
  tail.position.set(0, 0.72, -0.30);
  tail.parent = marquis;
  marquisParts.tail = tail;
  for (let i = 0; i < 8; i++) {
    const seg = sphere("tail-segment", 0, 0.10 + i * 0.13, -0.10 - i * 0.085,
      0.20 - i * 0.013, i >= 6 ? whiteFur : blackFur, tail);
    seg.scaling.y = 1.25;
    (marquisParts.tailSegs ??= []).push(seg);
  }
  // --- Refinement pass: face, lace, epaulettes, waistcoat ---
  for (const side of [-1, 1]) {
    const cheek = cone("cheek-tuft", side * 0.30, -0.02, 0.10, 0.20, 0.34, blackFur, head);
    cheek.rotation.z = side * 1.25;
    const brow = sphere("brow", side * 0.15, 0.27, 0.26, 0.13, blackFur, head);
    brow.scaling.set(1.25, 0.42, 0.6);
    sphere("eye-highlight", side * 0.12, 0.20, 0.345, 0.035,
      material("eye-glint", new Color3(1, 1, 1), new Color3(0.9, 0.9, 0.9)), head);
    const tuft = cone("ear-tuft", side * 0.24, 0.72, -0.02, 0.07, 0.22, blackFur, head);
    tuft.rotation.z = -side * 0.3;
    const epaulette = cylinder("epaulette", side * 0.43, 1.33, 0, 0.25, 0.06, gold, marquis);
    epaulette.rotation.z = side * 0.25;
    for (let f = 0; f < 5; f++) {
      cylinder("epaulette-fringe", side * (0.52 + f * 0.015), 1.24, -0.12 + f * 0.06, 0.025, 0.16, gold, marquis);
    }
    sphere("waistcoat-button", side * 0.17, 1.22, 0.36, 0.07, gold, marquis);
  }
  for (const side of [-1, 1]) {
    for (let d = 0; d < 3; d++) {
      sphere("whisker-pad-dot", side * (0.08 + d * 0.055), -0.03 - (d % 2) * 0.03, 0.415, 0.018, marble, head);
    }
    // Gold vine embroidery down the kamzol front.
    for (let v = 0; v < 5; v++) {
      sphere("embroidery", side * (0.26 + Math.sin(v * 1.4) * 0.035), 1.28 - v * 0.16, 0.335, 0.032, gold, marquis);
    }
    for (let sc = 0; sc < 6; sc++) {
      const a = sc / 6 * Math.PI * 2;
      sphere("cuff-scallop", side * 0.55 + Math.cos(a) * 0.13, 0.72 + Math.sin(a) * 0.05, Math.sin(a) * 0.13, 0.05, whiteFur, marquis);
    }
  }
  blackFur.specularColor = new Color3(0.35, 0.35, 0.42);
  kamzol.specularColor = new Color3(0.30, 0.18, 0.20);
  const mouth = torus("mouth", 0, -0.10, 0.40, 0.13, 0.016, pink, head);
  mouth.rotation.set(0.5, 0, Math.PI);
  sphere("chin", 0, -0.17, 0.28, 0.16, whiteFur, head).scaling.set(1, 0.7, 0.8);
  for (let i = 0; i < 3; i++) {
    const lace = sphere("jabot-lace", 0, 1.34 - i * 0.13, 0.34 + i * 0.015, 0.30 - i * 0.035, whiteFur, marquis);
    lace.scaling.set(0.85, 0.62, 0.42);
  }
  const waistcoat = sphere("waistcoat", 0, 1.02, 0.27, 0.46,
    material("ivory-silk", new Color3(0.93, 0.88, 0.76)), marquis);
  waistcoat.scaling.set(0.62, 1.05, 0.42);
  const skirt = cylinder("kamzol-skirt", 0, 0.66, 0, 0.86, 0.34, kamzol, marquis);
  skirt.scaling.z = 0.88;
  torus("skirt-hem", 0, 0.50, 0, 0.84, 0.035, gold, marquis).rotation.x = Math.PI / 2;
  for (const mesh of marquis.getChildMeshes(false)) {
    shadows.addShadowCaster(mesh);
  }
}

// ---------------------------------------------------------------- sky & life
const clouds: TransformNode[] = [];
const birds: Array<{ root: TransformNode; wingL: Mesh; wingR: Mesh; phase: number; radius: number; height: number }> = [];
let starMat: StandardMaterial;
let fireflySystem: ParticleSystem;
let leafSystem: ParticleSystem | undefined;
// Seasons per dossier §11: advance with each full day of the broadcast.
const SEASONS = [
  { name: "Весна", text: "Сад прокидається, оранжерея пахне цитрусом. Маркіз перевіряє, чи все на місці.",
    lawn: [0.18, 0.38, 0.16], hedge: [0.14, 0.34, 0.16], accent: [0.85, 0.55, 0.65],
    p1: [0.95, 0.70, 0.80, 0.9], p2: [0.85, 0.50, 0.62, 0.85], emit: 16 },
  { name: "Літо", text: "Тераса, холодний чай, персики й сієста. Фонтани працюють — Маркіз відпочиває.",
    lawn: [0.13, 0.32, 0.13], hedge: [0.09, 0.26, 0.12], accent: [0.20, 0.42, 0.16],
    p1: [0.6, 0.8, 0.5, 0.6], p2: [0.4, 0.65, 0.35, 0.5], emit: 0 },
  { name: "Осінь", text: "Улюблена пора: шахи, філософія, чай і золоте листя. «Листя падає без наказу. Чому я повинен поспішати?»",
    lawn: [0.14, 0.27, 0.12], hedge: [0.10, 0.22, 0.12], accent: [0.55, 0.30, 0.10],
    p1: [0.85, 0.52, 0.16, 0.9], p2: [0.62, 0.30, 0.10, 0.85], emit: 26 },
  { name: "Зима", text: "Камін, оксамит, гарячий чай і ялинка величної постави. Wu-wei у чистому вигляді.",
    lawn: [0.58, 0.62, 0.68], hedge: [0.35, 0.42, 0.40], accent: [0.75, 0.78, 0.82],
    p1: [1, 1, 1, 0.95], p2: [0.88, 0.92, 0.98, 0.9], emit: 42 },
] as const;
let seasonIndex = [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][new Date().getMonth()];
function applySeason(announce = false): void {
  const season = SEASONS[seasonIndex];
  lawn.diffuseColor.set(season.lawn[0], season.lawn[1], season.lawn[2]);
  hedgeMat.diffuseColor.set(season.hedge[0], season.hedge[1], season.hedge[2]);
  autumnLeaf.diffuseColor.set(season.accent[0], season.accent[1], season.accent[2]);
  if (leafSystem) {
    leafSystem.color1 = new Color4(season.p1[0], season.p1[1], season.p1[2], season.p1[3]);
    leafSystem.color2 = new Color4(season.p2[0], season.p2[1], season.p2[2], season.p2[3]);
    leafSystem.emitRate = season.emit;
  }
  for (const cap of snowCaps) cap.setEnabled(seasonIndex === 3);
  if (announce) showToast(`Сезон: ${season.name}`, season.text);
}
function advanceSeason(): void {
  seasonIndex = (seasonIndex + 1) % SEASONS.length;
  applySeason(true);
}

function dotTexture(): Texture {
  const tex = new DynamicTexture("particle-dot", { width: 64, height: 64 }, scene, false);
  const ctx = tex.getContext() as unknown as CanvasRenderingContext2D;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  tex.update();
  tex.hasAlpha = true;
  return tex;
}

function makeSky(): void {
  for (let i = 0; i < 9; i++) {
    const cloud = new TransformNode("cloud", scene);
    cloud.position.set(-70 + i * 17 + (i % 3) * 5, 34 + (i % 4) * 3, -55 + (i % 5) * 24);
    for (let j = 0; j < 4; j++) {
      const puff = sphere("cloud-puff", j * 2.4 - 3.6, (j % 2) * 0.8, (j % 3) * 1.2, 5.5 - j * 0.7, cloudMat, cloud);
      puff.scaling.y = 0.45;
    }
    clouds.push(cloud);
  }
  // Stars: small emissive spheres high above, faded in at evening.
  starMat = material("stars", new Color3(0.9, 0.93, 1), new Color3(0, 0, 0));
  starMat.alpha = 0;
  starMat.disableLighting = true;
  for (let i = 0; i < 220; i++) {
    const a = (i * 2.399963) % (Math.PI * 2);
    const r = 95 + (i % 7) * 6;
    const y = 38 + ((i * 37) % 55);
    sphere("star", Math.cos(a) * r, y, Math.sin(a) * r, 0.32 + (i % 3) * 0.14, starMat);
  }
  const moon = sphere("moon", -62, 58, -78, 7,
    material("moon-mat", new Color3(0.95, 0.92, 0.82), new Color3(0.25, 0.24, 0.20)));
  moon.material = (moon.material as StandardMaterial);
  (moon.material as StandardMaterial).disableLighting = true;

  for (let i = 0; i < 8; i++) {
    const root = new TransformNode("bird", scene);
    const body = sphere("bird-body", 0, 0, 0, 0.34, blackFur, root);
    body.scaling.set(0.8, 0.7, 1.6);
    const wingL = box("bird-wing", -0.55, 0.08, 0, 1.05, 0.05, 0.4, blackFur, root);
    const wingR = box("bird-wing", 0.55, 0.08, 0, 1.05, 0.05, 0.4, blackFur, root);
    birds.push({ root, wingL, wingR, phase: i * 1.13, radius: 30 + i * 4, height: 24 + (i % 3) * 3 });
  }
}

function makeParticles(): void {
  const dot = dotTexture();
  for (const fx of [-15, 15]) {
    const spray = new ParticleSystem("fountain-spray", 260, scene);
    spray.particleTexture = dot;
    spray.emitter = new Vector3(fx, 3.35, 22);
    spray.minEmitBox = new Vector3(-0.12, 0, -0.12);
    spray.maxEmitBox = new Vector3(0.12, 0.1, 0.12);
    spray.color1 = new Color4(0.75, 0.88, 1, 0.75);
    spray.color2 = new Color4(0.55, 0.75, 0.95, 0.5);
    spray.colorDead = new Color4(0.6, 0.8, 1, 0);
    spray.minSize = 0.06; spray.maxSize = 0.16;
    spray.minLifeTime = 0.7; spray.maxLifeTime = 1.15;
    spray.emitRate = 150;
    spray.direction1 = new Vector3(-1.1, 3.4, -1.1);
    spray.direction2 = new Vector3(1.1, 4.2, 1.1);
    spray.gravity = new Vector3(0, -7.5, 0);
    spray.minEmitPower = 0.8; spray.maxEmitPower = 1.15;
    spray.start();
  }
  const steam = new ParticleSystem("tea-steam", 60, scene);
  steam.particleTexture = dot;
  steam.emitter = new Vector3(11.05, 1.42, 0.18);
  steam.color1 = new Color4(1, 1, 1, 0.34);
  steam.color2 = new Color4(1, 1, 1, 0.16);
  steam.colorDead = new Color4(1, 1, 1, 0);
  steam.minSize = 0.08; steam.maxSize = 0.3;
  steam.minLifeTime = 1.1; steam.maxLifeTime = 2.0;
  steam.emitRate = 16;
  steam.direction1 = new Vector3(-0.06, 0.55, -0.06);
  steam.direction2 = new Vector3(0.06, 0.8, 0.06);
  steam.minEmitPower = 0.5; steam.maxEmitPower = 0.8;
  steam.start();
  teaSteamOn = true;

  fireflySystem = new ParticleSystem("fireflies", 90, scene);
  fireflySystem.particleTexture = dot;
  fireflySystem.emitter = new Vector3(0, 1.6, 18);
  fireflySystem.minEmitBox = new Vector3(-30, -0.8, -26);
  fireflySystem.maxEmitBox = new Vector3(30, 1.6, 26);
  fireflySystem.color1 = new Color4(1, 0.85, 0.4, 0);
  fireflySystem.color2 = new Color4(1, 0.75, 0.3, 0);
  fireflySystem.colorDead = new Color4(1, 0.8, 0.35, 0);
  fireflySystem.minSize = 0.07; fireflySystem.maxSize = 0.15;
  fireflySystem.minLifeTime = 2.5; fireflySystem.maxLifeTime = 5;
  fireflySystem.emitRate = 22;
  fireflySystem.direction1 = new Vector3(-0.25, 0.08, -0.25);
  fireflySystem.direction2 = new Vector3(0.25, 0.3, 0.25);
  fireflySystem.minEmitPower = 0.4; fireflySystem.maxEmitPower = 0.9;
  fireflySystem.start();
}

makeGrounds();
makePalace();
makeOrangery();
makeServiceYard();
  makePotager();
makeInterior();
makeMarquis();
makeSky();
makeParticles();


// ---------------------------------------------------------------- canon details
// Per dossier v1.0: ivory, old gold, royal blue, burgundy, velvet black,
// emerald. Christmas salon, diamond vitrine, house banners, rose beds.
{
  const royalBlue = material("royal-blue", new Color3(0.10, 0.16, 0.38));
  for (const side of [-1, 1]) {
    const banner = box("house-banner", side * 9.2, 4.4, -7.55, 1.5, 3.2, 0.08, royalBlue);
    banner.rotation.x = 0.04;
    cylinder("banner-rod", side * 9.2, 6.1, -7.55, 0.05, 1.9, gold).rotation.z = Math.PI / 2;
    sphere("banner-fleur", side * 9.2, 5.1, -7.48, 0.34, gold).scaling.set(0.7, 1.5, 0.35);
    sphere("banner-diamond", side * 9.2, 3.9, -7.48, 0.22, gold).scaling.set(0.8, 1.4, 0.35);
  }
  const tree = new TransformNode("christmas-tree", scene);
  tree.position.set(13.4, 0, 4.6);
  cylinder("tree-trunk", 0, 0.35, 0, 0.22, 0.7, wood, tree);
  const pine = material("pine-green", new Color3(0.08, 0.24, 0.13));
  for (let i = 0; i < 4; i++) cone("tree-tier", 0, 1.1 + i * 0.85, 0, 2.5 - i * 0.48, 1.5, pine, tree);
  const redOrn = material("ornament-red", new Color3(0.55, 0.08, 0.12), new Color3(0.12, 0.01, 0.02));
  for (let i = 0; i < 42; i++) {
    const tier = i % 4; const angle = i * 2.399; const r = 1.12 - tier * 0.22;
    sphere("tree-ornament", Math.cos(angle) * r, 0.85 + tier * 0.85 + (i % 5) * 0.11,
      Math.sin(angle) * r, 0.11, i % 2 ? gold : redOrn, tree);
  }
  // Candle garland spiralling up the tree, presents beneath.
  const candleGlow = material("tree-candle", new Color3(1, 0.82, 0.45), new Color3(0.9, 0.55, 0.15));
  for (let i = 0; i < 36; i++) {
    const t = i / 36;
    const angle = t * Math.PI * 7;
    const r = 1.22 - t * 0.85;
    sphere("tree-candle", Math.cos(angle) * r, 0.75 + t * 3.5, Math.sin(angle) * r, 0.085, candleGlow, tree);
  }
  const giftMats = [velvet, material("gift-blue", new Color3(0.14, 0.22, 0.48)),
    material("gift-green", new Color3(0.10, 0.35, 0.22)), material("gift-cream", new Color3(0.88, 0.80, 0.62))];
  const gifts: Array<[number, number, number, number]> = [
    [-1.15, 0.55, 0.62, 0.4], [0.95, 0.75, 0.5, -0.3], [0.15, 1.25, 0.72, 0.15], [-0.75, -0.85, 0.45, 0.7],
  ];
  gifts.forEach(([gx, gz, size, rot], gi) => {
    const gift = new TransformNode("gift", scene);
    gift.position.set(12.9 + gx, 0, -3.9 + gz);
    gift.rotation.y = rot;
    box("gift-box", 0, size / 2, 0, size, size, size, giftMats[gi % giftMats.length], gift);
    box("gift-ribbon-a", 0, size / 2 + 0.01, 0, size + 0.03, size + 0.03, 0.12, gold, gift);
    box("gift-ribbon-b", 0, size / 2 + 0.01, 0, 0.12, size + 0.03, size + 0.03, gold, gift);
    sphere("gift-bow", 0, size + 0.09, 0, 0.16, gold, gift).scaling.y = 0.55;
  });
  sphere("tree-star", 0, 4.65, 0, 0.30,
    material("tree-star", new Color3(0.95, 0.80, 0.35), new Color3(0.55, 0.38, 0.08)), tree)
    .scaling.set(0.45, 1.7, 0.45);
  box("vitrine-base", 6.2, 0.55, 3.9, 1.7, 1.1, 0.8, wood);
  box("vitrine-glass", 6.2, 1.45, 3.9, 1.6, 0.7, 0.7, glass).isPickable = false;
  for (let i = 0; i < 5; i++) {
    sphere("vitrine-diamond", 5.65 + i * 0.28, 1.32, 3.9, 0.13,
      material(`diamond-${i}`, new Color3(0.85, 0.93, 1), new Color3(0.25, 0.35, 0.45))).scaling.y = 1.5;
  }
  const roseRed = material("rose-red", new Color3(0.50, 0.10, 0.16));
  const rosePink = material("rose-pink", new Color3(0.78, 0.42, 0.48));
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -34 + i * 4.6;
      sphere("rose-bush", side * 5.6, 0.42, z, 1.15, hedgeMat).scaling.y = 0.75;
      for (let j = 0; j < 7; j++) {
        const a = j * 0.9 + i;
        sphere("rose", side * 5.6 + Math.cos(a) * 0.42, 0.72 + (j % 3) * 0.12,
          z + Math.sin(a) * 0.42, 0.13, j % 2 ? roseRed : rosePink);
      }
    }
  }
}


{
  // Sun patch on the salon floor — the Marquis's movable appointment.
  const patch = cylinder("sun-patch", -2.2, 0.03, 2.6, 3.4, 0.04,
    material("sun-patch", new Color3(0.95, 0.80, 0.45), new Color3(0.35, 0.24, 0.06)));
  patch.scaling.z = 0.62;
  patch.material!.alpha = 0.5;
  // Open book left on the interesting page, by the tea.
  const bookL = box("open-book-l", 10.55, 1.06, -0.55, 0.42, 0.04, 0.58, porcelain);
  bookL.rotation.z = 0.10;
  const bookR = box("open-book-r", 10.97, 1.06, -0.55, 0.42, 0.04, 0.58, porcelain);
  bookR.rotation.z = -0.10;
  box("book-cover", 10.76, 1.02, -0.55, 0.92, 0.04, 0.64, velvet);
  // Strawberries: eat not much, but with understanding.
  cylinder("berry-bowl", 11.55, 1.04, 0.75, 0.42, 0.16, porcelain);
  const berry = material("strawberry", new Color3(0.72, 0.10, 0.14));
  for (let i = 0; i < 8; i++) {
    const a = i * 0.785;
    cone("strawberry", 11.55 + Math.cos(a) * 0.13, 1.18, 0.75 + Math.sin(a) * 0.13,
      0.13, 0.20, berry).rotation.x = Math.PI;
  }
  // Crystal decanter of mineral water.
  sphere("decanter", 10.35, 1.18, 0.85, 0.34, glass).scaling.y = 1.25;
  cylinder("decanter-neck", 10.35, 1.48, 0.85, 0.11, 0.34, glass);
  // Autumn leaves over the avenue — his favourite season.
  const leaves = new ParticleSystem("autumn-leaves", 220, scene);
  leafSystem = leaves;
  leaves.particleTexture = dotTexture();
  leaves.emitter = new Vector3(0, 9, -20);
  leaves.minEmitBox = new Vector3(-16, 0, -18);
  leaves.maxEmitBox = new Vector3(16, 2, 18);
  leaves.color1 = new Color4(0.85, 0.52, 0.16, 0.9);
  leaves.color2 = new Color4(0.62, 0.30, 0.10, 0.85);
  leaves.colorDead = new Color4(0.5, 0.25, 0.08, 0);
  leaves.minSize = 0.14; leaves.maxSize = 0.30;
  leaves.minLifeTime = 5; leaves.maxLifeTime = 9;
  leaves.emitRate = 26;
  leaves.direction1 = new Vector3(-0.4, -0.7, -0.2);
  leaves.direction2 = new Vector3(0.6, -1.1, 0.3);
  leaves.minEmitPower = 0.6; leaves.maxEmitPower = 1.1;
  leaves.gravity = new Vector3(0.15, -0.35, 0);
  leaves.start();
  applySeason();
}

// ---------------------------------------------------------------- camera & player
const camera = new ArcRotateCamera("estateCamera", -Math.PI / 2, 1.38, 34, new Vector3(0, 3, -14), scene);
camera.lowerRadiusLimit = 2.2;
camera.upperRadiusLimit = 95;
camera.wheelPrecision = 30;
camera.panningSensibility = 0;
camera.minZ = 0.1;
camera.lowerBetaLimit = 0.32;
camera.upperBetaLimit = 1.42;
camera.checkCollisions = false;
camera.maxZ = 420;
camera.attachControl(canvas, true);

// Painterly finish in the spirit of the reference: soft bloom on gold and
// lamps, a vignette, a whisper of grain and chromatic fringing.
const pipeline = new DefaultRenderingPipeline("estatePipeline", true, scene, [camera]);
pipeline.bloomEnabled = true;
pipeline.bloomThreshold = 0.72;
pipeline.bloomWeight = 0.24;
pipeline.bloomKernel = isMobileProfile ? 24 : 48;
pipeline.imageProcessingEnabled = true;
pipeline.imageProcessing.vignetteEnabled = true;
pipeline.imageProcessing.vignetteWeight = 1.15;
pipeline.imageProcessing.vignetteColor = new Color4(0.05, 0.03, 0.02, 0);
pipeline.imageProcessing.contrast = 1.10;
pipeline.imageProcessing.exposure = 0.93;
pipeline.grainEnabled = !isMobileProfile;
pipeline.grain.intensity = 3.5;
pipeline.grain.animated = true;
pipeline.chromaticAberrationEnabled = !isMobileProfile;
pipeline.chromaticAberration.aberrationAmount = 6;

type CameraMode = "third" | "first" | "overview";
let cameraMode: CameraMode = "third";

interface SaveState { x: number; z: number; heading: number; evening: boolean; visits: number }
const SAVE_KEY = "marquis-estate-save-v2";
let save: SaveState = { x: 0, z: -24, heading: 0, evening: false, visits: 0 };
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) save = { ...save, ...(JSON.parse(raw) as Partial<SaveState>) };
} catch { /* local-first: a broken save must not break the estate */ }
save.visits += 1;

{ const p = DAY_SCENES[sceneIndex].path; const e = p[p.length-1]; currentFloorY = DAY_SCENES[sceneIndex].floorY ?? 0; marquis.position.set(sceneIndex ? e[0] : 0, currentFloorY, sceneIndex ? e[1] : -24); }
let heading = 0;
marquis.rotation.y = heading;

let evening = save.evening;
let dayFactor = evening ? 0 : 1; // 1 = day, 0 = evening
let dayTarget = dayFactor;

function persist(): void {
  save.x = marquis.position.x;
  save.z = marquis.position.z;
  save.heading = heading;
  save.evening = evening;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}
window.addEventListener("beforeunload", persist);
window.setInterval(persist, 5000);

const keys = new Set<string>();
const joyVector = { x: 0, y: 0 };
canvas.tabIndex = 0;
canvas.addEventListener("pointerdown", () => canvas.focus());

document.addEventListener("keydown", (event: KeyboardEvent) => {
  if (["KeyW", "KeyA", "KeyS", "KeyD", "ShiftLeft", "ShiftRight", "Space"].includes(event.code)) {
    event.preventDefault();
    keys.add(event.code);
    if (observerMode && ["KeyW", "KeyA", "KeyS", "KeyD"].includes(event.code)) setObserver(false);
  }
  if (event.repeat) return;
  if (event.code === "KeyE") interact();
  if (event.code === "KeyV") toggleFirstPerson();
  if (event.code === "KeyO") toggleOverview();
  if (event.code === "KeyN") toggleEvening();
  if (event.code === "KeyR") resetVisit();
  if (event.code === "KeyP") setObserver(!observerMode);
}, true);
document.addEventListener("keyup", (event: KeyboardEvent) => keys.delete(event.code), true);
window.addEventListener("blur", () => keys.clear());

function toggleFirstPerson(): void {
  cameraMode = cameraMode === "first" ? "third" : "first";
  camera.radius = cameraMode === "first" ? 2.4 : 11;
  marquis.setEnabled(cameraMode !== "first");
  showToast("Камера", cameraMode === "first"
    ? "Світ очима Маркіза. Золотисті очі, спокійна хода."
    : "Маркіз знову в кадрі — камзол, хвіст і гідність.");
}
function toggleOverview(): void {
  cameraMode = cameraMode === "overview" ? "third" : "overview";
  if (cameraMode === "overview") {
    camera.target.set(0, 4, 0);
    camera.radius = window.innerWidth < window.innerHeight ? 92 : 58;
    camera.beta = 0.95;
    showToast("Огляд маєтку", "Maison de Kotsky з висоти: палац, сад, оранжерея, стайня. WASD рухає огляд, O — назад до Маркіза.");
  } else {
    camera.radius = 11;
  }
}
function toggleEvening(): void {
  evening = !evening;
  dayTarget = evening ? 0 : 1;
  persist();
  showToast(evening ? "Вечір у маєтку" : "Ранок у маєтку", evening
    ? "Ліхтарі, вікна салону й перші зорі. Маркіз любить цю годину."
    : "Сад прокидається. Капітал працює, час працює — Маркіз лише споглядає.");
}
function resetVisit(): void {
  marquis.position.set(0, 0, -24);
  heading = 0;
  cameraMode = "third";
  marquis.setEnabled(true);
  camera.alpha = -Math.PI / 2;
  camera.radius = 13;
  persist();
  showToast("Під'їзна алея", "Візит починається спочатку — з гідністю і без поспіху.");
}

document.getElementById("btnEvening")?.addEventListener("click", toggleEvening);
document.getElementById("btnCamera")?.addEventListener("click", toggleFirstPerson);
document.getElementById("btnOverview")?.addEventListener("click", toggleOverview);
document.getElementById("btnInteract")?.addEventListener("click", () => interact());
document.getElementById("btnObserve")?.addEventListener("click", () => setObserver(!observerMode));
document.getElementById("btnScene")?.addEventListener("click", nextScene);

// Touch joystick.
const joyBase = document.getElementById("joystick");
const joyKnob = document.getElementById("joystickKnob");
if (joyBase && joyKnob) {
  let joyId: number | null = null;
  const setKnob = (dx: number, dy: number): void => {
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  };
  joyBase.addEventListener("pointerdown", (e) => {
    joyId = e.pointerId;
    joyBase.setPointerCapture(e.pointerId);
  });
  joyBase.addEventListener("pointermove", (e) => {
    if (e.pointerId !== joyId) return;
    const rect = joyBase.getBoundingClientRect();
    let dx = e.clientX - (rect.left + rect.width / 2);
    let dy = e.clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    const max = rect.width / 2 - 8;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    joyVector.x = dx / max;
    joyVector.y = dy / max;
    setKnob(dx, dy);
  });
  const endJoy = (e: PointerEvent): void => {
    if (e.pointerId !== joyId) return;
    joyId = null;
    joyVector.x = 0; joyVector.y = 0;
    setKnob(0, 0);
  };
  joyBase.addEventListener("pointerup", endJoy);
  joyBase.addEventListener("pointercancel", endJoy);
}

// ---------------------------------------------------------------- interactions
interface Hotspot {
  id: string; x: number; z: number; radius: number;
  prompt: string; title: string; text: string; action?: () => void;
}
const hotspots: Hotspot[] = [
  {
    id: "door", x: 0, z: -8.6, radius: 3.4,
    prompt: "E — двері палацу", title: "Двері Maison de Kotsky",
    text: "Двері відчиняються без скрипу. У цьому домі навіть механіка знає манери.",
    action: () => { doorTarget = doorTarget > 0.5 ? 0 : 1; },
  },
  {
    id: "armillary", x: 0, z: 2.9, radius: 2.6,
    prompt: "E — торкнутися армілярної сфери", title: "Великий салон",
    text: "Одного дотику досить. Кільця рушають, діамант-зоря спалахує — світло вже повертається.",
    action: () => { armillaryBoost = 2.4; },
  },
  {
    id: "chess", x: -7.5, z: -0.6, radius: 2.7,
    prompt: "E — хід конем", title: "Хід конем",
    text: "Кінь не йде прямо, як усі. Саме тому він і вирішує партію.",
    action: () => { knightMoved = !knightMoved; knightAnim = 0; },
  },
  {
    id: "clepsydra", x: 8.6, z: 0.8, radius: 2.5,
    prompt: "E — перевернути клепсидру", title: "Клепсидра",
    text: "Пісок сиплеться сам. Час працює. Маркіз — ні.",
    action: () => { clepsydraTarget += Math.PI; },
  },
  {
    id: "tea", x: 9.45, z: 1.7, radius: 2.2,
    prompt: "E — Earl Grey", title: "Earl Grey",
    text: "Ложка була в чашці з першого кадру. Так і має бути.",
    action: () => { teaSteamOn = !teaSteamOn; },
  },
  {
    id: "fireplace", x: 12.4, z: 0, radius: 3.0,
    prompt: "E — камін", title: "Камін",
    text: "Вогонь, оксамит і тиша. Три речі, які не потребують пояснень.",
  },
  {
    id: "piano", x: -11.5, z: -3.6, radius: 3.2,
    prompt: "E — рояль", title: "Рояль",
    text: "Бах. Одна прелюдія — і салон знову має пропорції.",
  },
  {
    id: "fountain", x: 15, z: 16.8, radius: 3.4,
    prompt: "E — фонтан", title: "Фонтан",
    text: "Вода повертається вгору лише для того, щоб красиво впасти. Як і капітал — тільки навпаки.",
  },
  {
    id: "orangery", x: 33, z: -20.6, radius: 3.6,
    prompt: "E — оранжерея", title: "Оранжерея",
    text: "Цитруси під склом: літо, яке погодилося жити за розкладом дому.",
  },
  {
    id: "kitchen", x: -18.1, z: 3.4, radius: 2.6,
    prompt: "E — кухня", title: "Кухня",
    text: "Багет, витриманий сир, полуниці й персики. Маркіз не готує — він схвалює.",
  },
  {
    id: "diamond", x: 18.7, z: 4.2, radius: 2.6,
    prompt: "E — діамантова кімната", title: "Діамантова кімната",
    text: "Діамант не блищить для інших; він просто не тьмяніє.",
  },
  {
    id: "chess-lawn", x: 0, z: 31, radius: 4.2,
    prompt: "E — шаховий газон", title: "Шаховий газон",
    text: "Партія розміром із сад. Маркіз уже бачить третій хід.",
  },
];
let activeHotspot: Hotspot | null = null;
let toastTimer = 0;

function showToast(title: string, text: string): void {
  if (!toastEl || !toastTitle || !toastText) return;
  toastTitle.textContent = title;
  toastText.textContent = text;
  toastEl.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("visible"), 8500);
  window.clearTimeout((showToast as unknown as { t?: number }).t);
  (showToast as unknown as { t?: number }).t = window.setTimeout(() => toastEl?.classList.remove("show"), 6500);
}

function interact(): void {
  if (!activeHotspot) return;
  activeHotspot.action?.();
  showToast(activeHotspot.title, activeHotspot.text);
  persist();
}


// ---------------------------------------------------------------- observer mode
// The estate lives by its own laws: the Marquis keeps his day, we watch
// from the third person. WASD takes over at any moment.
function syncObserveButton(): void {
  const btn = document.getElementById("btnObserve");
  if (btn) btn.textContent = isMobileProfile
    ? (observerMode ? "Ефір: увімк." : "Ефір")
    : (observerMode ? "Спостерігати: увімк." : "Спостерігати");
}
function setObserver(on: boolean): void {
  observerMode = on;
  document.body.classList.toggle("observing", on);
  syncObserveButton();
  if (on) {
    cameraMode = "third";
    marquis.setEnabled(true);
    showToast("Прямий ефір", "Життя Маркіза наживо з Maison de Kotsky. Миша — огляд, подорож — кнопкою праворуч, WASD — узяти керування.");
  } else {
    showToast("Керування", "Тепер ви ведете Маркіза: WASD, Shift — рись, Space — стрибок, E — взаємодія.");
  }
}
const planRooms: Array<[string, number, number]> = [
  ["Музика", 0, 1], ["Шаховий", 1, 1], ["Великий", 2, 1], ["Бібліотека", 3, 1], ["Різдво", 4, 1],
  ["Їдальня", 0, 0], ["Кухня", 0, 2], ["Галерея", 4, 0], ["Діамант", 4, 2],
  ["Спальня", 0, 3], ["Гардероб", 1, 3], ["Кабінет", 3, 3], ["Гостьова", 4, 3],
];
const planEl = document.createElement("div");
planEl.id = "planmap";
planEl.style.cssText = "position:fixed;left:10px;bottom:110px;z-index:5;display:grid;grid-template-columns:repeat(5,54px);background:rgba(20,14,8,.85);padding:4px;border:1px solid rgba(212,175,55,.6);border-radius:6px;gap:2px;font:10px Georgia,serif;color:#e8dcc0;opacity:.92";
for (const [name, cx, cy] of planRooms) {
  const cell = document.createElement("div");
  cell.textContent = name;
  cell.dataset.room = name;
  cell.style.cssText = "grid-column:" + (cx + 1) + ";grid-row:" + (cy + 1) + ";background:rgba(30,22,14,.72);border:1px solid rgba(212,175,55,.5);border-radius:3px;padding:3px 2px;text-align:center";
  planEl.appendChild(cell);
}
document.body.appendChild(planEl);
function syncDayline(): void {
  const title = DAY_SCENES[sceneIndex].title;
  planEl.querySelectorAll<HTMLElement>("[data-room]").forEach((cell) => {
    const on = title.startsWith(cell.dataset.room || "x");
    cell.style.background = on ? "rgba(212,175,55,.9)" : "rgba(30,22,14,.72)";
    cell.style.color = on ? "#241a0c" : "#e8dcc0";
  });
  document.querySelectorAll<HTMLButtonElement>("#dayline button").forEach((btn, i) => {
    btn.classList.toggle("active", i === sceneIndex);
  });
}
function jumpToScene(i: number): void {
  const fade = document.getElementById("fade");
  if (fade) fade.classList.add("on");
  window.setTimeout(() => {
    sceneIndex = i;
    const scene = DAY_SCENES[sceneIndex];
    const [x, z] = scene.path[scene.path.length - 1];
    const sameFloor = (scene.floorY ?? 0) === currentFloorY;
    currentFloorY = scene.floorY ?? 0;
    if (!sameFloor) marquis.position.set(x, currentFloorY, z);
    heading = scene.face;
    pathIndex = sameFloor ? 0 : scene.path.length;
    dwellLeft = scene.dwell * 3;
    sceneAnnounced = false;
    displaySceneIndex = i;
    camera.target.set(x, currentFloorY + 1.35, z);
    camera.radius = scene.radius * (scene.cam !== undefined && scene.radius < 10 ? 1.7 : 1) * portraitRadiusFactor();
    if (scene.cam !== undefined) { camera.alpha = scene.cam; camera.beta = scene.beta ?? 1.22; }
    if (!observerMode) setObserver(true);
    syncDayline();
    if (fade) fade.classList.remove("on");
  }, 420);
}
function nextScene(): void {
  sceneIndex = (sceneIndex + 1) % DAY_SCENES.length;
  pathIndex = 0;
  dwellLeft = DAY_SCENES[sceneIndex].dwell * 3;
  sceneAnnounced = false;
  if (!observerMode) setObserver(true);
  syncDayline();
}
function arriveScene(scene: DayScene): void {
  if (sceneAnnounced) return;
  sceneAnnounced = true;
  displaySceneIndex = sceneIndex;
  showToast(scene.title, scene.text);
  if (scene.hotspot) {
    hotspots.find((h) => h.id === scene.hotspot)?.action?.();
    if (scene.hotspot === "clepsydra") hotspots.find((h) => h.id === "tea")?.action?.();
  }
  if (scene.evening !== undefined && scene.evening !== evening) {
    evening = scene.evening;
    dayTarget = evening ? 0 : 1;
    persist();
  }
}
// Navigation probe: is a point inside any collider (with body margin)?
function blockedAt(x: number, z: number, margin = 0.02): boolean {
  const m = margin;
  for (const c of colliders) {
    if (x > c.minX - m && x < c.maxX + m && z > c.minZ - m && z < c.maxZ + m) return true;
  }
  for (const c of circles) {
    const dx = x - c.x, dz = z - c.z, rr = c.r * 0.42 + m;
    if (dx * dx + dz * dz < rr * rr) return true;
  }
  return Math.abs(x) > 44.2 || Math.abs(z) > 44.2;
}
// Steering: fan out around furniture instead of pushing into it.
function steer(dir: Vector3): Vector3 {
  const px = marquis.position.x, pz = marquis.position.z;
  const probe = 1.25;
  if (!blockedAt(px + dir.x * probe, pz + dir.z * probe)) return dir;
  for (const deg of [28, -28, 55, -55, 85, -85, 120, -120, 160, -160]) {
    const a = deg * Math.PI / 180;
    const cos = Math.cos(a), sin = Math.sin(a);
    const rx = dir.x * cos - dir.z * sin;
    const rz = dir.x * sin + dir.z * cos;
    if (!blockedAt(px + rx * probe, pz + rz * probe)) return new Vector3(rx, 0, rz);
  }
  return dir;
}
// Dynamic broadcast: the Marquis walks his day scene by scene, live.
function observerMove(dt: number): Vector3 {
  const scene = DAY_SCENES[sceneIndex];
  if (pathIndex >= scene.path.length) {
    arriveScene(scene);
    dwellLeft -= dt;
    if (dwellLeft <= 0) {
      if (sceneIndex === DAY_SCENES.length - 1) advanceSeason();
      sceneIndex = (sceneIndex + 1) % DAY_SCENES.length;
      pathIndex = 0;
      dwellLeft = DAY_SCENES[sceneIndex].dwell * 3;
      sceneAnnounced = false;
      syncDayline();
    }
    return Vector3.Zero();
  }
  if ((scene.floorY ?? 0) !== currentFloorY && pathIndex === 0) {
    const fade = document.getElementById("fade");
    if (fade) fade.classList.add("on");
    const [ex, ez] = scene.path[scene.path.length - 1];
    currentFloorY = scene.floorY ?? 0;
    marquis.position.set(ex, currentFloorY, ez);
    window.setTimeout(() => fade?.classList.remove("on"), 420);
    pathIndex = scene.path.length;
    return Vector3.Zero();
  }
  const [tx, tz] = scene.path[pathIndex];
  const dx = tx - marquis.position.x;
  const dz = tz - marquis.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1.3) {
    pathIndex += 1;
    bestTargetDist = Infinity;
    noProgressTime = 0;
    return Vector3.Zero();
  }
  if (dist < bestTargetDist - 0.05) {
    bestTargetDist = dist;
    noProgressTime = 0;
  } else {
    noProgressTime += dt;
    if (noProgressTime > 1.4) {
      const fade = document.getElementById("fade");
      if (fade) fade.classList.add("on");
      marquis.position.set(tx, currentFloorY, tz);
      window.setTimeout(() => fade?.classList.remove("on"), 350);
      pathIndex += 1;
      bestTargetDist = Infinity;
      noProgressTime = 0;
      return Vector3.Zero();
    }
  }
  const movedDist = Math.hypot(marquis.position.x - lastObserverPos.x, marquis.position.z - lastObserverPos.z);
  lastObserverPos = { x: marquis.position.x, z: marquis.position.z };
  if (sidestepTime > 0) {
    sidestepTime -= dt;
    const base = new Vector3(dx, 0, dz).normalize();
    return steer(new Vector3(-base.z * sidestepSign, 0, base.x * sidestepSign));
  }
  if (movedDist < dt * 0.5) {
    stuckTime += dt;
    if (stuckTime > 0.55) {
      stuckTime = 0;
      sidestepTime = 0.85;
      sidestepSign = -sidestepSign;
    }
  } else {
    stuckTime = 0;
  }
  return steer(new Vector3(dx, 0, dz).normalize());
}
canvas.addEventListener("pointerdown", () => { lastCameraTouch = performance.now() / 1000; });
canvas.addEventListener("wheel", () => { lastCameraTouch = performance.now() / 1000; }, { passive: true });
syncObserveButton();
document.body.classList.add("observing");
if (isMobileProfile) {
  const short: Record<string, string> = {
    btnScene: "Сцена далі", btnTravel: "Подорож", btnEvening: "Вечір",
    btnCamera: "Камера", btnOverview: "Огляд",
  };
  for (const [id, label] of Object.entries(short)) {
    const el = document.getElementById(id);
    if (el) el.textContent = label;
  }
}
{
  const dayline = document.getElementById("dayline");
  if (dayline) {
    DAY_SCENES.forEach((scene, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.title = scene.title;
      btn.setAttribute("aria-label", scene.title);
      btn.addEventListener("click", () => jumpToScene(i));
      dayline.appendChild(btn);
    });
    syncDayline();
  }
  const panel = document.getElementById("travelPanel");
  if (panel) {
    DAY_SCENES.forEach((scene, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = scene.title;
      btn.addEventListener("click", () => {
        panel.hidden = true;
        jumpToScene(i);
      });
      panel.appendChild(btn);
    });
  }
  document.getElementById("btnTravel")?.addEventListener("click", () => {
    if (panel) panel.hidden = !panel.hidden;
  });
}

// Estate clock for the live broadcast: scene of the day + real minutes.
window.setInterval(() => {
  const clock = document.getElementById("estateClock");
  if (!clock) return;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  clock.textContent = `${SEASONS[seasonIndex].name} · ${DAY_SCENES[displaySceneIndex].title} · ${hh}:${mm}`;
}, 1000);

// ---------------------------------------------------------------- movement
let walkPhase = 0;
let movingAmount = 0;
let hopVelocity = 0;
let hopHeight = 0;

function resolveCollisions(pos: Vector3): void {
  const r = 0.42;
  for (const c of colliders) {
    // The palace doorway is a real gap in the front wall; colliders already
    // leave it open, but a closed door must block it.
    const nx = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const nz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const dx = pos.x - nx, dz = pos.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < r * r) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        pos.x = nx + dx / d * r;
        pos.z = nz + dz / d * r;
      } else {
        pos.z = c.minZ - r;
      }
    }
  }
  for (const c of circles) {
    const dx = pos.x - c.x, dz = pos.z - c.z;
    const rr = c.r + r;
    const d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) {
      const d = Math.sqrt(d2);
      pos.x = c.x + dx / d * rr;
      pos.z = c.z + dz / d * rr;
    }
  }
  if (doorOpenAmount < 0.55 && Math.abs(pos.x) < 1.7 && pos.z > -7.3 && pos.z < -5.8) {
    pos.z = marquis.position.z <= -6.55 ? -7.3 : -5.8;
  }
  pos.x = Math.max(-44.5, Math.min(44.5, pos.x));
  pos.z = Math.max(-44.5, Math.min(44.5, pos.z));
}

function updatePlayer(dt: number): void {
  const forward = new Vector3(-Math.cos(camera.alpha), 0, -Math.sin(camera.alpha));
  const right = new Vector3(-Math.sin(camera.alpha), 0, Math.cos(camera.alpha));
  const move = Vector3.Zero();
  if (keys.has("KeyW")) move.addInPlace(forward);
  if (keys.has("KeyS")) move.subtractInPlace(forward);
  if (keys.has("KeyD")) move.addInPlace(right);
  if (keys.has("KeyA")) move.subtractInPlace(right);
  if (joyVector.x !== 0 || joyVector.y !== 0) {
    move.addInPlace(forward.scale(-joyVector.y)).addInPlace(right.scale(joyVector.x));
  }

  if (cameraMode === "overview") {
    if (move.lengthSquared() > 0) {
      move.normalize().scaleInPlace(26 * dt);
      camera.target.addInPlace(move);
      camera.target.x = Math.max(-48, Math.min(48, camera.target.x));
      camera.target.z = Math.max(-48, Math.min(48, camera.target.z));
    }
    movingAmount = Math.max(0, movingAmount - dt * 4);
    return;
  }

  const fast = keys.has("ShiftLeft") || keys.has("ShiftRight");
  const speed = observerMode ? 3.4 : fast ? 7.2 : 4.1;
  if (observerMode) {
    move.copyFrom(observerMove(dt));
  }
  if (move.lengthSquared() > 0) {
    move.normalize();
    const targetHeading = Math.atan2(move.x, move.z);
    let diff = targetHeading - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    heading += Math.max(-dt * 3.4, Math.min(dt * 3.4, diff * Math.min(1, dt * 7)));
    marquis.position.addInPlace(move.scale(speed * dt));
    resolveCollisions(marquis.position);
    movingAmount = Math.min(1, movingAmount + dt * 6);
    walkPhase += dt * (fast ? 11 : 8);
  } else {
    movingAmount = Math.max(0, movingAmount - dt * 5);
  }
  marquis.rotation.y = heading;

  if (keys.has("Space") && hopHeight <= 0) hopVelocity = 3.4;
  if (hopHeight > 0 || hopVelocity > 0) {
    hopHeight += hopVelocity * dt;
    hopVelocity -= 9.5 * dt;
    if (hopHeight <= 0) { hopHeight = 0; hopVelocity = 0; }
  }
  const bob = Math.abs(Math.sin(walkPhase)) * 0.055 * movingAmount;
  marquis.position.y = currentFloorY + bob + hopHeight;

  // Limb swing, tail sway, breathing: one precise gesture, no fuss.
  const swing = Math.sin(walkPhase) * 0.55 * movingAmount;
  if (marquisParts.legL) marquisParts.legL.rotation.x = swing;
  if (marquisParts.legR) marquisParts.legR.rotation.x = -swing;
  if (marquisParts.armL) marquisParts.armL.rotation.x = -swing * 0.7;
  if (marquisParts.armR) marquisParts.armR.rotation.x = swing * 0.7;
  const t = performance.now() / 1000;
  if (marquisParts.tail) {
    marquisParts.tail.rotation.y = Math.sin(t * 1.7) * 0.28;
    marquisParts.tail.rotation.x = Math.sin(t * 1.1) * 0.08 - movingAmount * 0.15;
  }
  if (marquisParts.head) {
    marquisParts.head.rotation.y = Math.sin(t * 0.45) * 0.10 * (1 - movingAmount);
    marquisParts.head.position.y = 1.62 + Math.sin(t * 1.9) * 0.012;
  }
  // Living face: a slow blink every few seconds, an ear that listens,
  // a tail that thinks in waves. Wu-wei, but alive.
  const blinkPhase = t % 4.7;
  const blink = blinkPhase < 0.16 ? Math.sin(blinkPhase / 0.16 * Math.PI) : 0;
  for (const eye of marquisParts.eyes ?? []) eye.scaling.y = 1 - blink * 0.88;
  (marquisParts.ears ?? []).forEach((ear, i) => {
    const twitch = Math.max(0, Math.sin(t * 0.9 + i * 2.4)) ** 24;
    ear.rotation.z = (i === 0 ? 0.18 : -0.18) + twitch * (i === 0 ? 0.22 : -0.22);
  });
  (marquisParts.tailSegs ?? []).forEach((seg, i) => {
    seg.position.x = Math.sin(t * 2.1 - i * 0.75) * 0.045 * i;
  });

  if (observerMode && movingAmount < 0.05) {
    const face = DAY_SCENES[sceneIndex].face;
    let diff = face - heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    heading += diff * Math.min(1, dt * 2.2);
    marquis.rotation.y = heading;
  }
  const eyeHeight = cameraMode === "first" ? 1.72 : 1.35;
  const desired = new Vector3(marquis.position.x, currentFloorY + eyeHeight + hopHeight, marquis.position.z);
  // Indoor broadcast frames the room, not the cat: stable frontal shot
  // anchored on the scene endpoint, so partitions never sweep the lens.
  const frame = DAY_SCENES[sceneIndex];
  if (observerMode && frame.cam !== undefined && frame.radius < 10) {
    const [ex, ez] = frame.path[frame.path.length - 1];
    desired.set((ex + marquis.position.x) / 2, (frame.floorY ?? 0) + 1.25, (ez + marquis.position.z) / 2);
  }
  camera.target.copyFrom(Vector3.Lerp(camera.target, desired, Math.min(1, dt * 6.5)));
  const wantFov = observerMode && frame.cam !== undefined && frame.radius < 10 ? 0.9 : 0.8;
  camera.fov += (wantFov - camera.fov) * Math.min(1, dt * 3);
  if (observerMode && performance.now() / 1000 - lastCameraTouch > 7) {
    // Cinematic drift outdoors; framed oscillation inside the salon,
    // so the camera never leaves the room through a wall.
    const camBase = DAY_SCENES[sceneIndex].cam;
    if (camBase !== undefined) {
      const wantAlpha = camBase + Math.sin(performance.now() / 1000 * 0.07) * 0.02;
      let diff = wantAlpha - camera.alpha;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      camera.alpha += diff * Math.min(1, dt * 0.8);
    } else {
      // Front three-quarter framing: the viewer sees the Marquis's face,
      // jabot and monocle, with a slow cinematic sway around that angle.
      const wantAlpha = Math.PI / 2 - heading + 1.30
        + Math.sin(performance.now() / 1000 * 0.05) * 0.35;
      let diff = wantAlpha - camera.alpha;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      camera.alpha += diff * Math.min(1, dt * 0.45);
    }
    const frameScene = DAY_SCENES[sceneIndex];
    const wantRadius = Math.max(frameScene.cam === undefined ? 12.5 : 0, frameScene.radius * (frameScene.cam !== undefined && frameScene.radius < 10 ? 1.7 : 1) * portraitRadiusFactor());
    camera.radius += (wantRadius - camera.radius) * Math.min(1, dt * 0.5);
    camera.beta += ((frameScene.beta ?? (frameScene.cam === undefined ? 1.24 : 1.22)) - camera.beta) * Math.min(1, dt * 0.5);
  }
}

// ---------------------------------------------------------------- day / evening
function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
function lerpColor(day: Color3, night: Color3, t: number): Color3 {
  return new Color3(lerp(night.r, day.r, t), lerp(night.g, day.g, t), lerp(night.b, day.b, t));
}

function updateEnvironment(dt: number, t: number): void {
  dayFactor += (dayTarget - dayFactor) * Math.min(1, dt * 1.4);
  const d = dayFactor;
  scene.clearColor = Color4.FromColor3(lerpColor(
    new Color3(0.44, 0.61, 0.82), new Color3(0.05, 0.08, 0.17), d));
  scene.fogColor = lerpColor(new Color3(0.44, 0.61, 0.82), new Color3(0.05, 0.08, 0.17), d);
  sun.intensity = lerp(0.12, 0.95, d);
  sun.diffuse = lerpColor(new Color3(1, 0.96, 0.88), new Color3(0.55, 0.65, 0.95), d);
  hemi.intensity = lerp(0.32, 0.80, d);
  salonLight.intensity = lerp(1.6, 0.85, d);
  fireLight.intensity = lerp(1.25, 0.65, d) + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
  windowGlow.emissiveColor = lerpColor(new Color3(0.02, 0.03, 0.04), new Color3(0.55, 0.36, 0.14), d);
  lampGlow.emissiveColor = lerpColor(new Color3(0.25, 0.18, 0.05), new Color3(0.95, 0.68, 0.28), d);
  if (starMat) {
    starMat.alpha = (1 - d) * 0.95;
    starMat.emissiveColor = new Color3(0.8, 0.85, 1).scale(1 - d);
  }
  if (fireflySystem) {
    const a = (1 - d) * 0.9;
    fireflySystem.color1.a = a;
    fireflySystem.color2.a = a * 0.8;
  }
  cloudMat.alpha = lerp(0.35, 0.88, d);

  if (grandDiamond) grandDiamond.rotation.y = t * 0.55;
  for (const cloud of clouds) {
    cloud.position.x += dt * 0.55;
    if (cloud.position.x > 95) cloud.position.x = -95;
  }
  for (const bird of birds) {
    const a = t * 0.07 + bird.phase;
    bird.root.position.set(Math.cos(a) * bird.radius, bird.height + Math.sin(t * 0.9 + bird.phase) * 1.2, Math.sin(a) * bird.radius);
    bird.root.rotation.y = -a;
    const flap = Math.sin(t * 7 + bird.phase * 3) * 0.55;
    bird.wingL.rotation.z = flap;
    bird.wingR.rotation.z = -flap;
  }
  swayingCrowns.forEach((crown, i) => {
    crown.rotation.z = Math.sin(t * 0.8 + i * 1.7) * 0.018;
    crown.rotation.x = Math.cos(t * 0.63 + i) * 0.014;
  });
  fountainWaters.forEach((water, i) => {
    const s = 1 + Math.sin(t * 2.2 + i * 2) * 0.012;
    water.scaling.set(s, 1, s);
  });
  flameMeshes.forEach((flame, i) => {
    const s = 1 + Math.sin(t * 13 + i * 2.3) * 0.16;
    flame.scaling.set(1, s, 1);
  });

  // Canonical objects keep their own quiet motion.
  armillaryBoost = Math.max(0, armillaryBoost - dt * 0.35);
  armillarySpin = 0.25 + armillaryBoost;
  armillaryRings.forEach((ring, i) => {
    ring.rotation.y += dt * armillarySpin * (i % 2 ? -1 : 1) * (0.7 + i * 0.22);
    ring.rotation.x += dt * armillarySpin * 0.35 * (i % 2 ? 1 : -1);
  });
  if (knightAnim < 1) {
    knightAnim = Math.min(1, knightAnim + dt * 1.6);
    const e = knightAnim;
    const from = knightHome;
    const to = new Vector3(knightHome.x + 0.42, knightHome.y, knightHome.z - 0.84);
    const a = knightMoved ? from : to;
    const b = knightMoved ? to : from;
    knightPiece.position.set(
      lerp(a.x, b.x, e),
      a.y + Math.sin(e * Math.PI) * 0.55,
      lerp(a.z, b.z, e),
    );
    knightPiece.rotation.y = -Math.PI / 4 + Math.sin(e * Math.PI) * 0.6;
  }
  clepsydraFlip += (clepsydraTarget - clepsydraFlip) * Math.min(1, dt * 3.2);
  if (clepsydra) clepsydra.rotation.z = clepsydraFlip;

  // Doors open for the Marquis, and stay open while he is near.
  const nearDoor = Math.abs(marquis.position.x) < 3.2 && Math.abs(marquis.position.z + 6.55) < 3.4;
  const goal = nearDoor ? 1 : doorTarget;
  doorOpenAmount += (goal - doorOpenAmount) * Math.min(1, dt * 3.5);
  doorPivots.forEach((pivot, i) => {
    const side = i === 0 ? -1 : 1;
    pivot.rotation.y = side * doorOpenAmount * 1.85;
  });

  // Nearest hotspot drives the prompt.
  activeHotspot = null;
  let best = Infinity;
  for (const spot of hotspots) {
    const dist = Math.hypot(marquis.position.x - spot.x, marquis.position.z - spot.z);
    if (dist < spot.radius && dist < best) { best = dist; activeHotspot = spot; }
  }
  if (promptEl) {
    if (activeHotspot && cameraMode !== "overview" && !observerMode) {
      promptEl.textContent = activeHotspot.prompt;
      promptEl.classList.add("visible");
    } else {
      promptEl.classList.remove("visible");
    }
  }
}

// ---------------------------------------------------------------- run
if (statusEl) {
  statusEl.textContent = save.visits > 1
    ? `MAISON DE KOTSKY · ВІЗИТ №${save.visits} · МІСЦЕ ЗБЕРЕЖЕНО`
    : "MAISON DE KOTSKY · ПЕРШИЙ ВІЗИТ";
}
if (errorPanel) { errorPanel.hidden = true; errorPanel.textContent = ""; }
camera.target.set(marquis.position.x, 1.35, marquis.position.z);
showToast("Maison de Kotsky",
  "Маркіз починає свій день. Ми лише спостерігаємо: миша — огляд, WASD — узяти керування, P — спостереження.");

// Freeze static geometry: only named animated pieces keep updating.
// The Marquis, doors, flames, clouds, birds, leaves, armillary,
// clepsydra, knight and grand diamond stay dynamic.
{
  const dynamic = /flame|cloud|bird|leaf|armillary|clepsydra|knight|grand-diamond|door|marquis|cat|tail|ear|eye|steam|water|spray|firefly|star/i;
  for (const mesh of scene.meshes) {
    if (!dynamic.test(mesh.name) && !mesh.parent) mesh.freezeWorldMatrix();
  }
}
// Dollhouse walls: when the Marquis is inside the house, walls fade to
// glass so the broadcast can actually see the rooms; from the avenue
// the facade stays solid limestone.
const wallMaterials: StandardMaterial[] = [];
const frontMaterials: StandardMaterial[] = [];
const partitionMaterials: StandardMaterial[] = [];
{
  const wallName = /^(front-wall|back-wall|side-wall|wing-front|wing-back|wing-outer|wing-partition|room-partition|wing-slab|wing-ceiling|salon-ceiling|slab-|inner-|wainscot|wall-panel|room-door|window|shutter|main-roof|central-roof|east-roof|west-roof|dark-roof|roof-|dormer|chimney|cornice|main-band|wing-band|portico|pediment|central-pediment|column-|palace-door|door-architrave|house-banner|banner-|bay-window|coat-of-arms|door-|door$|palace|vestibule|runner|mirror|console|coat-stand|top-hat|cloak|umbrella|panel|stair-|velvet-curtain|curtain-|coat-of-arms|gallery-arms|arms-inside|pediment-crest|roof-finial|chimney-cap)/;
  const frontName = /^(front-wall|wing-front|window|shutter|portico|pediment|central-pediment|column-|palace-door|door-architrave|house-banner|banner-|bay-window|main-roof|central-roof|east-roof|west-roof|dark-roof|roof-|dormer|chimney|cornice|main-band|wing-band|door-|palace|vestibule|runner|mirror|console|coat-stand|top-hat|cloak|umbrella|stair-|wing-slab|wing-ceiling|salon-ceiling|slab-|velvet-curtain|curtain-|coat-of-arms|gallery-arms|arms-inside|pediment-crest|roof-finial|chimney-cap)/;
  const clones = new Map<string, StandardMaterial>();
  for (const mesh of scene.meshes) {
    if (!wallName.test(mesh.name) || !(mesh.material instanceof StandardMaterial)) continue;
    const front = frontName.test(mesh.name);
    const partition = /^(back-wall|wing-back|room-partition|wing-partition|side-wall|wing-outer|inner-|wainscot|wall-panel|panel)/.test(mesh.name);
    const key = mesh.material.name + (front ? "-front" : partition ? "-part" : "-back");
    let clone = clones.get(key);
    if (!clone) {
      clone = mesh.material.clone(key);
      clone.transparencyMode = StandardMaterial.MATERIAL_ALPHABLEND;
      clones.set(key, clone);
      (front ? frontMaterials : partition ? partitionMaterials : wallMaterials).push(clone);
    }
    mesh.material = clone;
  }
}
let wallAlpha = 1;
let portraitPlaying = false;
let fpsAccum = 0;
let smoothedDt = 1 / 60;
let fpsFrames = 0;
let qualityLevel = 0;
engine.runRenderLoop(() => {
  if (document.hidden) return;
  const rawDt = engine.getDeltaTime() / 1000;
  smoothedDt += (Math.min(rawDt, 0.1) - smoothedDt) * 0.12;
  const dt = Math.min(rawDt, 0.25);
  const t = performance.now() / 1000;
  // Substeps: slow devices keep real-time broadcast without tunneling
  // through colliders in one large step.
  const steps = Math.max(1, Math.min(6, Math.ceil(dt / 0.045)));
  for (let i = 0; i < steps; i++) updatePlayer(dt / steps);
  // Adaptive quality: protect frame rate on phones, restore on headroom.
  fpsAccum += rawDt;
  fpsFrames += 1;
  if (fpsAccum >= 3) {
    const fps = fpsFrames / fpsAccum;
    fpsAccum = 0;
    fpsFrames = 0;
    if (fps < 24 && qualityLevel < 3) {
      qualityLevel += 1;
      engine.setHardwareScalingLevel(1 + qualityLevel * 0.35);
    } else if (fps > 50 && qualityLevel > 0) {
      qualityLevel -= 1;
      engine.setHardwareScalingLevel(1 + qualityLevel * 0.35);
    }
  }
  // Camera safeguards: never inside geometry, never under ground, never lost.
  if (!Number.isFinite(marquis.position.x) || !Number.isFinite(marquis.position.z)) {
    const p = DAY_SCENES[sceneIndex].path;
    marquis.position.set(p[p.length - 1][0], 0, p[p.length - 1][1]);
  }
  const marquisIndoors = Math.abs(marquis.position.x) < 23
    && marquis.position.z > -7.5 && marquis.position.z < 7.5;
  if (cameraMode !== "overview" && !marquisIndoors) {
    // Inside geometry: lift the angle, never crush the distance —
    // a tree beside the lens must not turn the broadcast into a close-up.
    if (blockedAt(camera.position.x, camera.position.z, 0.05)) {
      camera.beta = Math.max(0.55, camera.beta - 0.04);
    }
    if (camera.position.y < 1.1) camera.beta = Math.min(camera.beta, 1.38);
    // Occlusion: sample the sight segment Marquis -> camera; if a wall,
    // hedge or tree crosses it, pull the camera in front of the blocker.
    // The observer framing eases radius back out when the view clears.
    const cx = camera.position.x, cz = camera.position.z;
    const mx = marquis.position.x, mz = marquis.position.z;
    // Walls only: tree crowns and hedges may brush the frame, that is
    // cinema; a wall across the lens is not. Never closer than 6.
    for (let i = 4; i <= 12; i++) {
      const f = i / 12;
      const px = mx + (cx - mx) * f, pz = mz + (cz - mz) * f;
      const inWall = colliders.some((c) =>
        px > c.minX && px < c.maxX && pz > c.minZ && pz < c.maxZ);
      if (inWall) {
        const clear = camera.radius * (i - 1) / 12;
        if (clear >= 12) camera.radius = Math.max(12, clear * 0.94);
        break;
      }
    }
  }
  const insideHouse = Math.abs(marquis.position.x) < 23
    && marquis.position.z > -7.5 && marquis.position.z < 7.5;
  const wantWallAlpha = insideHouse || cameraMode === "overview" ? 1 : 1;
  wallAlpha += (wantWallAlpha - wallAlpha) * Math.min(1, dt * 9);
  for (const m of frontMaterials) {
    m.alpha = insideHouse || cameraMode === "overview" ? 0 : 1;
    m.disableDepthWrite = m.alpha <= 0.6;
  }
  for (const m of partitionMaterials) {
    m.alpha = insideHouse || cameraMode === "overview" ? 0 : 1;
    m.disableDepthWrite = m.alpha <= 0.6;
  }
  for (const m of wallMaterials) {
    m.alpha = wallAlpha;
    m.disableDepthWrite = wallAlpha <= 0.6;
  }
  const portraitAwake = !document.hidden
    && ["Великий салон", "Бібліотека. Earl Grey", "Сонячна пляма"]
      .includes(DAY_SCENES[sceneIndex].title);
  if (livingPortraitVideo && portraitAwake !== portraitPlaying) {
    portraitPlaying = portraitAwake;
    if (portraitAwake) void livingPortraitVideo.play().catch(() => undefined);
    else livingPortraitVideo.pause();
  }
  if (livingPortraitPlane && livingPortraitVideo) {
    livingPortraitPlane.isVisible = portraitPlaying
      && !livingPortraitVideo.paused && livingPortraitVideo.currentTime > 0.05;
  }
  updateEnvironment(dt, t);
  scene.render();
});

window.addEventListener("resize", () => { engine.resize(); });

// Havok after rendering starts: a physics failure must not hide the estate.
void (async () => {
  try {
    const havok = await HavokPhysics();
    const plugin = new HavokPlugin(true, havok);
    scene.enablePhysics(new Vector3(0, -9.81, 0), plugin);
    const ground = box("physics-ground", 0, -0.55, 0, 104, 0.9, 104, lawn);
    ground.isVisible = false;
    new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0 }, scene);
    const crate = box("service-crate", -29.5, 2.2, -12, 1.1, 1.1, 1.1, woodLight);
    crate.rotation.y = 0.4;
    new PhysicsAggregate(crate, PhysicsShapeType.BOX, { mass: 2, restitution: 0.25 }, scene);
    if (statusEl) statusEl.textContent = "MAISON DE KOTSKY · BABYLON + HAVOK READY";
  } catch (error) {
    console.error("Havok initialization failed:", error);
    if (statusEl) statusEl.textContent = "MAISON DE KOTSKY · VISUAL MODE";
  }
})();

console.log("Maison de Kotsky — canon estate, dossier v1.0.");
