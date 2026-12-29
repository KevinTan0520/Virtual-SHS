// East face of the low red brick house beside the dormitories (photo 9).
// Profile, height and the return of the two roofs at the back are estimates.
import { C, metal, pigment, M, stone, tint } from './materials.js';
import { eachEdge, lerp, dist, direction } from './geo.js';
import { hip } from './architecture.js';
import { lights, barrier, landing, stoop } from './exterior.js';
import { downpipe } from './longmen-detail.js';
import { annexAxis, annexFootprint as footprint, annexOutline } from './residential-site.js';

const brick = pigment(M.BRICK, 0xaf5949),
  parapet = pigment(M.BRICK, 0xc16c51),
  tile = pigment(M.REDROOF, 0xa14f3c),
  ridge = 0x8a4334;
const lintel = stone(0xe0dbcf),
  stoneBase = stone(0xaaa79c),
  timber = 0x53352f,
  joinery = metal(0x473e3a),
  flashing = metal(0x7d8080);
const level = 0.718,
  cornice = 3.978;
const sides = [-1, 1];

function window(g, x, z, w, cols = 1) {
  const y = 1.579,
    h = 1.74;
  lights(g, x, y, z + 0.019, w, h, {
    cols,
    rows: [0.813, 1],
    frame: joinery,
    solid: true,
    pane: C.deep,
    bar: 0.058,
  });
  g.box(lintel, x, y - 0.113, z + 0.091, w + 0.239, 0.126, 0.241);
  g.box(lintel, x, y + h - 0.003, z + 0.038, w + 0.235, 0.234, 0.144);
  for (const s of sides) g.box(tint(brick, 0.916), x + s * (w / 2 + 0.03), y, z + 0.049, 0.069, h, 0.116);
}

function door(g, x) {
  const z = -2.497;
  g.box(joinery, x, level, z, 1.724, 2.626, 0.117);
  lights(g, x, level + 2.222, z + 0.069, 1.572, 0.349, {
    frame: timber,
    cols: 2,
    rows: [1],
    pane: C.deep,
    bar: 0.041,
  });
  g.box(lintel, x, level + 2.618, z + 0.052, 1.933, 0.196, 0.195);
  for (const s of sides) {
    const u = x + s * 0.386;
    g.box(0x694435, u, level, z + 0.071, 0.754, 2.204, 0.095);
    for (const [h, a] of [
      [0.146, 0.471],
      [0.771, 0.804],
      [1.725, 0.331],
    ]) {
      for (const dir of sides) {
        const c = u + dir * 0.162;
        g.box(0x462c25, c, level + h, z + 0.123, 0.244, a, 0.019);
        g.box(0x614033, c, level + h + 0.028, z + 0.136, 0.189, a - 0.057, 0.024);
      }
    }
    g.box(metal(0xd2ceb8), x + s * 0.123, level + 1.017, z + 0.177, 0.039, 0.244, 0.075);
    g.box(metal(0xd2ceb8), x + s * 0.165, level + 1.204, z + 0.223, 0.132, 0.034, 0.039);
  }
}

function terrace(g, model) {
  landing(g, model, 0, -1.598, 6.469, 1.93, level, stoneBase);
  for (const s of sides) {
    const u = s * 2.075;
    door(g, s * 1.914);
    window(g, s * 0.632, -2.522, 0.609);
    g.box(stoneBase, u, 0.041, -0.633, 2.277, 0.661, 0.213);
    g.box(parapet, u, level, -0.641, 2.239, 0.941, 0.188);
    g.box(lintel, u, level + 0.941, -0.641, 2.297, 0.08, 0.24);
    g.box(lintel, s * 0.979, level, -0.638, 0.094, 1.014, 0.216);
    barrier(g, model, u, -0.64, 2.249, 0.225, 1.75);
    downpipe(g, s * 3.109, -0.29, 3.783);
    g.beam(C.ivory, [s * 3.109, 3.757, -0.29], [s * 3.109, cornice, -0.06], 0.068, 7);
  }
  stoop(g, model, 1.816, -0.666, -0.365, level, 4, 0.299, false, stone(0xbdb7a9));
  g.box(metal(0x322e2c), 0, 0.881, -2.448, 0.614, 0.406, 0.083);
  for (const x of [-0.138, 0.138]) g.box(0x309886, x, 2.545, -2.476, 0.269, 0.17, 0.038);
}

function roofBay(g, shape, tip) {
  // The corners of the bay are chamfered, including the eaves.
  const high = [tip, 5.085, -1.292];
  g.prism(lintel, shape, cornice - 0.155, 0.16);
  g.line(flashing, shape, cornice - 0.041, 0.132, 0.109, true, 0.048);
  eachEdge(shape, (a, b) => {
    const p = [a[0], cornice + 0.05, a[1]],
      q = [b[0], cornice + 0.05, b[1]];
    g.face(tile, p, q, high);
    g.beam(ridge, p, high, 0.086, 7);
    for (let i = 1; i < 8; i++) {
      const along = (pt) => pt.map((v, k) => v + ((high[k] - v) * i) / 8 + (k === 1 ? 0.026 : 0));
      g.beam(0x8a493b, along(p), along(q), 0.021, 4);
    }
  });
}

export function annex(g, d, model) {
  model.solid(annexOutline);
  g.frame(...annexAxis, () => {
    g.prism(stoneBase, footprint, 0, level);
    g.prism(brick, footprint, level, cornice - level);
    g.line(lintel, footprint, level - 0.097, 0.082, 0.088, true);
    // The front recess opens to a common landing with steps at the centre.
    terrace(g, model);
    window(g, -4.865, 0, 2.061, 2);
    for (const i of [6, 7, 8]) {
      const a = footprint[i],
        b = footprint[i + 1];
      g.frame(...lerp(a, b, 0.5), direction(a, b), () => window(g, 0, 0, i === 7 ? 0.847 : 0.647));
    }
    for (const i of [0, 9, 10]) {
      const a = footprint[i],
        b = footprint[(i + 1) % footprint.length];
      const w = dist(a, b),
        n = i === 10 ? 4 : 5;
      g.frame(...lerp(a, b, 0.5), direction(a, b), () => {
        for (let j = 0; j < n; j++) window(g, ((j + 0.5) / n - 0.5) * w, 0, 1.483, 2);
        downpipe(g, -w / 2 + 0.284, 0.155, 3.793);
      });
    }
    hip(g, 0, -10.621, 14.796, 17.235, cornice + 0.064, 2.066, tile, 4.52);
    roofBay(
      g,
      [
        [-7.383, 0.192],
        [-6.885, 0.389],
        [-2.948, 0.389],
        [-2.948, -4.19],
        [-7.383, -4.19],
      ],
      -5.197,
    );
    roofBay(
      g,
      [
        [2.974, -0.748],
        [3.893, 0.484],
        [6.257, 0.484],
        [7.351, -0.792],
        [7.351, -4.19],
        [2.974, -4.19],
      ],
      5.062,
    );
    g.box(lintel, 0, cornice - 0.152, -2.193, 6.928, 0.148, 0.686);
    g.box(flashing, 0, cornice - 0.053, -1.915, 6.896, 0.093, 0.159);
  });
}
