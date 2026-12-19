import { byID, circle, direction, dist, lerp, rect, side, transform } from './geo.js';
import { C, stone } from './materials.js';
import { triangulate } from './mesh.js';

const path = byID.get(1207987638).p;
const lake = byID.get(368392993).p;
const hut = byID.get(1207987637).p;
export const bridgeHeight = 0.37;
const slabHalf = 1.215,
  railHalf = 1.065;
const baseHalf = 2.093,
  postHalf = 0.119;
export const columnHalf = 1.815;
const pale = stone(0xc7c0b2),
  trim = stone(0xd9d1c2),
  reveal = stone(0x989084);
export const pavilionCenter = lerp(hut[0], hut[2], 0.5);
export const pavilionAngle = direction(hut[0], hut[1]);
const pavilion = transform(...pavilionCenter, pavilionAngle);
export const pavilionFloor = rect(-baseHalf, -baseHalf, baseHalf, baseHalf).map((p) => pavilion(...p));

// Only the first three spans cross water. The last two edges of the mapped
// pier are the dry footpath from the bank to the road by Zhongxing Building.
const bankIndex = lake.findIndex((v) => dist(v, path[3]) < 0.01);
export const westShore = lake[bankIndex];
const bankAxis = direction(lake[bankIndex + 1], lake[bankIndex - 1]);
const bank = transform(...westShore, bankAxis - Math.PI / 2);
const westEnd = bank(-0.305, 0);
const entry = pavilion(-baseHalf, 0);
export const PIER = [
  entry,
  pavilion((path[1][0] - pavilionCenter[0]) / Math.cos(pavilionAngle), 0),
  [...path[2]],
  westEnd,
];
export const westPath = [path.at(-1), path.at(-2), bank(-0.34, 0)];

// Each bend uses the intersection of its two offsets. The paving, rail posts,
// fascia, cut-outs and walkable polygon all share these same cross sections.
const offsets = PIER.map((p, i) => {
  if (!i) return side(PIER[0], PIER[1], 1);
  if (i === PIER.length - 1) return [Math.cos(bankAxis), Math.sin(bankAxis)];
  const a = side(PIER[i - 1], p, 1),
    b = side(p, PIER[i + 1], 1);
  const d = 1 + a[0] * b[0] + a[1] * b[1];
  return [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
});
const offset = (w) => PIER.map(([x, z], i) => [x + offsets[i][0] * w, z + offsets[i][1] * w]);
const outline = (w) => [...offset(w), ...offset(-w).reverse()];
export const slab = outline(slabHalf);
// Finish the pair of rails on the pavilion's column line. At the bank,
// set the last post back so even its outer corner sits on the stone deck.
function railPath(width) {
  const p = offset(width);
  p[0] = pavilion(-columnHalf, width);
  const last = p.at(-1),
    prev = p.at(-2);
  p[p.length - 1] = lerp(last, prev, 0.17 / dist(last, prev));
  return p;
}
export const rails = [railPath(railHalf), railPath(-railHalf)];
const westStep = rect(-0.655, -slabHalf, -0.305, slabHalf).map((p) => bank(...p));
const eastStep = rect(baseHalf, -1.33, baseHalf + 0.37, 1.33).map((p) => pavilion(...p));
const northStep = rect(-1.26, -baseHalf - 0.37, 1.26, -baseHalf).map((p) => pavilion(...p));

// Stop the timber shore rail on either side of the landing. Do not leave
// a segment across the pavilion or a post inside the stone balustrade.
export function shoreRail(a, b) {
  const gap = slabHalf + 0.115;
  if (a === westShore) return [lerp(a, b, gap / dist(a, b)), b];
  if (b === westShore) return [a, lerp(b, a, gap / dist(a, b))];
  if (dist(a, hut[0]) < 0.01 || dist(a, hut[3]) < 0.01) return null;
  if (dist(b, hut[0]) < 0.01) return [a, lerp(b, a, 0.41 / dist(a, b))];
  if (dist(a, hut[2]) < 0.01) return [lerp(a, b, 0.43 / dist(a, b)), b];
  return [a, b];
}

function paving(g) {
  g.walls(reveal, slab, -0.04, 0.298);
  g.flat(reveal, slab, -0.04, [], true);
  g.walls(pale, slab, 0.258, bridgeHeight - 0.258);
  const left = offset(slabHalf),
    right = offset(-slabHalf);
  for (let i = 1; i < PIER.length; i++) {
    const a = PIER[i - 1],
      b = PIER[i],
      length = dist(a, b);
    const n = Math.max(2, Math.round(length / 0.86));
    // Keep the middle flags square. Only the end stones fan out to the mitre.
    const project = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / length;
    const station = (edge, t) => {
      const p = edge[i - 1],
        q = edge[i],
        start = project(p),
        end = project(q);
      const along =
        length * t +
        start * Math.max(0, 1 - (length * t) / 1.85) +
        (end - length) * Math.max(0, 1 - (length * (1 - t)) / 1.85);
      return lerp(p, q, (along - start) / (end - start));
    };
    for (let j = 0; j < n; j++) {
      const a = j / n,
        b = (j + 1) / n;
      // Flush stone flags with inlaid transverse joints, not overlapping caps.
      for (const [lo, hi, color] of [
        [a, b - 0.018 / n, (i + j) % 2 ? trim : stone(0xd4cdbf)],
        [b - 0.018 / n, b, reveal],
      ]) {
        g.flat(
          color,
          [station(left, lo), station(right, lo), station(right, hi), station(left, hi)],
          bridgeHeight,
        );
      }
    }
  }
  g.prism(pale, pavilionFloor, -0.056, bridgeHeight + 0.056, [], stone(0xd6cfc1));
  for (const p of [westStep, eastStep, northStep]) g.prism(C.concrete, p, 0.047, 0.18, [], trim);
}

const opening = (x, y, w, h, cut) => [
  [x - w + cut, y - h],
  [x + w - cut, y - h],
  [x + w, y - h + cut],
  [x + w, y + h - cut],
  [x + w - cut, y + h],
  [x - w + cut, y + h],
  [x - w, y + h - cut],
  [x - w, y - h + cut],
];

// The short returns at the pavilion have room for one opening.
function panel(g, length, start = postHalf, end = postHalf, short = false) {
  const h = bridgeHeight,
    half = 0.065;
  const band = (material, y, rise, depth) => {
    g.box(material, (length + start - end) / 2, h + y, 0, length - start - end, rise, depth);
  };
  band(pale, 0.115, 0.086, 0.158);
  band(trim, 0.619, 0.047, 0.149);
  band(pale, 0.819, 0.112, 0.153);
  band(trim, 0.931, 0.029, 0.157);
  const center = (length + start - end) / 2,
    span = length - start - end;
  if (!short) {
    g.box(reveal, center, h + 0.666, 0, 0.12, 0.089, 0.105);
    g.box(pale, center, h + 0.755, 0, 0.192, 0.064, 0.123);
  }
  const holes = (short ? [0] : [-1, 1]).map((s) =>
    opening(center + s * span * 0.238, h + 0.412, short ? 0.14 : Math.min(0.234, span * 0.15), 0.11, 0.038),
  );
  for (const sign of [-1, 1]) {
    const z = sign * half;
    const face = [
      [start, h + 0.201],
      [length - end, h + 0.201],
      [length - end, h + 0.619],
      [start, h + 0.619],
    ];
    const [pts, indices] = triangulate(face, holes);
    const k = g.mat.length;
    for (const [x, y] of pts) g.vertex([x, y, z], [0, 0, sign], pale);
    for (let j = 0; j < indices.length; j += 3)
      g.idx.push(
        k + indices[j],
        k + indices[sign > 0 ? j + 1 : j + 2],
        k + indices[sign > 0 ? j + 2 : j + 1],
      );
  }
  for (const p of holes) {
    const cx = (p[0][0] + p[1][0]) * 0.5;
    const rim = p.map(([x, y]) => [cx + (x - cx) * 1.13, h + 0.412 + (y - h - 0.412) * 1.22]);
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length,
        a = p[i],
        b = p[j];
      g.face(
        reveal,
        [...a, half + 0.017],
        [...b, half + 0.017],
        [...b, -half - 0.017],
        [...a, -half - 0.017],
      );
      for (const s of [-1, 1]) {
        const f = [
          [...rim[i], s * half],
          [...rim[j], s * half],
          [...b, s * (half + 0.017)],
          [...a, s * (half + 0.017)],
        ];
        g.face(trim, ...(s === 1 ? f : f.reverse()));
      }
    }
  }
}

// A bent post has two full, square contact faces, one perpendicular to
// each adjacent panel. A rotated box would leave wedges of daylight.
function newel(g, x, z, angle, turn, plain) {
  const h = bridgeHeight,
    c = Math.cos(turn),
    s = Math.sin(turn);
  g.frame(x, z, angle, () => {
    const tier = (material, half, y, rise) => {
      if (Math.abs(turn) < 1e-6) return g.box(material, 0, h + y, 0, half * 2, rise, half * 2);
      const edge = (w) => [
        [-half * c + w * s, half * s + w * c],
        [0, w / c],
        [half * c - w * s, half * s + w * c],
      ];
      g.prism(material, [...edge(half), ...edge(-half).reverse()], h + y, rise);
    };
    tier(reveal, 0.134, 0, 0.083);
    tier(pale, postHalf, 0.083, 0.912);
    tier(trim, 0.136, 0.995, 0.063);
    tier(pale, 0.1185, 1.058, 0.081);
    if (plain || Math.abs(turn) > 1e-6) return;
    for (const sign of [-1, 1]) {
      g.box(reveal, 0, h + 0.201, sign * 0.121, 0.116, 0.579, 0.012);
      g.box(trim, 0, h + 0.224, sign * 0.13, 0.08, 0.526, 0.014);
      g.box(trim, 0, h + 0.839, sign * 0.125, 0.155, 0.087, 0.024);
    }
  });
}
function rail(g, points) {
  const path = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      n = Math.max(1, Math.round(dist(a, b) / 2.16));
    for (let j = 0; j < n; j++) path.push(lerp(a, b, j / n));
  }
  path.push(points.at(-1));
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    const prev = path[Math.max(i - 1, 0)],
      next = path[Math.min(i + 1, path.length - 1)];
    const a = i ? direction(prev, p) : direction(p, next),
      b = i < path.length - 1 ? direction(p, next) : a;
    const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a)) * 0.5;
    newel(g, ...p, a + turn, turn, i === 0);
    if (!i) continue;
    g.frame(...prev, a, () => panel(g, dist(prev, p)));
  }
}

export function lakeBridge(g, model) {
  paving(g);
  for (const path of rails) rail(g, path);
  const n = PIER.length,
    longEdge = offset(railHalf),
    shortEdge = offset(-railHalf);
  for (let j = 0; j < n - 1; j++) {
    const w = dist(PIER[j], PIER[j + 1]),
      count = Math.max(1, Math.ceil(w / 4.35));
    for (let k = 0; k < count; k++) {
      if (j === 0 && k === 0) continue;
      const left = lerp(longEdge[j], longEdge[j + 1], k / count);
      const right = lerp(shortEdge[j], shortEdge[j + 1], k / count);
      const center = lerp(left, right, 0.5);
      g.frame(...center, direction(right, left), () => {
        const d = dist(left, right);
        g.box(reveal, 0, -0.19, 0, d, 0.15, 0.479);
        for (const sign of [-1, 1]) g.box(stone(0x8b857a), sign * d * 0.33, -1.99, 0, 0.328, 1.8, 0.383);
      });
    }
  }
  model.floors.push(
    ...[slab, pavilionFloor, westStep, eastStep, northStep].map((p, i) => ({
      p,
      y: i < 2 ? bridgeHeight : 0.227,
      bridge: true,
    })),
  );
  for (const s of [-1, 1]) {
    const a = railPath(s * (railHalf - 0.11)),
      b = railPath(s * (railHalf + 0.11));
    for (let j = 1; j < n; j++) model.solid([a[j - 1], b[j - 1], b[j], a[j]], [], 1.6);
    for (const t of [-1, 1])
      model.solid(circle(...pavilion(s * columnHalf, t * columnHalf), 0.224, 12), [], 3.5);
    const anchor = pavilion(-columnHalf, s * railHalf);
    g.frame(...anchor, pavilionAngle + (s * Math.PI) / 2, () =>
      panel(g, columnHalf - railHalf, postHalf, 0.126, true),
    );
    model.solid(
      rect(-columnHalf - 0.08, s * railHalf, -columnHalf + 0.08, s * columnHalf).map((p) => pavilion(...p)),
      [],
      1.6,
    );
  }
  // The south side of the pavilion faces open water; keep the north and east exits clear.
  const a = pavilion(-columnHalf, columnHalf);
  g.frame(...a, pavilionAngle, () => panel(g, 2 * columnHalf, 0.126, 0.126));
  model.solid(
    rect(-columnHalf, columnHalf - 0.071, columnHalf, columnHalf + 0.071).map((p) => pavilion(...p)),
    [],
    1.6,
  );
}
