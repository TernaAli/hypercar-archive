import { cars } from "./data.js";
import { blueprintSVG } from "./blueprint.js";
import { initScene, loadCar, applyMode, setSpin, resetView, isSpin } from "./scene.js";

let current = 0;

const $ = (sel) => document.querySelector(sel);

function setAccent(car) {
  document.documentElement.style.setProperty("--accent", car.accent);
  document.documentElement.style.setProperty("--accent2", car.accent2);
  document.documentElement.style.setProperty("--accent-soft", car.accent + "22");
}

function renderCards() {
  const wrap = $("#carCards");
  wrap.innerHTML = cars.map((c, i) => `
    <article class="car-card ${i === current ? "active" : ""}" data-id="${c.id}" style="--card-accent:${c.accent}">
      <div class="card-num mono">0${i + 1}</div>
      <h3>${c.short}</h3>
      <p class="card-name">${c.name}</p>
      <p class="card-tagline">${c.tagline}</p>
      <div class="card-stats mono">
        <div><b>${c.stats.power}</b><span>HP</span></div>
        <div><b>${c.stats.zeroTo100}s</b><span>0–100</span></div>
        <div><b>${c.stats.topSpeed}</b><span>KM/H</span></div>
        <div><b>${c.stats.weight}</b><span>KG</span></div>
      </div>
      <button class="card-btn" data-id="${c.id}">OPEN DOSSIER →</button>
    </article>`).join("");

  wrap.querySelectorAll(".card-btn").forEach(btn =>
    btn.addEventListener("click", () => {
      selectCar(cars.findIndex(c => c.id === btn.dataset.id));
      $("#studio").scrollIntoView({ behavior: "smooth" });
    })
  );
}

function renderTabs() {
  $("#carTabs").innerHTML = cars.map((c, i) =>
    `<button class="tab ${i === current ? "active" : ""}" data-id="${c.id}" style="--tab-accent:${c.accent}">
      <span class="mono">0${i + 1}</span> ${c.short}
    </button>`).join("");
  document.querySelectorAll(".tab").forEach(t =>
    t.addEventListener("click", () => selectCar(cars.findIndex(c => c.id === t.dataset.id)))
  );
}

function renderBlueprint(car) {
  const idx = cars.indexOf(car) + 1;
  $("#blueprintSheet").innerHTML = blueprintSVG(car, String(idx).padStart(2, "0"));
  $("#calloutLegend").innerHTML = car.blueprint.callouts.map(c =>
    `<div class="legend-item" style="--legend-accent:${car.accent}">
      <span class="legend-n mono">${c.n}</span><span>${c.label}</span>
    </div>`).join("");
}

function renderSpecNav() {
  $("#specNav").innerHTML = cars.map((c, i) =>
    `<button class="spec-nav-item ${i === current ? "active" : ""}" data-id="${c.id}" style="--nav-accent:${c.accent}">
      <span class="mono">0${i + 1}</span>
      <span class="nav-name">${c.short}</span>
      <span class="nav-power mono">${c.stats.power} HP</span>
    </button>`).join("");
  document.querySelectorAll(".spec-nav-item").forEach(b =>
    b.addEventListener("click", () => selectCar(cars.findIndex(c => c.id === b.dataset.id)))
  );
}

function renderSpecPanel(car) {
  const powerPct = Math.round((car.stats.power / 1600) * 100);
  const topPct = Math.round((car.stats.topSpeed / 500) * 100);
  const pwPct = Math.round((car.stats.power / car.stats.weight / 1.126) * 100);

  const groups = Object.entries(car.specs).map(([group, rows]) => `
    <div class="spec-group">
      <h3 class="spec-group-title mono">// ${group.toUpperCase()}</h3>
      <dl class="spec-rows">
        ${rows.map(([k, v]) => `<div class="spec-row"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
      </dl>
    </div>`).join("");

  $("#specPanel").innerHTML = `
    <div class="spec-hero">
      <h3>${car.short}</h3>
      <div class="stat-bars">
        ${statBar("POWER", `${car.stats.power} HP`, powerPct)}
        ${statBar("TOP SPEED", `${car.stats.topSpeed} KM/H`, topPct)}
        ${statBar("POWER / WEIGHT", `${(car.stats.power / car.stats.weight).toFixed(2)} HP/KG`, pwPct)}
      </div>
      <div class="spec-counters">
        <div class="counter"><span class="counter-val" data-target="${car.stats.power}">0</span><label>HP</label></div>
        <div class="counter"><span class="counter-val" data-target="${car.stats.zeroTo100}" data-dec="1">0</span><label>0–100 KM/H</label></div>
        <div class="counter"><span class="counter-val" data-target="${car.stats.topSpeed}">0</span><label>KM/H VMAX</label></div>
        <div class="counter"><span class="counter-val" data-target="${car.stats.weight}">0</span><label>KG</label></div>
      </div>
    </div>
    <div class="spec-groups">${groups}</div>`;

  animateCounters();
}

function statBar(label, value, pct) {
  return `<div class="stat-bar">
    <div class="stat-bar-head mono"><span>${label}</span><span>${value}</span></div>
    <div class="stat-bar-track"><div class="stat-bar-fill" style="width:0%" data-w="${pct}%"></div></div>
  </div>`;
}

function animateCounters() {
  document.querySelectorAll(".counter-val").forEach(el => {
    const target = parseFloat(el.dataset.target);
    const dec = parseInt(el.dataset.dec || "0", 10);
    const dur = 1100;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  requestAnimationFrame(() =>
    document.querySelectorAll(".stat-bar-fill").forEach(f => { f.style.width = f.dataset.w; })
  );
}

function selectCar(i) {
  if (i === current && $("#studio").dataset.loaded === "1") return;
  current = i;
  const car = cars[i];
  setAccent(car);
  renderTabs();
  renderBlueprint(car);
  renderSpecNav();
  renderSpecPanel(car);
  document.querySelectorAll(".car-card").forEach((c, ci) => c.classList.toggle("active", ci === i));
  loadCar(car, car.three);
  $("#studio").dataset.loaded = "1";
}

function initViewerControls() {
  $("#btnSolid").addEventListener("click", () => {
    applyMode("solid");
    $("#btnSolid").classList.add("active");
    $("#btnBlueprint").classList.remove("active");
  });
  $("#btnBlueprint").addEventListener("click", () => {
    applyMode("blueprint");
    $("#btnBlueprint").classList.add("active");
    $("#btnSolid").classList.remove("active");
  });
  $("#btnSpin").addEventListener("click", () => {
    const next = !isSpin();
    setSpin(next);
    $("#btnSpin").classList.toggle("active", next);
  });
  $("#btnReset").addEventListener("click", resetView);
}

function initHud() {
  initScene({
    onHud: ({ fps, tris, model }) => {
      if (fps !== undefined) $("#hudFps").textContent = `FPS: ${fps}`;
      if (tris !== undefined) $("#hudTris").textContent = `TRIS: ${tris.toLocaleString()}`;
      if (model !== undefined) $("#hudModel").textContent = `MODEL: ${model}`;
    }
  });
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
}, { threshold: 0.12 });

function initReveals() {
  document.querySelectorAll(".section, .car-card").forEach(el => observer.observe(el));
}

const deco = document.querySelector(".hero-deco");
window.addEventListener("mousemove", (e) => {
  if (!deco) return;
  deco.querySelector(".deco-x").textContent = `X: ${String(e.clientX).padStart(5, "0")}.0`;
  deco.querySelector(".deco-y").textContent = `Y: ${String(e.clientY).padStart(5, "0")}.0`;
});

setAccent(cars[0]);
renderCards();
renderTabs();
renderBlueprint(cars[0]);
renderSpecNav();
renderSpecPanel(cars[0]);
initHud();
initViewerControls();
initReveals();
loadCar(cars[0], cars[0].three);
