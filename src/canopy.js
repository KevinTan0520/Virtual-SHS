import * as THREE from 'three';
import { random, TAU } from './geo.js';
import { M } from './materials.js';

// Mipmapped clusters stay anchored to their branches when the viewer turns.
export function leavesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d'),
    r = random(1963);
  function leaf(x, y, angle) {
    const length = 11 + r() * 14,
      width = length * (0.21 + r() * 0.13),
      c = 142 + Math.floor(r() * 113);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(length * 0.3, -width, length * 0.67, -width, length, 0);
    ctx.bezierCurveTo(length * 0.68, width * 0.6, length * 0.32, width, 0, 0);
    ctx.fillStyle = 'rgb(' + c + ',' + c + ',' + Math.round(c * 0.94) + ')';
    ctx.fill();
    ctx.restore();
  }
  function twig(u, v, ang, len, level) {
    const x = Math.cos(ang) * len,
      y = Math.sin(ang) * len;
    ctx.beginPath();
    ctx.lineWidth = 0.9 + level * 0.76;
    ctx.moveTo(u, v);
    ctx.lineTo(u + x, v + y);
    ctx.strokeStyle = '#847a58';
    ctx.stroke();
    if (level) {
      for (const side of [-1, 0, 1]) {
        const a = ang + side * (0.52 + r() * 0.63) + (r() - 0.5) * 0.27;
        const f = side === 0 ? 1 : 0.39 + r() * 0.45;
        twig(u + x * f, v + y * f, a, len * (0.59 + r() * 0.18), level - 1);
      }
    }
    if (level < 2) {
      for (let i = 0; i < 5; i++) {
        const t = 0.13 + i * 0.17;
        leaf(u + x * t, v + y * t, ang + (i % 2 ? 1 : -1) * (0.63 + r() * 0.88));
      }
      leaf(u + x, v + y, ang + r() * 0.6 - 0.3);
    }
  }
  // An asymmetric spray with a continuous stem and open spaces between
  // branches. Root the lower end inside the crown, leaving the tips free.
  ctx.beginPath();
  ctx.moveTo(123, 207);
  ctx.lineTo(133, 111);
  ctx.lineWidth = 3.2;
  ctx.strokeStyle = '#847a58';
  ctx.stroke();
  for (const [y, a, length] of [
    [185, 2.96, 36],
    [175, 0.16, 37],
    [160, -2.74, 46],
    [147, -0.47, 44],
    [133, -1.97, 46],
    [127, -2.97, 36],
    [112, -0.85, 39],
    [111, -1.56, 40],
  ])
    twig(133 - (y - 111) * 0.104, y, a, length, 2);
  twig(129, 167, -1.46, 34, 1);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

function sprays(d, rnd) {
  const p = [],
    c = [],
    n = [],
    uv = [],
    idx = [];
  const norm = new THREE.Vector3(),
    side = new THREE.Vector3(),
    up = new THREE.Vector3();
  function add(x, y, z, i, size, normal) {
    if (normal) up.copy(normal);
    else up.fromArray(d.n, i);
    const angle = TAU * rnd();
    norm
      .set(Math.cos(angle), 2 * rnd() - 1, Math.sin(angle))
      .addScaledVector(up, 0.74)
      .normalize();
    side
      .crossVectors(up, norm)
      .normalize()
      .multiplyScalar(size * (0.82 + rnd() * 0.36));
    up.crossVectors(norm, side).normalize().multiplyScalar(size);
    const k = p.length / 3,
      light = 1.21 + rnd() * 0.56;
    for (const [a, b] of corners) {
      // Twist opposite tips out of the plane so a grazing view never reads
      // the entire spray as a single line.
      const bend = a * b * size * 0.17;
      p.push(
        x + side.x * a + up.x * b + bend * norm.x,
        y + side.y * a + up.y * b + bend * norm.y,
        z + side.z * a + up.z * b + bend * norm.z,
      );
      c.push(d.c[i] * light, d.c[i + 1] * light, d.c[i + 2] * light);
      n.push(norm.x, norm.y, norm.z);
    }
    idx.push(k, k + 1, k + 2, k + 2, k + 3, k);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
  }
  function finish() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('surfaceID', new THREE.Uint8BufferAttribute(new Uint8Array(p.length / 3).fill(M.LEAF), 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }
  return { add, finish };
}

// Recess only the visible leafy mass. Roots, limbs, casting geometry and
// physical obstacles keep their original coordinates.
export function leafCore(d) {
  const inset = d.id.startsWith('under') ? 0.045 : 0.105;
  if (/^(cedar|redwood|willow|beds)/.test(d.id)) return d;
  const p = d.p.slice();
  for (let i = 0; i < d.m.length; i++) {
    if (d.m[i] !== M.LEAF) continue;
    for (let j = i * 3; j < i * 3 + 3; j++) p[j] -= d.n[j] * inset;
  }
  return { ...d, p };
}

export function leavesGeometry(d, tips = false) {
  const rnd = random((tips ? 7903 : 1631) + d.id.length * 7 + d.id.charCodeAt(d.id.length - 1));
  const narrow = d.id.startsWith('redwood') || d.id.startsWith('cedar');
  const shrub = d.id.startsWith('under');
  const cards = sprays(d, rnd);
  const size = shrub ? 0.32 : narrow ? 0.5 : tips ? 0.64 : 0.81;
  if (tips) {
    // Fill the spaces between vertex clusters on large outer faces. Tiny
    // triangles inside the crown get few additional leaves.
    const radial = new THREE.Vector3();
    const density = /^(redwood|cherry|magnolia|ginkgo)/.test(d.id) ? 1.6 : 0.69;
    scatter(d, rnd, density, (point, normal, i) => {
      radial.set(point.x, narrow ? 0 : point.y - 7.4, point.z).normalize();
      if (normal.dot(radial) < -0.16) return;
      cards.add(point.x, point.y, point.z, i, size * (0.77 + rnd() * 0.49), normal);
    });
    return cards.finish();
  }
  const used = new Set();
  for (let j = 0; j < d.m.length; j++) {
    if (d.m[j] !== M.LEAF) continue;
    const i = j * 3,
      x = d.p[i],
      y = d.p[i + 1],
      z = d.p[i + 2];
    // Prefer the outer rim and undersides. Repeated pole vertices and buried
    // leaves would otherwise create stacks of almost coincident alpha cutouts.
    const dy = narrow ? 0 : y - (shrub ? 0.43 : 7.4);
    const facing = (d.n[i] * x + d.n[i + 1] * dy + d.n[i + 2] * z) / Math.max(0.01, Math.hypot(x, dy, z));
    if (shrub && y < 0.17) continue;
    if (rnd() > (shrub ? 1 : narrow ? 0.22 : 0.29) * (0.46 + 0.72 * facing)) continue;
    const s = 3.5 / size;
    const cell = Math.round(x * s) + Math.round(y * s) * 512 + Math.round(z * s) * 262144;
    if (used.has(cell)) continue;
    used.add(cell);
    cards.add(x, y, z, i, size * (0.74 + rnd() * 0.54));
  }
  return cards.finish();
}

function scatter(d, rnd, density, emit) {
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3();
  const point = new THREE.Vector3(),
    cross = new THREE.Vector3();
  for (let k = 0; k < d.i.length; k += 3) {
    const i = 3 * d.i[k];
    if (d.m[d.i[k]] !== M.LEAF) continue;
    a.fromArray(d.p, i);
    b.fromArray(d.p, 3 * d.i[k + 1]).sub(a);
    c.fromArray(d.p, 3 * d.i[k + 2]).sub(a);
    const count = Math.floor(cross.crossVectors(b, c).length() * 0.5 * density + rnd());
    cross.normalize();
    for (let j = 0; j < count; j++) {
      const u = Math.sqrt(rnd()),
        v = rnd() * u;
      point
        .copy(a)
        .addScaledVector(b, u - v)
        .addScaledVector(c, v);
      emit(point, cross, i);
    }
  }
}

// Scatter shoots on the actual hedge faces, including clipped corners and
// planters. Group them spatially so that distant paths need no cutout draws.
export function hedgeGeometry(d) {
  const rnd = random(3786);
  const cells = new Map();
  scatter(d, rnd, 10, (point, normal, i) => {
    if (normal.y < -0.45) return;
    const key = Math.floor(point.x / 36) + Math.floor(point.z / 36) * 1024;
    if (!cells.has(key)) cells.set(key, sprays(d, rnd));
    cells.get(key).add(point.x, point.y, point.z, i, 0.145 + rnd() * 0.102, normal);
  });
  return Array.from(cells.values(), (cell) => cell.finish());
}
