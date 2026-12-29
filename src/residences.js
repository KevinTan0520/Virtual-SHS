// The two short blocks on Nianci Lake, the former athletics-side housing
// and the low service buildings have independent plans, not dorm galleries.
import { C, M, metal, pigment, stone } from './materials.js';
import { stackOfBalconies, lakeRooms, returnWall } from './lake-balconies.js';
import { facades, hip } from './architecture.js';
import { bay, lights, stoop } from './exterior.js';
import { downpipe, relief } from './longmen-detail.js';
import { bars, entrance, roomBay, base, rise } from './dorm-detail.js';
import {
  crest,
  eave,
  deck,
  edge,
  run,
  insetPlan,
  elevations,
  roofBand,
  roofCap,
  serviceRoof,
} from './dorm-roof.js';

const ochre = stone(0xf1daa7),
  cream = stone(0xf2e7d5),
  aluminium = metal(0xd4d4c8),
  plinth = stone(0x928e86),
  iron = metal(0x666d6e),
  red = pigment(M.REDROOF, 0xab4653);
const sides = [-1, 1];

function balcony(g, x, y, w, j) {
  const z = 1.024;
  g.box(cream, x, y - 0.184, z / 2, w, 0.19, z + 0.054);
  g.box(ochre, x, y, z, w, 0.827, 0.134);
  for (const s of sides) {
    const u = x + s * (w / 2 - 0.064);
    g.box(ochre, u, y, z / 2, 0.131, 0.829, z);
    g.box(iron, u, y + 1.021, z / 2, 0.047, 0.048, z);
    g.box(iron, u, y + 0.823, z, 0.044, 0.212, 0.044);
  }
  g.box(iron, x, y + 1.021, z, w, 0.048, 0.048);
  bars(g, x, y + 0.824, z, w, 0.202, 0.293, iron);
  lights(g, x - w * 0.147, y + 0.028, 0.04, 0.901, 2.534, { cols: 1, frame: aluminium, pane: C.deep });
  lights(g, x + w * 0.159, y + 0.833, 0.041, 0.975, 1.729, { cols: 1, frame: aluminium, seed: j });
  if (j === 4) {
    g.box(cream, x, y + 2.599, 0.641, w + 0.381, 0.178, 1.339);
    g.box(iron, x, y + 2.777, 0.641, w + 0.399, 0.056, 1.36);
  }
}

// View 8 fixes the curved balconies on the east house. S009 supplies
// the other elevations. S106 does not locate the number on the plan.
export function lakeside(g, d, model) {
  const west = d.id === 377203968;
  const p = d.p.filter((_, i) => i !== (west ? 3 : 16));
  const entry = west ? 2 : 15,
    stack = west ? 5 : 12;
  const slopes = west ? [0, 4, 6, 8, 10, 12, 14, 16, 17] : [1, 3, 7, 9, 11, 13, 17];
  // The small stepped returns stay vertical at the top of the skirt.
  const q = insetPlan(p, (i) => (slopes.includes(i) ? run : 0));
  const attic = insetPlan(p, (i) => (slopes.includes(i) ? 1.272 : 0));
  model.solid(p);
  g.prism(ochre, p, 0, eave - 0.219);
  g.prism(ochre, attic, eave - 0.008, crest - eave);
  roofCap(g, p, q);
  elevations(g, p, q, (i, w, l, r) => {
    if (!west && (i === 0 || i === 5)) {
      stackOfBalconies(g, i === 0 ? -1.681 : 0, i === 0 ? 3.291 : 3.579, i === 5);
      returnWall(g, w, false);
      g.box(plinth, 0, 0.043, 0.044, w, 0.486, 0.126);
    } else if (i === stack) {
      // The two eastern faces are visible in the older lake panorama.
      stackOfBalconies(g, -w * 0.201, Math.min(3.386, w * 0.463));
      for (let j = 0; j < 5; j++)
        roomBay(g, w * 0.244, j ? base + j * rise : 0, w * 0.409, j, { narrow: true, wall: ochre });
      g.box(plinth, 0, 0.034, 0.092, w, 0.434, 0.168);
      downpipe(g, w * 0.435, 0.242, eave - 0.104);
    } else if (i === entry) {
      g.frame(0, 0, 0, () => entrance(g, model, 3.416));
      for (let j = 1; j < 5; j++) {
        const y = base + j * rise;
        for (const s of sides)
          lights(g, s * 0.636, y + 0.327, 0.031, 0.821, 2.302, {
            cols: 1,
            rows: [0.5, 1],
            frame: aluminium,
            pane: C.sky,
          });
        g.box(edge, 0, y - 0.064, 0.074, w, 0.083, 0.196);
      }
      for (const s of sides) downpipe(g, s * (w / 2 - 0.234), 0.224, eave - 0.249);
    } else if (slopes.includes(i)) {
      const n = Math.max(1, Math.round(w / 3.664));
      const openings = lakeRooms(g, w, i, n, ochre);
      roofBand(g, w, openings, l, r, false, red);
      g.box(plinth, 0, 0.024, 0.123, w, 0.554, 0.104);
      for (let j = 1; j < 4; j++) g.box(edge, 0, base + j * rise, 0.163, w, 0.041, 0.067);
    } else {
      g.box(plinth, 0, 0.044, 0.018, w, 0.518, 0.077);
      returnWall(g, w, !west && [2, 8, 10].includes(i));
    }
    if (!slopes.includes(i) && (l || r))
      g.face(
        ochre,
        [-w / 2, eave, 0.006],
        [w / 2, eave, 0.006],
        [w / 2 + r, crest, 0.006],
        [-w / 2 + l, crest, 0.006],
      );
  });
  serviceRoof(
    g,
    [],
    west ? [[-252.46, -82.65, 4.41, 2.71, -0.09, 1.24]] : [[-222.72, -89.74, 4.49, 2.87, -0.037, 1.18]],
  );
}

// Narrow openings, paired leaves, round high vents and surface-mounted
// rainwater pipes along the court path. The other faces are less certain.
function vent(g, x) {
  const circle = (r) =>
    Array.from({ length: 20 }, (_, i) => [
      x + r * Math.cos((i * Math.PI) / 10),
      3.032 + r * Math.sin((i * Math.PI) / 10),
    ]);
  relief(g, iron, circle(0.208), 0.014, 0.051);
  relief(g, 0x2a3435, circle(0.156), 0.068, 0.016);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const v = (r, t) => [x + r * Math.cos(t + a), 3.032 + r * Math.sin(t + a)];
    relief(
      g,
      metal(0x6b7267),
      [v(0.027, 0.28), v(0.124, -0.086), v(0.143, 0.294), v(0.139, 0.943), v(0.031, 1.213)],
      0.087,
      0.016,
    );
  }
  relief(g, iron, circle(0.034), 0.105, 0.019);
}
export function activity(g, d, model) {
  const wall = stone(0xf3e5be);
  model.solid(d.p);
  g.prism(wall, d.p, 0, 3.575, [], C.roof);
  facades(g, d.p, (w, x, z) => {
    const front = z < -160;
    g.box(plinth, 0, 0.041, 0.079, w, 0.357, 0.187);
    g.box(C.ivory, 0, 3.37, 0.179, w + 0.64, 0.189, 0.495);
    g.box(iron, 0, 3.546, 0.176, w + 0.72, 0.077, 0.534);
    g.box(C.grey, 0, 3.606, -0.015, w + 0.18, 0.194, 0.198);
    g.box(aluminium, 0, 3.791, -0.024, w + 0.232, 0.076, 0.251);
    if (front || z > -152) {
      for (const u of [-6.973, -3.331, 1.847, 6.382]) vent(g, u);
      for (const u of [-7.799, -4.914, -1.397, 5.299, 7.831]) {
        lights(g, u, 1.05, 0.018, 0.677, 1.614, {
          cols: 2,
          rows: [1],
          pane: C.deep,
          frame: aluminium,
          solid: true,
        });
        for (const s of sides) g.box(C.ivory, u + s * 0.377, 0.991, 0.093, 0.081, 1.76, 0.2);
        g.box(C.ivory, u, 0.952, 0.134, 0.862, 0.104, 0.284);
      }
      if (front) {
        for (const u of [-2.846, 7.245]) {
          downpipe(g, u, 0.189, 3.279);
          g.beam(C.ivory, [u, 3.275, 0.219], [u, 3.4, 0.472], 0.078, 6);
        }
        g.frame(2.296, 0, 0, () => {
          g.box(iron, 0, 0.183, 0.12, 1.946, 2.308, 0.142);
          for (const s of sides) {
            g.box(C.lime, s * 0.455, 0.207, 0.214, 0.898, 2.188, 0.071);
            g.box(iron, s * 0.089, 1.073, 0.265, 0.049, 0.291, 0.057);
          }
          stoop(g, model, 2.151, 0, 0.617, 0.214, 1);
        });
        g.box(C.lime, -5.92, 0.896, 0.132, 0.649, 1.126, 0.233);
        g.box(iron, -5.661, 1.402, 0.26, 0.044, 0.106, 0.031);
      }
    } else {
      for (const s of sides) {
        lights(g, s * 1.826, 1.265, 0.047, 0.837, 1.338, { frame: C.trim, pane: C.pane });
        vent(g, s * 2.501);
      }
    }
  });
}

// The yellow flat-roofed building at the south bend of the track is
// separate from the two lakeside blocks (S135, S139).
export function trackHousing(g, d, model) {
  const top = base + 5 * rise,
    render = stone(0xf1dfb6);
  model.solid(d.p);
  g.prism(render, d.p, 0, top, [], deck);
  g.line(cream, d.p, top - 0.111, 0.229, 0.392, true);
  g.line(iron, d.p, top + 0.268, 0.274, 0.082, true);
  elevations(g, d.p, d.p, (i, w) => {
    const n = w > 20 ? 11 : 3,
      pitch = w / n;
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * pitch;
      for (let j = 0; j < 5; j++) {
        const y = j ? base + j * rise : 0;
        if (i === 0 && k === 0 && j) balcony(g, x, y, 3.282, j);
        else if (!j && ((i === 0 && k === 1) || (i === 1 && k === 5)))
          g.frame(x, 0, 0, () => entrance(g, model, 3.166));
        else
          roomBay(g, x, y, pitch, j, {
            narrow: k === 1 && n === 3,
            ac: n === 11 && k % 3 !== 1,
            height: rise + (j ? 0 : base),
            wall: render,
            seed: k + i,
          });
      }
    }
    g.box(plinth, 0, 0.043, 0.098, w, 0.249, 0.154);
    for (let j = 1; j < 5; j++) g.box(edge, 0, base + j * rise - 0.051, 0.173, w, 0.041, 0.052);
    downpipe(g, w / 2 - 0.233, 0.26, top);
    if (n === 11) downpipe(g, -pitch * 1.5, 0.252, top);
  });
  serviceRoof(
    g,
    [
      [-464, 45.3],
      [-426, 45.15],
    ],
    [
      [-458, 46.64, 3.43, 2.848, 0, 0.56],
      [-436, 46.47, 3.85, 2.68, 0, 0.84],
    ],
    top - 0.004,
  );
}

// Red roof groups immediately behind West A. The shared east wall of
// this block has no applied windows or projecting equipment.
export function guestHouse(g, d, model) {
  const top = base + 5 * rise;
  model.solid(d.p);
  g.prism(cream, d.p, 0, top, [], deck);
  elevations(g, d.p, d.p, (i, w) => {
    if (i === 10) return;
    if (i === 5) {
      entrance(g, model, 3.536);
      for (let j = 1; j < 5; j++)
        lights(g, 0, base + rise * j + 0.593, 0.029, 2.41, 2.008, { cols: 3, pane: C.deep, frame: iron });
    } else if (w > 3) {
      const n = Math.max(1, Math.round(w / 3.864));
      for (let j = 0; j < 5; j++) {
        for (let k = 0; k < n; k++) {
          const span = w / n,
            room = (k + 0.5 - n / 2) * span;
          bay(
            g,
            room,
            base + j * rise,
            0.024,
            span,
            rise,
            span * (i === 0 ? 0.41 : 0.724),
            1.731,
            0.734,
            cream,
            {
              frame: iron,
              cols: 3,
              rows: [0.794, 1],
              stoneSill: plinth,
              seed: k + j,
              depth: 0.153,
            },
          );
        }
        if (i === 3 || i === 7) g.box(0x9f988e, 0, base + j * rise + 0.123, 0.151, w, 0.483, 0.097);
      }
      g.box(plinth, 0, 0.029, 0.072, w, base - 0.023, 0.2);
      downpipe(g, w / 2 - 0.19, 0.27, top - 0.28);
    }
    g.box(iron, 0, top - 0.263, 0.06, w + 0.113, 0.182, 0.395);
  });
  for (const [x, z, w] of [
    [-456.28, -149.31, 19.87],
    [-433.19, -149.04, 18.973],
  ]) {
    g.frame(x, z, 0.016, () => {
      hip(g, 0, 0, w, 12.178, top + 0.1, 2.353, pigment(M.REDROOF, 0x9a4846), 2.21);
      g.box(cream, 0, top + 1.524, 0, 4.69, 2.073, 4.86);
      hip(g, 0, 0, 5.334, 5.48, top + 3.592, 0.931, red);
      for (const s of sides) {
        g.frame(0, 0, s > 0 ? 0 : Math.PI, () => {
          lights(g, 0, top + 2.473, 2.47, 2.633, 0.681, { cols: 4, rows: [1], frame: iron });
        });
      }
    });
  }
  for (const [x, z] of [
    [-467.411, -150.239],
    [-444.468, -150.037],
    [-422.361, -150.52],
  ])
    hip(g, x, z, 4.367, 9.62, top + 0.076, 1.199, red);
}
