import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

let scene, camera, renderer, controls, carGroup, clock;
let mode = "solid";
let spinning = true;
let accent = "#00e5ff";
let accent2 = "#ff2d78";
let fpsFrames = 0, fpsTime = 0;
let onHud = null;

const canvasEl = document.getElementById("viewer3d");

function makeBodyShape(profile, arches) {
  const shape = new THREE.Shape();
  shape.moveTo(profile[0][0], profile[0][1]);
  for (let i = 1; i < profile.length; i++) shape.lineTo(profile[i][0], profile[i][1]);
  const bottomY = profile[profile.length - 1][1];
  const sorted = [...arches].sort((a, b) => b - a);
  for (const cx of sorted) {
    const r = 0.46;
    shape.lineTo(cx + r, bottomY);
    shape.absarc(cx, bottomY, r, 0, Math.PI, false);
  }
  shape.lineTo(profile[0][0], bottomY);
  shape.closePath();
  return shape;
}

function addEdges(mesh, color, opacity = 0.9) {
  const geo = new THREE.EdgesGeometry(mesh.geometry, 18);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const lines = new THREE.LineSegments(geo, mat);
  mesh.add(lines);
  return lines;
}

function buildWheel(x, z) {
  const g = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.28, 28),
    new THREE.MeshStandardMaterial({ color: 0x0a0a0c, metalness: 0.4, roughness: 0.7 })
  );
  tire.rotation.x = Math.PI / 2;
  tire.name = "solidMesh";
  g.add(tire);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.035, 8, 24),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(accent), emissive: new THREE.Color(accent), emissiveIntensity: 0.9, metalness: 0.8, roughness: 0.3 })
  );
  rim.name = "solidMesh";
  g.add(rim);
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1e, metalness: 0.9, roughness: 0.3 })
  );
  hub.rotation.x = Math.PI / 2;
  hub.name = "solidMesh";
  g.add(hub);
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.32, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x222228, metalness: 0.9, roughness: 0.35 })
    );
    spoke.rotation.z = (i / 5) * Math.PI * 2;
    spoke.name = "solidMesh";
    g.add(spoke);
  }
  g.position.set(x, 0.33, z);
  return g;
}

function buildWing(cfg) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x11151c, metalness: 0.85, roughness: 0.35 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(cfg.chord, 0.045, cfg.span), mat);
  blade.rotation.z = cfg.tilt;
  blade.name = "solidMesh";
  addEdges(blade, accent, 0.55);
  g.add(blade);
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(cfg.chord * 0.7, 0.22, 0.02), mat);
    plate.position.set(0, 0.09, (cfg.span / 2) * side);
    plate.name = "solidMesh";
    g.add(plate);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.04), mat);
    pylon.position.set(-cfg.chord * 0.25, -0.19, (cfg.span / 4) * side);
    pylon.name = "solidMesh";
    g.add(pylon);
  }
  g.position.set(cfg.x, cfg.y, 0);
  return g;
}

function buildCar(cfg) {
  const g = new THREE.Group();
  const shape = makeBodyShape(cfg.profile, cfg.arches);
  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: cfg.width, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3, steps: 1
  });
  bodyGeo.translate(0, 0, -cfg.width / 2);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({
    color: new THREE.Color(cfg.bodyColor), metalness: 0.85, roughness: 0.28
  }));
  body.name = "solidMesh";
  addEdges(body, accent, 0.85);
  g.add(body);

  const canopyShape = new THREE.Shape();
  const cPts = cfg.profile.filter(p => p[1] > 0.62 && p[0] > -1.2 && p[0] < 1.0);
  canopyShape.moveTo(cPts[0][0], cPts[0][1] + 0.02);
  for (let i = 1; i < cPts.length; i++) canopyShape.lineTo(cPts[i][0], cPts[i][1] + 0.02);
  canopyShape.lineTo(cPts[cPts.length - 1][0], cPts[cPts.length - 1][1] - 0.25);
  canopyShape.lineTo(cPts[0][0], cPts[0][1] - 0.25);
  const canopyGeo = new THREE.ExtrudeGeometry(canopyShape, {
    depth: cfg.width * 0.72, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, steps: 1
  });
  canopyGeo.translate(0, 0, -(cfg.width * 0.72) / 2);
  const canopy = new THREE.Mesh(canopyGeo, new THREE.MeshPhysicalMaterial({
    color: 0x061018, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.55,
    emissive: new THREE.Color(accent), emissiveIntensity: 0.08
  }));
  canopy.name = "solidMesh";
  addEdges(canopy, accent, 0.35);
  g.add(canopy);

  g.add(buildWheel(cfg.arches[0], cfg.width / 2 + 0.06));
  g.add(buildWheel(cfg.arches[0], -(cfg.width / 2 + 0.06)));
  g.add(buildWheel(cfg.arches[1], cfg.width / 2 + 0.06));
  g.add(buildWheel(cfg.arches[1], -(cfg.width / 2 + 0.06)));
  g.add(buildWing(cfg.wing));

  const nose = cfg.profile[0];
  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.07, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcfe9ff, emissiveIntensity: 2.4 })
    );
    head.position.set(nose[0] + 0.06, nose[1] + 0.18, (cfg.width / 2 - 0.18) * side);
    head.name = "solidMesh";
    g.add(head);
  }
  const tail = cfg.profile[cfg.profile.length - 2];
  const tailLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.05, cfg.width * 0.9),
    new THREE.MeshStandardMaterial({ color: 0xff1133, emissive: new THREE.Color(accent2), emissiveIntensity: 2.6 })
  );
  tailLight.position.set(tail[0] + 0.02, tail[1] + 0.08, 0);
  tailLight.name = "solidMesh";
  g.add(tailLight);

  let triCount = 0;
  g.traverse(o => { if (o.isMesh) triCount += o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3; });
  return { group: g, tris: Math.round(triCount) };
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
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070d);
  scene.fog = new THREE.Fog(0x05070d, 9, 24);

  camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(5.4, 2.2, 5.8);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  controls = new OrbitControls(camera, canvasEl);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3.2;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 0.6, 0);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;

  scene.add(new THREE.AmbientLight(0x223344, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 7, 3);
  scene.add(key);
  const rim1 = new THREE.PointLight(new THREE.Color(accent), 24, 18);
  rim1.position.set(-4, 2.4, -4);
  scene.add(rim1);
  const rim2 = new THREE.PointLight(new THREE.Color(accent2), 16, 16);
  rim2.position.set(4, 1.6, 4);
  scene.add(rim2);

  const grid = new THREE.GridHelper(26, 52, new THREE.Color(accent), 0x0d2233);
  grid.material.transparent = true;
  grid.material.opacity = 0.4;
  scene.add(grid);
  const grid2 = new THREE.GridHelper(26, 13, 0x1a4a66, 0x123044);
  grid2.material.transparent = true;
  grid2.material.opacity = 0.25;
  grid2.position.y = 0.001;
  scene.add(grid2);

  const pad = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 64),
    new THREE.MeshStandardMaterial({ color: 0x070b12, metalness: 0.6, roughness: 0.5 })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.005;
  scene.add(pad);
  const padRing = new THREE.Mesh(
    new THREE.RingGeometry(3.55, 3.62, 96),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(accent), transparent: true, opacity: 0.7, side: THREE.DoubleSide })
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
    });
  }
  const built = buildCar({ ...cfg, bodyColor: car.body });
  carGroup = built.group;
  scene.add(carGroup);

  scene.traverse(o => {
    if ((o.isGridHelper || o.isMesh) && o.material && o.material.color && o !== carGroup) {
      if (o.isGridHelper) o.material.color.set(new THREE.Color(accent));
    }
  });
  scene.children.forEach(c => {
    if (c.isPointLight) {
      c.color.set(c.position.x < 0 ? accent : accent2);
    }
  });

  applyMode(mode);
  if (onHud) onHud({ tris: built.tris, model: car.short });
  return built.tris;
}

function setModeDeep(group, blueprint) {
  group.traverse(o => {
    if (!o.isMesh) return;
    if (o.material && o.material.isMeshPhysicalMaterial) {
      o.material.opacity = blueprint ? 0.06 : 0.55;
      o.material.wireframe = false;
      return;
    }
    if (o.material) {
      o.material.wireframe = blueprint;
      o.material.transparent = blueprint;
      o.material.opacity = blueprint ? 0.16 : 1;
      o.material.emissiveIntensity = blueprint ? 0.1 : Math.max(o.material.emissiveIntensity || 1, 1);
    }
    o.children.forEach(ch => {
      if (ch.isLineSegments) ch.material.opacity = blueprint ? 0.95 : ch.userData.baseOpacity ?? ch.material.opacity;
    });
  });
}

export function applyMode(m) {
  mode = m;
  if (carGroup) setModeDeep(carGroup, mode === "blueprint");
}

export function setSpin(v) { spinning = v; controls.autoRotate = v; }

export function resetView() {
  camera.position.set(5.4, 2.2, 5.8);
  controls.target.set(0, 0.6, 0);
  controls.update();
}

export function isSpin() { return spinning; }
