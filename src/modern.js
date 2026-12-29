// Yifu after refurbishment. The numbered views refer to the nine
// photographs keyed to the campus plan in docs/residences.md.
import { C, stone } from './materials.js';
import { rect } from './geo.js';
import { facades, roofDeck } from './architecture.js';
import { barrier, entryGlass, lights, stoop } from './exterior.js';
import { condenser } from './dorm-detail.js';
import { cx, cz, radius, yifuOutline, eastLine } from './yifu-plan.js';
import { westEntrance } from './yifu-front.js';
import { southeast, groundArc } from './yifu-curve.js';
import {
  wall,
  trim,
  frame,
  spandrel,
  glassBlue,
  dark,
  roof,
  cap,
  low,
  high,
  stack,
  pier,
  sash,
  pipe,
} from './yifu-skin.js';

const q = Math.PI / 2,
  sides = [-1, 1];
const divisions = 6;
const arc = (r, a, b, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [cx - r * Math.cos(t), cz - r * Math.sin(t)];
  });

function lowWing(g, model) {
  // A pier on the garden axis separates the two central windows in #2.
  const band = (mat, y, h, r, a = 0, b = Math.PI) => {
    const n = Math.max(2, Math.ceil((b - a) * 15));
    g.prism(mat, [...arc(r, a, b, n), ...arc(radius - 0.137, a, b, n).reverse()], y, h);
  };
  const r = radius + 0.374;
  band(wall, 0.038, 0.802, r);
  band(wall, 7.035, low - 7.035, r);
  band(trim, low - 0.037, 0.094, r + 0.037);
  band(cap, low + 0.051, 0.056, r + 0.066);
  for (let i = 0; i < divisions; i++) {
    const a = (i * Math.PI) / divisions,
      b = ((i + 1) * Math.PI) / divisions,
      mid = (a + b) / 2;
    const nearDoor = i === 0;
    for (let j = 0; j < 2; j++) {
      const y = j ? 4.921 : 0.839,
        h = j ? 2.147 : 2.272;
      const width = nearDoor && !j ? 3.851 : j ? 2.884 : 2.979;
      const theta = Math.asin(width / (2 * r));
      for (const [l, u] of [
        [a, mid - theta],
        [mid + theta, b],
      ])
        band(wall, y, h, r, l, u);
      g.frame(cx, cz, q + mid, () => {
        sash(g, 0, y, radius + 0.034, width, h, 4, i + j * 2, j === 0);
        const depth = Math.sqrt(r * r - (width * width) / 4) - radius;
        for (const s of sides)
          g.box(trim, s * (width / 2 + 0.014), y, radius + depth / 2, 0.084, h, depth + 0.018);
        if (!j) {
          g.box(spandrel, 0, 0.144, r + 0.01, width, 0.606, 0.076);
          if (i === 1 || i === 2 || i === 3) {
            const xs = i === 3 ? [-0.683, 0.635] : [i === 1 ? 0.65 : -0.683];
            for (const x of xs) {
              for (const s of [-1, 1]) g.box(C.grey, x + s * 0.264, 0.403, r + 0.292, 0.078, 0.359, 0.376);
              condenser(g, x, 0.791, r + 0.069);
            }
          }
        }
      });
    }
    const theta = Math.asin(2.884 / (2 * r));
    band(wall, 3.087, 1.857, r, a, mid - theta);
    band(wall, 3.087, 1.857, r, mid + theta, b);
    band(spandrel, 3.087, 1.76, r - 0.058, mid - theta, mid + theta);
    g.frame(cx, cz, q + mid, () => {
      g.box(trim, 0, 4.824, r + 0.009, 2.938, 0.079, 0.15);
      if (i === 3 || i === 4) pipe(g, 1.773, r - 0.082, low - 0.207);
    });
  }
  for (let i = 1; i < divisions; i++)
    g.frame(cx, cz, q + (i * Math.PI) / divisions, () =>
      pier(g, 0, 0.074, r + 0.015, 0.854, low + 0.107, 0.356),
    );
  const planter = [
    ...arc(radius + 2.49, 0.023, Math.PI - 0.052, 52),
    ...arc(radius + 0.338, 0.023, Math.PI - 0.052, 52).reverse(),
  ];
  g.prism(trim, planter, 0.043, 0.365, [], stone(0x665a42));
  g.line(wall, arc(radius + 2.478, 0.023, Math.PI - 0.052, 52), 0.404, 0.133, 0.054);
  // Reuse the planter edge for collision instead of a bounding box.
  model.solid(planter, [], 0.45);
  for (let i = 0; i < 140; i++)
    g.frame(cx, cz, q + 0.035 + (i * (Math.PI - 0.099)) / 139, () => {
      g.panel(0xb7bcb3, 0, 0.083, radius + 2.495, 0.015, 0.314);
    });
}

function upperWing(g) {
  // The northern drum carries paired angled lights. The two tall bays to
  // its east and one to its west are visible together with the dome (#2).
  const left = 98.06,
    right = 114.393,
    north = 26.311,
    south = 37.129,
    top = 17.674;
  const outline = rect(left, north, right, south);
  g.prism(wall, outline, low - 0.073, top - low - 0.311, [], roof);
  g.line(wall, outline, top - 0.399, 0.227, 0.393, true);
  g.line(cap, outline, top - 0.018, 0.267, 0.064, true);
  g.frame((left + right) / 2, north, Math.PI, () => {
    for (const [u, w, span] of [
      [-5.849, 3.72, 2.953],
      [-2.114, 3.686, 2.952],
      [5.726, 3.445, 2.132],
    ])
      stack(g, u, w, 2, 2, 5, { span });
    for (const s of sides) pier(g, s * 7.918, low - 0.071, 0.098, 0.776, top - low + 0.36, 0.512);
  });
  g.frame(left, (north + south) / 2, q, () => {
    for (const [x, w] of [
      [-3.228, 1.976],
      [0.074, 2.904],
      [3.273, 1.971],
    ]) {
      sash(g, x, 14.117, 0.041, w, 2.114, w < 2.6 ? 2 : 4, 4);
      g.box(spandrel, x, 12.088, 0.041, w, 1.954, 0.036);
    }
    for (const s of sides) pier(g, s * 5.097, low - 0.055, 0.121, 0.781, top - low + 0.251, 0.535);
    pipe(g, -4.622, 0.162, 13.88);
  });
  for (const [x, z, angle, w] of [
    [right, (north + south) / 2, -q, south - north],
    [(right + left) / 2, south, 0, right - left],
  ])
    g.frame(x, z, angle, () => {
      for (let i = 0; i < 4; i++)
        stack(g, ((i - 1.5) * w) / 4, w / 4, 3, 1, i, { span: Math.min(2.845, w / 4 - 0.617) });
      for (const s of sides) pier(g, s * (w / 2 - 0.361), low, 0.093, 0.601, top - low + 0.138, 0.511);
    });
  const r = 2.148,
    h = 18.247;
  g.frame(104.411, north - 0.638, Math.PI, () => {
    g.post(wall, 0, low - 0.089, 0, r, h - low + 0.089, 42);
    g.post(trim, 0, h - 0.067, 0, r + 0.041, 0.091, 42);
    g.post(cap, 0, h + 0.026, 0, r + 0.066, 0.052, 42);
    for (const s of sides) {
      g.frame(0, 0, -s * 0.247, () => {
        const plane = r + 0.018;
        for (const y of [9.399, 13.506]) {
          lights(g, 0, y, plane, 1.156, 2.405, {
            cols: 2,
            upper: 1,
            rows: [0.718, 1],
            pane: glassBlue,
            frame,
            solid: true,
          });
          g.box(trim, 0, y - 0.08, plane + 0.043, 1.239, 0.102, 0.198);
          g.box(frame, 0, y + 2.403, plane + 0.033, 1.167, 0.067, 0.108);
        }
        g.box(spandrel, 0, 11.849, plane - 0.032, 1.16, 1.59, 0.145);
      });
    }
  });
}

function laboratories(g, d, model) {
  const p = yifuOutline(d),
    court = d.holes[0],
    ground = yifuOutline(d, groundArc);
  const upper = [
    ...d.p.slice(0, 2),
    ...eastLine(0).reverse(),
    ...d.p.slice(10, 19),
    [98.17, 43.71],
    [98.06, 32.72],
    [114.391, 32.737],
    [114.391, 34.204],
    [139.43, 34.49],
    ...d.p.slice(22),
  ];
  g.prism(wall, ground, 0, 3.24, [court], wall, 0.924);
  g.prism(wall, p, 3.231, low - 3.231, [court], roof);
  g.prism(wall, upper, low, high - low, [court], roof);
  model.solid(ground, [court]);
  for (const ring of [p, court, upper]) {
    const last = ring === upper,
      inner = ring === court;
    facades(
      g,
      ring,
      (w, x, z) => {
        if (!inner && x < 115.02 && z < 38.11) return;
        if (last && x < 115 && z < 40.02) return;
        if (!inner && x >= 140.42 && x <= 154.75 && z > 39.61 && z < 60.774) return;
        if (w < 1.1) return;
        const top = inner || last ? high : low;
        if (!last) barrier(g, model, 0, 0.106, w, 0.396);
        const westReturn = !inner && x < 94 && z > 60 && w > 14;
        const nearEntrance = !inner && x < 96 && z < 55;
        const endWall =
          !inner && ((x > 134.91 && z > 60.78) || (x > 156.9 && z > 29.88) || (x > 154.74 && z >= 39.58));
        const north = !inner && z < 30 && x > 115.11 && x < 140;
        if (w > 2.38 && !endWall) {
          const n =
            nearEntrance && w > 10 ? 3 : Math.max(1, Math.round(w / (inner ? 4.34 : north ? 4.352 : 5.111)));
          const pitch = w / n;
          for (let i = 0; i < n; i++) {
            const u = (i + 0.5 - n / 2) * pitch;
            const start = last ? 2 : westReturn && !i ? 1 : 0;
            const narrow = (nearEntrance && w < 6) || (x < 97 && w > 9 && i !== 1);
            if (nearEntrance && w < 6 && !last && start === 0) {
              stack(g, u, pitch, 1, 1, i, { span: 1.763 });
              continue;
            }
            stack(g, u, pitch, start, (inner || last ? 3 : 2) - start, i, {
              span: Math.min(pitch - 0.73, narrow ? 1.679 : 3.097),
            });
          }
        }
        if (!last && !westReturn) g.box(spandrel, 0, 0.039, 0.096, w, 0.218, 0.251);
        const fin = (u, width = 0.443) =>
          pier(g, u, last ? low : 0.062, 0.145, width, last ? high - low + 0.15 : top + 0.063, 0.498);
        if (endWall || w > 6 || nearEntrance) {
          for (const s of sides) {
            if (westReturn && !last && s < 0) continue;
            fin(s * (w / 2 - 0.24), endWall || nearEntrance ? 0.652 : 0.396);
          }
        }
        if (w > 6.21 && !last && !inner)
          pipe(g, w / 2 - 0.665, 0.348, nearEntrance || north ? low - 0.31 : high - 0.281);
        if (inner || last || nearEntrance || north) {
          g.box(wall, 0, top - 0.068, 0.063, w + 0.058, 0.225, 0.327);
          g.box(cap, 0, top + 0.153, 0.061, w + 0.086, 0.059, 0.37);
        }
      },
      inner,
      0.007,
    );
  }
  // The side doorway is retained at the end of the existing footpath.
  g.frame(93.76, 56.51, q, () => {
    g.box(wall, 0, 0.08, 0.127, 2.905, 3.824, 0.319);
    entryGlass(g, 0, 0.362, 0.309, 2.084, 2.896, { frame, pane: dark });
    g.box(trim, 0, 3.424, 0.77, 2.889, 0.206, 1.682);
    stoop(g, model, 2.683, 0, 1.199, 0.362, 2, 0.332, true);
    barrier(g, model, 0, 0.198, 2.54, 0.402);
  });
  g.line(trim, court, 0.092, 0.71, 0.128, true);
  roofDeck(g, 125.81, 61.59, 10.39, 2.31, high, 0.019, 5);
  roofDeck(g, 147.75, 35.42, 6.74, 2.22, high);
  g.line(
    cap,
    [
      [120.4, 61.6],
      [116, 61.5],
      [116, 57.3],
    ],
    high + 0.031,
    0.33,
    0.205,
  );
  g.line(
    cap,
    [
      [144.63, 35.46],
      [126.5, 35.51],
      [126.4, 37.3],
    ],
    high + 0.031,
    0.33,
    0.205,
  );
}

export function yifu(g, d, model) {
  laboratories(g, d, model);
  lowWing(g, model);
  upperWing(g);
  westEntrance(g, model);
  southeast(g, model);
}
