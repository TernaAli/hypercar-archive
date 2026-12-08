export function blueprintSVG(car, sheetNo) {
  const bp = car.blueprint;
  const s = bp.side;
  const wheelCircles = (w) => `
    <circle class="bp-anim" cx="${w.front}" cy="268" r="${w.r}" />
    <circle class="bp-anim thin" cx="${w.front}" cy="268" r="${w.r * 0.56}" />
    <circle class="bp-anim thin" cx="${w.front}" cy="268" r="${w.r * 0.17}" />
    <circle class="bp-anim" cx="${w.rear}" cy="268" r="${w.r}" />
    <circle class="bp-anim thin" cx="${w.rear}" cy="268" r="${w.r * 0.56}" />
    <circle class="bp-anim thin" cx="${w.rear}" cy="268" r="${w.r * 0.17}" />`;

  const topPath = topViewPath(bp.top);

  const dim = (x1, y1, x2, y2, label, offset = 0) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `
      <line class="bp-dim" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-start="url(#arr)" marker-end="url(#arr)" />
      <line class="bp-dim-ext" x1="${x1}" y1="${y1 + (offset ? 0 : 8)}" x2="${x1}" y2="${y1 - 14}" />
      <line class="bp-dim-ext" x1="${x2}" y1="${y2 + (offset ? 0 : 8)}" x2="${x2}" y2="${y2 - 14}" />
      <rect class="bp-dim-bg" x="${mx - 62}" y="${my - 11}" width="124" height="18" rx="3" />
      <text class="bp-dim-text" x="${mx}" y="${my + 4}">${label}</text>`;
  };

  const callouts = bp.callouts.map(c => `
    <g class="bp-callout">
      <line class="bp-lead" x1="${c.x}" y1="${c.y}" x2="${c.tx}" y2="${c.ty}" />
      <circle class="bp-node" cx="${c.x}" cy="${c.y}" r="11" />
      <text class="bp-node-text" x="${c.x}" y="${c.y + 4}">${c.n}</text>
      <circle class="bp-node-halo" cx="${c.x}" cy="${c.y}" r="16" />
    </g>`).join("");

  const sideDetails = (s.details || []).map(d => `<path class="bp-anim thin" d="${d}" />`).join("");
  const tricolore = s.tricolore ? s.tricolore.split(" M ").map((p, i) => {
    const d = i === 0 ? p : "M " + p;
    const cols = ["#00e676", "#f5f5f5", "#ff3b3b"];
    return `<path class="bp-flag" stroke="${cols[i % 3]}" d="${d}" />`;
  }).join("") : "";
  const cline = s.cline ? `<path class="bp-accent-line" d="${s.cline}" />` : "";

  return `
  <svg class="blueprint-svg" viewBox="0 0 1000 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Blueprint of ${car.name}">
    <defs>
      <pattern id="bpgrid" width="25" height="25" patternUnits="userSpaceOnUse">
        <path d="M 25 0 L 0 0 0 25" fill="none" stroke="var(--bp-grid)" stroke-width="0.6"/>
      </pattern>
      <marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
        <path d="M 0 1 L 4 4 L 0 7" fill="none" stroke="var(--bp-dim-c)" stroke-width="1"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="1000" height="500" fill="url(#bpgrid)" />
    <rect x="10" y="10" width="980" height="480" class="bp-frame" />
    <text class="bp-title mono" x="28" y="38">SIDE ELEVATION — ${car.short}</text>
    <text class="bp-sub mono" x="28" y="56">SHEET ${sheetNo} / 03 · SCALE 1:24 · REV C</text>

    <line class="bp-ground" x1="40" y1="314" x2="960" y2="314" />
    <line class="bp-ground thin" x1="40" y1="320" x2="960" y2="320" />

    ${dim(60, 356, 958, 356, `LENGTH ${car.specs.External[0][1]}`)}
    ${dim(992, 114, 992, 314, `H ${car.specs.External[2][1]}`, 1)}
    ${dim(s.wheels.front, 290, s.wheels.rear, 290, `WB ${car.specs.External[3][1]}`)}

    <path class="bp-anim main" d="${s.body}" />
    <path class="bp-anim glass" d="${s.canopy}" />
    <path class="bp-anim thin" d="${s.wing}" />
    ${sideDetails}
    <path class="bp-anim accent-line" d="${s.intakes}" />
    ${tricolore}
    ${cline}
    ${wheelCircles(s.wheels)}
    ${callouts}

    <text class="bp-title mono" x="28" y="392">PLAN VIEW — TOP</text>
    <path class="bp-anim thin" d="${topPath}" />
    ${dim(bp.top.lengthX[0], 470, bp.top.lengthX[1], 470, `TRACK ${car.specs.External[1][1]}`)}

    <g class="bp-titleblock">
      <rect x="712" y="452" width="278" height="40" class="bp-frame" />
      <text class="bp-tb mono" x="724" y="468">PROJECT: TRIAD//ARCHIVE</text>
      <text class="bp-tb mono" x="724" y="483">DRAWN: GLM · CHECKED: ENTHUSIAST DIV.</text>
    </g>
  </svg>`;
}

function topViewPath(t) {
  const [x1, x2] = t.lengthX;
  const hw = t.halfWidth;
  const cy = 414;
  return `M ${x1} ${cy}
    C ${x1 + 24} ${cy - hw * 0.72}, ${x1 + 90} ${cy - hw}, ${x1 + 200} ${cy - hw}
    L ${x2 - 120} ${cy - hw}
    C ${x2 - 50} ${cy - hw * 0.9}, ${x2 - 12} ${cy - hw * 0.5}, ${x2} ${cy}
    C ${x2 - 12} ${cy + hw * 0.5}, ${x2 - 50} ${cy + hw * 0.9}, ${x2 - 120} ${cy + hw}
    L ${x1 + 200} ${cy + hw}
    C ${x1 + 90} ${cy + hw}, ${x1 + 24} ${cy + hw * 0.72}, ${x1} ${cy} Z`;
}
