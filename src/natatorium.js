// Indoor pool / table tennis hall on Nianci Lake. The tower is a pair of
// rounded corners flanking a single flat recessed curtain wall.
import { C, M, pigment, metal, glass, stone } from './materials.js';
import { block, facades } from './architecture.js';
import { barrier, bay, lights, plan, entryGlass } from './exterior.js';

const shell = stone(0xecd2a2),
  cream = stone(0xf1e4c5),
  shadow = stone(0x9f9176);
const windowFrame = metal(0xf1ecdd),
  blue = pigment(M.MIRROR_GLASS, 0x245578);
const joint = 0x938265,
  cap = metal(0xb6b3a0),
  pier = stone(0xc6bd9f);
const height = 14.34,
  half = 4.416,
  radius = 2.171,
  paneHalf = 1.591;

function roundStair(g, model) {
  const arc = (s, extra = 0) =>
    Array.from({ length: 13 }, (_, i) => {
      const a = (i * Math.PI) / 24,
        r = radius + extra;
      return [s * (half - radius + r * Math.cos(a)), r * Math.sin(a) - radius];
    });
  const side = (s, d = 0) => [[s * (half + d), -4.81], ...arc(s, d), [s * paneHalf, d]];
  const shape = (d = 0) => [...side(-1, d), [-paneHalf, -0.5], [paneHalf, -0.5], ...side(1, d).reverse()];
  g.prism(shell, shape(), 0.046, height - 0.046, [], 0xb0a691);
  g.prism(0x847663, shape(0.068), 0.043, 0.298);
  g.prism(cream, shape(0.034), height - 0.038, 0.094);
  model.solid(plan(g, shape(0.056)));
  for (const s of [-1, 1]) {
    for (const y of [1.95, 3.77, 5.606, 7.427, 10.46, 12.576])
      g.walls(joint, [...side(s, 0.014), ...side(s, -0.023).reverse()], y, 0.038);
    g.box(0x74624f, paneHalf * s, 0.322, -0.291, 0.057, height - 0.309, 0.547);
    g.box(cream, s * (paneHalf + 0.037), 0.252, 0.008, 0.081, height - 0.19, 0.087);
  }
  const w = paneHalf * 2 - 0.111;
  lights(g, 0, 0.363, -0.458, w, 12.445, {
    cols: 2,
    pane: blue,
    frame: 0x304952,
    bar: 0.046,
    solid: true,
    rows: Array.from({ length: 10 }, (_, j) => (j + 1) / 10),
    variation: 0.019,
  });
  g.box(metal(0xccd9d8), 0, 0.33, -0.265, 0.06, 12.589, 0.142);
  for (const y of [0.348, 4.083, 7.813, 10.309, 12.789]) g.box(0x294453, 0, y, -0.383, w, 0.076, 0.083);
  g.box(cream, 0, 0.286, -0.249, w + 0.107, 0.102, 0.638);
  for (let j = 0; j < 5; j++) {
    const y = 12.77 + j * 0.237;
    g.box(cap, 0, y, -0.263, w + 0.106, 0.078, 0.394);
    g.box(cream, 0, y + 0.032, -0.081, w + 0.152, 0.084, 0.083);
  }
  // Shallow metal awning on the west return, supported by inclined rods.
  g.frame(-half, -3.53, Math.PI / 2, () => {
    entryGlass(g, 0, 0.156, 0.067, 1.958, 2.72, { frame: 0x7d7d73, pane: C.deep, transom: 0.814 });
    g.box(cream, 0, 0.079, 0.374, 2.136, 0.078, 0.811);
    barrier(g, model, 0, 0.067, 2.054, 0.277);
    g.box(cap, 0, 3.143, 1.084, 2.487, 0.132, 2.187);
    g.box(cream, 0, 3.069, 2.077, 2.528, 0.194, 0.277);
    for (const s of [-1, 1]) {
      g.beam(0x919183, [s * 0.94, 4.526, 0], [s * 0.94, 3.239, 2.04], 0.029, 6);
      g.box(0x868778, s * 0.947, 3.082, 2.22, 0.092, 0.094, 0.032);
    }
  });
}

function lakeWall(g, model, w) {
  // Four large window bays and a blind end panel. Deep beams and piers
  // terminate at the tower rather than cutting across its blue glazing.
  const pitch = (w - 0.28) / 5;
  g.box(cream, 0, 0.054, 0.049, w, 12.082, 0.148);
  g.box(stone(0xa99e88), 0, 0.06, 0.183, w, 0.491, 0.303);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * pitch;
    if (i !== 4) {
      for (const [y, span, bottom, h, n] of [
        [0.443, 2.692, 1.372, 0.915, 6],
        [3.135, 4.671, 0.992, 2.115, 6],
        [7.806, 3.777, 2.077, 1.016, 5],
      ]) {
        bay(g, x, y, 0.138, pitch, span, pitch - 2.002, h, bottom, shell, {
          pane: glass(y > 7.7 ? 0x638698 : 0x405d65),
          cols: n,
          frame: windowFrame,
          rows: n === 6 && y > 3 ? [0.517, 1] : [1],
          depth: 0.186,
          solid: true,
          bar: 0.094,
          seed: i + 3,
          stoneSill: false,
        });
      }
    } else {
      g.box(shell, x, 0.47, 0.208, pitch, 11.094, 0.232);
    }
    for (const y of [3.236, 7.768]) {
      g.box(shadow, x, y, 0.342, pitch, 0.096, 0.233);
      g.box(cream, x, y + 0.095, 0.399, pitch, 0.093, 0.263);
    }
  }
  for (let j = -2.5; j <= 2.5; j++) {
    const x = j * pitch;
    g.box(pier, x, 0.11, 0.412, 0.555, 11.667, 0.839);
    g.box(cream, x, 0.26, 0.839, 0.364, 11.444, 0.195);
    g.box(shadow, x, 0.067, 0.471, 0.646, 0.403, 1.076);
    g.box(cream, x, 11.337, 0.451, 0.708, 0.344, 0.994);
    barrier(g, model, x, 0.477, 0.615, 0.992);
  }
  g.box(0x796f5d, 0, 11.553, 0.661, w + 0.56, 0.169, 1.333);
  g.box(cream, 0, 11.7, 0.634, w + 0.623, 0.348, 1.644);
  g.box(shadow, 0, 12.048, 0.651, w + 0.642, 0.068, 1.65);
  g.box(cream, 0, 12.109, 0.618, w + 0.657, 0.46, 1.694);
  g.box(cap, 0, 12.55, 0.625, w + 0.761, 0.1, 1.752);
  for (let i = 0; i < 32; i++) {
    const x = ((i - 15.5) * w) / 32;
    g.box(shadow, x, 11.557, 1.11, 0.042, 0.146, 0.55);
    g.box(cream, x, 11.569, 1.347, 0.169, 0.122, 0.132);
  }
  barrier(g, model, 0, 0.161, w, 0.409);
}

export function natatorium(g, d, model) {
  const p = [[-187.019, -91.125], ...d.p.slice(3)];
  block(
    g,
    { p },
    {
      style: 'sport',
      floors: 2,
      h: 12.16,
      wall: shell,
      doorSide: 'e',
      pitch: 6.34,
      filter: (x, z) => z < -110 || x > -139,
    },
  );
  model.solid(p);
  g.frame(-182.673, -86.464, 0.016, () => roundStair(g, model));
  g.frame(-158.055, -90.685, 0.01512, () => lakeWall(g, model, 40.352));
  facades(g, p, (w, x, z) => {
    if (x > -186 || w < 20) return;
    for (let j = 0; j < 4; j++) {
      const u = ((j - 1.5) * w) / 4;
      for (const y of [4.58, 9.889])
        bay(g, u, y - 0.71, 0.033, w / 4, 3.027, 3.162, 1.097, 0.71, shell, {
          cols: 3,
          rows: [1],
          frame: cap,
          pane: C.teal,
          stoneSill: false,
          solid: true,
        });
    }
    g.box(cap, 0, 11.614, 0.165, w, 0.19, 0.344);
  });
  g.box(0x94a8ac, -161.78, 12.15, -102.57, 34.5, 0.47, 6.4);
  for (let i = 0; i <= 14; i++) g.box(0xe4e2cf, -179 + i * 2.45, 12.6, -102.57, 0.095, 0.112, 6.37);
}
