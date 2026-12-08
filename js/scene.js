import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { loftGeometry, tubeFromPoints } from "./geometry.js";

let scene, camera, renderer, controls, carGroup, clock, pmrem;
let mode = "solid";
let spinning = true;
let accent = "#00e5ff";
let accent2 = "#ff2d78";
let fpsFrames = 0, fpsTime = 0;
let onHud = null;
let loadGen = 0;
let gltfLoader = null;

const DRACO_PATH = "https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/gltf/";

function getGLTFLoader() {
  if (!gltfLoader) {
    const draco = new DRACOLoader();
    draco.setDecoderPath(DRACO_PATH);
    gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(draco);
  }
  return gltfLoader;
}

function ghostMaterial() {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(accent),
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });
}

function paintMaterial(color) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    metalness: 0.62,
    roughness: 0.30,
    clearcoat: 1,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.2,
    vertexColors: false
  });
}

function applyVertexShade(root) {
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    const pos = o.geometry.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      const k = v.y < 0.34 ? 0.10 : v.y < 0.50 ? 0.10 + (v.y - 0.34) / 0.16 * 0.9 : 1.0;
      colors[i * 3] = k; colors[i * 3 + 1] = k; colors[i * 3 + 2] = k;
    }
    o.geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    if (Array.isArray(o.material)) o.material.forEach(m => { m.vertexColors = true; });
    else o.material.vertexColors = true;
  });
}

function configureModelMaterials(root, cfg, car) {
  root.traverse(o => {
    if (!o.isMesh) return;
    o.userData.glb = true;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const next = mats.map(m => {
      if (!m) return m;
      const name = (m.name || "").toLowerCase();
      if ((cfg.paintMats || []).some(p => name.includes(p))) return paintMaterial(cfg.paintColor || car.accent);
      if (/glass|window/.test(name) && !m.map) return glassMaterial();
      if (m.isMeshPhysicalMaterial || m.isMeshStandardMaterial) {
        m.envMapIntensity = 1.15;
        m.side = THREE.FrontSide;
      }
      return m;
    });
    o.material = Array.isArray(o.material) ? next : next[0];
    o.userData.solidMaterial = o.material;
  });
}

function fitModel(root, cfg) {
  const wrapper = new THREE.Group();
  wrapper.add(root);
  root.rotation.y = cfg.rotY !== undefined ? cfg.rotY : -Math.PI / 2;
  wrapper.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const s = (cfg.len || 4.6) / Math.max(size.x, 0.0001);
  root.scale.setScalar(s);
  wrapper.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(root);
  const c = box.getCenter(new THREE.Vector3());
  root.position.x -= c.x;
  root.position.z -= c.z;
  root.position.y -= box.min.y;
  return wrapper;
}

function countTris(root) {
  let tris = 0;
  root.traverse(o => {
    if (o.isMesh && o.geometry) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  });
  return Math.round(tris);
}

function loadModel(car, cfg) {
  const gen = loadGen;
  getGLTFLoader().load(car.model.path, gltf => {
    if (gen !== loadGen || !carGroup) return;
    const root = gltf.scene;
    configureModelMaterials(root, car.model, car);
    const wrapper = fitModel(root, car.model);
    if (car.model.vpaint) applyVertexShade(wrapper);
    for (let i = carGroup.children.length - 1; i >= 0; i--) {
      const child = carGroup.children[i];
      if (child.name !== "shadowPlane") {
        carGroup.remove(child);
      }
    }
    carGroup.add(wrapper);
    applyMode(mode);
    if (onHud) onHud({ tris: countTris(wrapper), model: car.short });
  }, undefined, () => {
    if (gen !== loadGen) return;
    if (onHud) onHud({ model: car.short + " (fallback)" });
  });
}

const canvasEl = document.getElementById("viewer3d");

function bodyMaterial(color) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    metalness: 0.65,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.1,
    side: THREE.DoubleSide
  });
}

function glassMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: 0x06090f,
    metalness: 0.15,
    roughness: 0.06,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.4,
    side: THREE.DoubleSide
  });
}

function trimMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x11151c,
    metalness: 0.9,
    roughness: 0.35,
    side: THREE.DoubleSide
  });
}

function glowMaterial(color, intensity = 2.2) {
  return new THREE.MeshStandardMaterial({
    color: 0x101010,
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    side: THREE.DoubleSide
  });
}

function addEdges(mesh, color, opacity = 0.5) {
  const lines = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry, 24),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity })
  );
  mesh.add(lines);
  return lines;
}

function buildBody(cfg) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(loftGeometry(cfg.sections, 40), bodyMaterial(cfg.bodyColor));
  body.name = "loftMesh";
  g.add(body);
  const canopy = new THREE.Mesh(loftGeometry(cfg.canopy, 32), glassMaterial());
  canopy.name = "loftMesh";
  g.add(canopy);
  return g;
}

function buildWheel(spec, x, z) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.TorusGeometry(spec.r - 0.095, 0.095, 14, 36),
    new THREE.MeshStandardMaterial({ color: 0x0b0b0e, metalness: 0.2, roughness: 0.85 }));
  g.add(tire);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(spec.r - 0.13, spec.r - 0.13, 0.17, 28),
    new THREE.MeshStandardMaterial({ color: 0x2a2f3a, metalness: 0.95, roughness: 0.25 }));
  rim.rotation.x = Math.PI / 2;
  g.add(rim);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(spec.r - 0.19, spec.r - 0.19, 0.04, 24), glowMaterial(accent, 1.1));
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.06), glowMaterial(accent2, 1.4));
  caliper.position.set(0.02, spec.r - 0.22, 0);
  g.add(caliper);
  for (let i = 0; i < 7; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, spec.r - 0.14, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x39404e, metalness: 0.95, roughness: 0.3 }));
    spoke.position.set(Math.cos((i / 7) * Math.PI * 2) * (spec.r - 0.13) / 2 * 0.5, Math.sin((i / 7) * Math.PI * 2) * (spec.r - 0.13) / 2 * 0.5, 0);
    spoke.rotation.z = (i / 7) * Math.PI * 2 + Math.PI / 2;
    g.add(spoke);
  }
  g.position.set(x, spec.r, z);
  g.traverse(o => { if (o.isMesh) o.name = "solidMesh"; });
  return g;
}

function buildWing(cfg, accentColor) {
  const g = new THREE.Group();
  const mat = trimMaterial();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(cfg.chord, 0.04, cfg.span), mat);
  blade.rotation.z = cfg.tilt;
  addEdges(blade, accentColor, 0.45);
  g.add(blade);
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(cfg.chord * 0.75, 0.24, 0.025), mat);
    plate.position.set(0, 0.08, (cfg.span / 2) * side);
    addEdges(plate, accentColor, 0.35);
    g.add(plate);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.16, cfg.y - 0.55, 0.035), mat);
    pylon.position.set(-cfg.chord * 0.18, -(cfg.y - 0.55) / 2 - 0.02, (cfg.span / 3.2) * side);
    g.add(pylon);
  }
  g.position.set(cfg.x, cfg.y, 0);
  return g;
}

function buildFeatures(id, cfg) {
  const g = new THREE.Group();
  const glow = glowMaterial(accent, 2.6);
  const white = glowMaterial(0xdfefff, 3.0);
  const trim = trimMaterial();

  if (cfg.features.includes("splitter")) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 1.5), trim);
    s.position.set(-2.25, 0.17, 0);
    addEdges(s, accent, 0.35);
    g.add(s);
  }
  if (cfg.features.includes("fin")) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.03), trim);
    fin.position.set(1.95, 0.82, 0);
    fin.rotation.z = 0.18;
    g.add(fin);
  }
  if (cfg.features.includes("fairings")) {
    for (const side of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.10, 0.55, 6, 12), trim);
      f.rotation.z = Math.PI / 2;
      f.position.set(1.62, cfg.wheels.r + 0.42, 0.68 * side);
      g.add(f);
    }
  }
  if (cfg.features.includes("cline")) {
    for (const side of [-1, 1]) {
      const tube = new THREE.Mesh(tubeFromPoints([
        [0.05, 0.34, (cfg.wheels.track - 0.04) * side],
        [0.35, 0.62, (cfg.wheels.track - 0.01) * side],
        [0.75, 0.86, (cfg.wheels.track - 0.06) * side],
        [1.15, 0.88, (cfg.wheels.track - 0.12) * side],
        [1.55, 0.70, (cfg.wheels.track - 0.14) * side]
      ], 0.022, 40), glowMaterial(accent, 1.8));
      g.add(tube);
    }
  }
  if (cfg.features.includes("horseshoe")) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 10, 24, Math.PI), trim);
    h.position.set(-2.24, 0.52, 0);
    h.rotation.y = Math.PI / 2;
    h.rotation.z = Math.PI;
    g.add(h);
  }
  if (cfg.features.includes("exhaust4")) {
    for (const zoff of [-0.17, -0.06, 0.06, 0.17]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: 1, roughness: 0.25 }));
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(2.40, 0.40, zoff);
      g.add(pipe);
      const tip = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), glowMaterial(accent2, 1.6));
      tip.position.set(2.481, 0.40, zoff);
      tip.rotation.y = Math.PI / 2;
      g.add(tip);
    }
  }
  if (cfg.features.includes("canards")) {
    for (const side of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.16), trim);
      c.position.set(-2.15, 0.42, 0.52 * side);
      c.rotation.y = 0.5 * side;
      c.rotation.z = 0.12;
      g.add(c);
    }
  }
  if (cfg.features.includes("scoop")) {
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), trim);
    scoop.scale.set(1.6, 0.7, 0.55);
    scoop.position.set(0.75, 1.08, 0);
    g.add(scoop);
  }

  const nose = cfg.sections[0];
  for (const side of [-1, 1]) {
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.34), white);
    light.position.set(nose.x + 0.10, nose.t - 0.06, (nose.w - 0.12) * side);
    light.rotation.y = 0.35 * side;
    g.add(light);
  }
  const tail = cfg.sections[cfg.sections.length - 1];
  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, tail.w * 1.7), glow);
  tailLight.position.set(tail.x + 0.03, tail.t - 0.05, 0);
  g.add(tailLight);

  return g;
}

function carLen(cfg) {
  return cfg.sections[cfg.sections.length - 1].x - cfg.sections[0].x;
}

function makeShadowTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, "rgba(0,0,0,0.95)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.5)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function buildCar(car, cfg) {
  const g = new THREE.Group();
  accent = car.accent;
  accent2 = car.accent2;
  g.add(buildBody({ ...cfg, bodyColor: car.body }));
  for (const wx of [cfg.wheels.front, cfg.wheels.rear]) {
    for (const side of [-1, 1]) g.add(buildWheel(cfg.wheels, wx, cfg.wheels.track * side));
  }
  g.add(buildWing(cfg.wing, accent));
  g.add(buildFeatures(car.id, cfg));

  const len = carLen(cfg);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(len * 1.6, len * 0.62),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, opacity: 0.7, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  shadow.name = "shadowPlane";
  g.add(shadow);

  let tris = 0;
  g.traverse(o => {
    if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  });
  return { group: g, tris: Math.round(tris) };
}

export function initScene(opts = {}) {
  onHud = opts.onHud || null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: false });
  } catch (e) {
    canvasEl.replaceWith(Object.assign(document.createElement("div"), {
      className: "webgl-fallback mono",
      textContent: "WEBGL UNAVAILABLE — 3D VIEWER OFFLINE. BLUEPRINT SHEETS REMAIN LIVE."
    }));
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070d);
  scene.fog = new THREE.Fog(0x05070d, 11, 26);

  pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(5.6, 2.0, 5.9);

  controls = new OrbitControls(camera, canvasEl);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3.2;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 0.55, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;

  scene.add(new THREE.HemisphereLight(0x8fb3d9, 0x0a0c12, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 7, 2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x88aaff, 0.5);
  fill.position.set(-5, 3, -4);
  scene.add(fill);
  const accentLight = new THREE.PointLight(new THREE.Color(accent), 30, 20);
  accentLight.position.set(-3.5, 2.2, -3.5);
  scene.add(accentLight);
  const accentLight2 = new THREE.PointLight(new THREE.Color(accent2), 18, 16);
  accentLight2.position.set(3.8, 1.4, 3.8);
  scene.add(accentLight2);

  const grid = new THREE.GridHelper(26, 52, new THREE.Color(accent), 0x0d2233);
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);
  const grid2 = new THREE.GridHelper(26, 13, 0x1a4a66, 0x123044);
  grid2.material.transparent = true;
  grid2.material.opacity = 0.22;
  grid2.position.y = 0.001;
  scene.add(grid2);

  const pad = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 64),
    new THREE.MeshStandardMaterial({ color: 0x070b12, metalness: 0.7, roughness: 0.35, envMapIntensity: 0.5 })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.005;
  scene.add(pad);
  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(3.75, 3.82, 96),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(accent), transparent: true, opacity: 0.6, side: THREE.DoubleSide })
  );
  padRing.rotation.x = -Math.PI / 2;
  padRing.position.y = 0.006;
  scene.add(padRing);

  clock = new THREE.Clock();
  resize();
  window.addEventListener("resize", resize);
  renderer.setAnimationLoop(loop);
}

function resize() {
  const w = canvasEl.clientWidth || canvasEl.parentElement.clientWidth;
  const h = canvasEl.clientHeight || canvasEl.parentElement.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function loop() {
  controls.update();
  renderer.render(scene, camera);
  fpsFrames++;
  fpsTime += clock.getDelta();
  if (fpsTime >= 0.5) {
    if (onHud) onHud({ fps: Math.round(fpsFrames / fpsTime) });
    fpsFrames = 0; fpsTime = 0;
  }
}

export function loadCar(car, cfg) {
  if (!renderer) return;
  accent = car.accent;
  accent2 = car.accent2;
  if (carGroup) {
    scene.remove(carGroup);
    carGroup.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
      if (o.userData && o.userData.solidMaterial && o.userData.solidMaterial !== o.material) o.userData.solidMaterial.dispose();
    });
  }
  const built = buildCar(car, cfg);
  carGroup = built.group;
  scene.add(carGroup);
  loadGen++;

  scene.traverse(o => {
    if (o.isGridHelper) o.material.color.set(new THREE.Color(accent));
  });
  scene.children.forEach(c => {
    if (c.isPointLight) c.color.set(c.position.x < 0 ? accent : accent2);
  });
  if (padRing) padRing.material.color.set(new THREE.Color(accent));

  applyMode(mode);
  if (onHud) onHud({ tris: built.tris, model: car.short });
  if (car.model) loadModel(car, cfg);
  return built.tris;
}

export function applyMode(m) {
  mode = m;
  if (!carGroup) return;
  const blueprint = mode === "blueprint";
  carGroup.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData.glb) {
      if (blueprint) {
        o.userData.solidMaterial = o.material;
        o.material = ghostMaterial();
      } else if (o.userData.solidMaterial && o.material !== o.userData.solidMaterial) {
        o.material = o.userData.solidMaterial;
      }
      return;
    }
    if (o.material.map && o.material.transparent) {
      o.material.opacity = blueprint ? 0.15 : 0.7;
      return;
    }
    if (o.material.isMeshPhysicalMaterial) {
      o.material.transparent = true;
      o.material.opacity = blueprint ? 0.1 : (o.material.roughness < 0.1 ? 0.62 : 1);
      o.material.wireframe = false;
      o.material.needsUpdate = true;
      return;
    }
    o.material.wireframe = blueprint;
    o.material.transparent = true;
    o.material.opacity = blueprint ? 0.18 : 1;
  });
}

export function setSpin(v) { spinning = v; controls.autoRotate = v; }

export function resetView() {
  camera.position.set(5.6, 2.0, 5.9);
  controls.target.set(0, 0.55, 0);
  controls.update();
}

export function isSpin() { return spinning; }
