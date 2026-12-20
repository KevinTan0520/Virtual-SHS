import { circle, mix, rect, transform } from './geo.js';
import { M, metal, pigment } from './materials.js';
import { barrier, plan } from './exterior.js';

// One surveyed enclosure, two playing areas. Leave space behind each goal
// for the net and a clear way around the west end of the divider.
export const eastField = {
  id: 368388951,
  frame: [-112.61, -91.21, 0.017],
  centers: [-16.3, 16.3],
  width: 18,
  length: 28,
};
const site = transform(...eastField.frame);
const half = eastField.length / 2,
  side = eastField.width / 2,
  fenceEnd = 32.5,
  fenceSide = 10.8,
  turf = 0.14,
  paint = 0xfaf9ed,
  line = 0.08,
  post = 1.5 + line / 2,
  outside = post + line / 2;

function quarter(x, z, sx, sz, radius, n) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i * Math.PI) / (2 * n);
    return [x + sx * radius * Math.cos(a), z + sz * radius * Math.sin(a)];
  });
}

// The two maps use the same centre circles, halfway lines and penalty areas
// as the 3D pitch. Both quarter circles are centred on the outside of a post.
function markings(draw) {
  // Straight segments keep the paint a constant width right up to a corner.
  for (const s of [-1, 1]) {
    draw([
      [-side, s * half],
      [side, s * half],
    ]);
    draw([
      [side * s, -half],
      [side * s, half],
    ]);
  }
  draw([
    [-side, 0],
    [side, 0],
  ]);
  draw(circle(0, 0, 3, 56), true);
  for (const s of [-1, 1])
    draw([
      ...quarter(-outside, half * s, -1, -s, 6, 20),
      ...quarter(outside, half * s, 1, -s, 6, 20).reverse(),
    ]);
}

export function mapFutsal(draw) {
  for (const z of eastField.centers)
    markings((p, closed) => draw((closed ? [...p, p[0]] : p).map(([u, v]) => site(u, z + v))));
}

function goal(g, model) {
  const tubing = metal(0xf5f6f0),
    brace = metal(0xd2d9d5),
    net = 0xe1e7d8;
  // Local +z points out of play. The clear opening is 3 m by 2 m.
  for (const s of [-1, 1]) {
    const x = post * s;
    g.box(tubing, x, turf, 0, line, 2, line);
    g.box(brace, x, turf, 0.58, 0.045, 0.045, 1.16);
    g.box(brace, x, turf + 1.99, 0.37, 0.04, 0.04, 0.74);
    g.beam(brace, [x, turf + 0.03, 1.15], [x, turf + 2, 0.72], 0.019, 6);
    barrier(g, model, x, 0.56, line, 1.2, 2.22);
  }
  g.box(tubing, 0, turf + 2, 0, 2 * outside, line, line);
  g.box(brace, 0, turf, 1.14, 2 * post, 0.055, 0.05);
  g.box(brace, 0, turf + 1.99, 0.72, 2 * post, 0.04, 0.04);
  barrier(g, model, 0, 1.02, 2 * post, 0.27, 2.18);
  // Both sets of cords meet on the same two slopes of the slack net.
  const back = (y) => mix(1.14, 0.72, y / 2) + 0.082 * (1 - Math.abs(y - 1));
  for (let j = 1; j < 14; j++) {
    const y = (2 * j) / 14,
      z = back(y);
    g.box(net, 0, turf + y, z, 2 * post, 0.011, 0.011);
    for (const s of [-1, 1]) g.box(net, post * s, turf + y, z / 2, 0.011, 0.011, z);
  }
  for (let i = 1; i < 5; i++) g.box(net, 0, turf + 2, 0.144 * i, 2 * post, 0.011, 0.011);
  for (let i = 0; i <= 22; i++) {
    const u = mix(-post, post, i / 22);
    g.box(net, u, turf + 2, 0.36, 0.011, 0.011, 0.72);
    for (const y of [0, 1]) g.beam(net, [u, turf + y, back(y)], [u, turf + y + 1, back(y + 1)], 0.007, 4);
  }
  for (const s of [-1, 1])
    for (let j = 1; j < 7; j++)
      for (const y of [0, 1])
        g.beam(
          net,
          [s * post, turf + y, (back(y) * j) / 7],
          [s * post, turf + y + 1, (back(y + 1) * j) / 7],
          0.007,
          4,
        );
}

function court(g, model) {
  for (let i = 0; i < 8; i++) {
    const z = mix(-half, half, i / 8);
    g.flat(pigment(M.STRIPE, i % 2 ? 0x518852 : 0x5b9259), rect(-side, z, side, z + half / 4), turf);
  }
  markings((p, closed) => g.strip(paint, p, turf + 0.012, line, closed));
  g.flat(paint, circle(0, 0, 0.1, 16), turf + 0.014);
  for (const s of [-1, 1])
    g.frame(0, s * half, s > 0 ? 0 : Math.PI, () => {
      for (const x of [-side, side]) {
        g.strip(paint, quarter(x, 0, -Math.sign(x), -1, 0.25, 9), turf + 0.012, line);
        const u = x - Math.sign(x) * 5;
        g.flat(paint, rect(u - 0.04, 0.08, u + 0.04, 0.48), turf + 0.012);
      }
      for (const d of [6, 10]) g.flat(paint, circle(0, -d, 0.06, 12), turf + 0.014);
      for (const x of [-5, 5]) g.flat(paint, circle(x, -10, 0.05, 10), turf + 0.014);
      g.flat(paint, rect(-0.2, -5.04, 0.2, -4.96), turf + 0.012);
      goal(g, model);
    });
}

// The fine mesh is made of narrow rods, visible from either side in glTF.
function screen(g, model, x, z, angle, length, h) {
  const frame = metal(0x28594f),
    wire = 0x3a675d;
  g.frame(x, z, angle, () => {
    barrier(g, model, length / 2, 0, length, 0.096, turf + h);
    const spans = Math.ceil(length / 3.7);
    for (let i = 0; i <= spans; i++) {
      // End screens already provide the four taller corner posts.
      const u = (i * length) / spans;
      if (angle && Math.abs(z + u) === fenceEnd) continue;
      g.post(frame, u, turf, 0, 0.054, h + 0.06, 8);
      g.post(frame, u, turf, 0, 0.084, 0.21, 8);
    }
    for (const y of [0.12, h * 0.52, h]) g.box(frame, length / 2, turf + y, 0, length, 0.043, 0.044);
    const n = Math.ceil(length / 0.24),
      rows = Math.ceil(h / 0.22);
    for (let i = 1; i < n; i++)
      g.beam(wire, [(i * length) / n, turf, 0], [(i * length) / n, turf + h, 0], 0.007, 4);
    for (let i = 1; i < rows; i++) {
      const y = turf + (i * h) / rows;
      g.beam(wire, [0, y, 0], [length, y, 0], 0.007, 4);
    }
  });
}

export function futsal(g, model) {
  g.frame(...eastField.frame, () => {
    const field = rect(-10.98, -32.65, 10.98, 32.65);
    g.prism(0x737e72, field, 0.042, turf - 0.048, [], pigment(M.STRIPE, 0x427759));
    model.floors.push({ p: plan(g, field), y: turf });
    for (const z of eastField.centers) g.frame(0, z, 0, () => court(g, model));
    // The short footpath from the tree-lined road meets the west fence at z ≈ 1 m.
    for (const s of [-1, 1]) screen(g, model, -fenceSide, fenceEnd * s, 0, 2 * fenceSide, 4.28);
    screen(g, model, -8.2, 0, 0, fenceSide + 8.2, 3.86);
    screen(g, model, fenceSide, -fenceEnd, Math.PI / 2, 2 * fenceEnd, 3.56);
    screen(g, model, -fenceSide, -fenceEnd, Math.PI / 2, fenceEnd - 0.57, 3.56);
    screen(g, model, -fenceSide, 2.38, Math.PI / 2, fenceEnd - 2.38, 3.56);
    g.box(metal(0x28594f), -fenceSide, 3.64, 0.905, 0.12, 0.095, 3.01);
    g.box(0xb8b49d, -11.185, 0.048, 0.93, 0.49, 0.077, 2.38);
  });
}
