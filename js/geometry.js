import * as THREE from "three";

export function ringPoint(s, t) {
  const cy = (s.t + s.b) / 2;
  const h = (s.t - s.b) / 2;
  const n = s.n || 2.6;
  const c = Math.cos(t);
  const si = Math.sin(t);
  return [
    s.x,
    cy + h * Math.sign(si) * Math.pow(Math.abs(si), 2 / n),
    s.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n)
  ];
}

export function loftGeometry(sections, radial = 36) {
  const rows = sections.map(() => []);
  sections.forEach((s, r) => {
    for (let i = 0; i < radial; i++) rows[r].push(ringPoint(s, (i / radial) * Math.PI * 2));
  });
  const pos = [];
  const idx = [];
  rows.forEach(row => row.forEach(p => pos.push(p[0], p[1], p[2])));
  const v = (r, i) => r * radial + (i % radial);
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = 0; i < radial; i++) {
      const a = v(r, i);
      const b = v(r, i + 1);
      const c = v(r + 1, i + 1);
      const d = v(r + 1, i);
      idx.push(a, b, c, a, c, d);
    }
  }
  const cap = (r, front) => {
    const ring = rows[r];
    const cen = [0, 0, 0];
    ring.forEach(p => { cen[0] += p[0]; cen[1] += p[1]; cen[2] += p[2]; });
    const ci = pos.length / 3;
    pos.push(cen[0] / ring.length, cen[1] / ring.length, cen[2] / ring.length);
    for (let i = 0; i < radial; i++) {
      if (front) idx.push(ci, v(r, i + 1), v(r, i));
      else idx.push(ci, v(r, i), v(r, i + 1));
    }
  };
  cap(0, true);
  cap(rows.length - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function tubeFromPoints(points, radius, segments = 32) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, segments, radius, 8, false);
}
