// Yifu laboratory. The stepped entrance, low semicircle and observatory
// belong to the same documented pre-refurbishment exterior.
import { C, glass, metal, stone, tint } from './materials.js';
import { eachEdge, rect } from './geo.js';
import { facades, roofDeck } from './architecture.js';
import { barrier, bay, entryGlass, lights, stoop } from './exterior.js';
import { downpipe } from './longmen-detail.js';
import { bend, cx, cz, radius, yifuOutline } from './yifu-plan.js';
import { westEntrance } from './yifu-front.js';

const wall = stone(0xf2e2b9),
  ash = stone(0xb9bfc1),
  rim = metal(0x909794),
  frame = metal(0x586264),
  pane = glass(0x556b76),
  roof = stone(0x959891);
const height = 4.18,
  low = 2 * height,
  high = 3 * height;

function ribbon(g, w, n, level, offset = 0, narrow = false) {
  const pitch = w / n;
  const y = level * height;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch;
    const clear = Math.min(pitch - 0.524, pitch * (narrow ? 0.44 : 0.772));
    const seed = i + level * 4 + 3;
    bay(g, x, y + 0.03, offset + 0.012, pitch, height - 0.03, clear, 2.2, 0.954, wall, {
      pane: (k, j) =>
        (k + seed) % 6 === 0 && !j ? glass(0x969890) : tint(pane, 0.85 + 0.058 * ((k + seed + j) % 6)),
      cols: Math.max(1, Math.round(clear / 1.02)),
      bar: 0.068,
      frame,
      rows: [0.743, 1],
      depth: 0.2,
      inset: stone(0xd8ccaf),
      stoneSill: ash,
    });
  }
  g.box(ash, 0, y + 3.179, offset + 0.202, w + 0.08, 0.155, 0.258);
  g.box(rim, 0, y + 3.163, offset + 0.293, w + 0.08, 0.04, 0.099);
}

// Five bays around the garden. The plaster bands follow the full arc,
// while each window is a flat chord set behind two masonry returns.
function lowWing(g) {
  const circle = (r) => bend.map(([x, z]) => [cx + ((x - cx) * r) / radius, cz + ((z - cz) * r) / radius]);
  const lip = (color, r, y, h) => g.prism(color, [...circle(r), ...circle(radius - 0.074).reverse()], y, h);
  for (const j of [0, 1]) {
    const base = j * height;
    lip(wall, radius + 0.39, base + 0.041, 0.982);
    lip(ash, radius + 0.501, base + 0.929, 0.152);
    lip(wall, radius + 0.39, base + 3.134, 1.09);
    lip(ash, radius + 0.497, base + 3.088, 0.168);
  }
  lip(C.foundation, radius + 0.44, 0.025, 0.336);
  lip(ash, radius + 0.48, low + 0.048, 0.272);
  lip(rim, radius + 0.52, low + 0.317, 0.081);
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * (i + 0.5)) / 5;
    g.frame(cx, cz, Math.PI / 2 + a, () => {
      // The ends of each glazing plane meet the circular spandrel.
      for (let j = 0; j < 2; j++) {
        const y = j * height + 1.04;
        lights(g, 0, y, radius + 0.022, 4.46, 2.096, {
          frame,
          pane,
          cols: 4,
          rows: [0.754, 1],
          seed: 2 * i + j,
          solid: true,
        });
        for (const s of [-1, 1]) {
          g.box(wall, s * 2.76, y, radius - 0.139, 1.08, 2.11, 0.57);
          g.box(ash, s * 2.242, y, radius + 0.095, 0.067, 2.105, 0.154);
        }
      }
    });
  }
  for (let i = 0; i <= 5; i++) {
    g.frame(cx, cz, Math.PI / 2 + (Math.PI * i) / 5, () => {
      g.box(ash, 0, 0.081, radius + 0.171, 1.092, 8.405, 0.94);
      g.box(C.concrete, 0, 8.477, radius + 0.175, 1.144, 0.113, 1.005);
    });
  }
}

function eastDoor(g, model, w) {
  const width = Math.min(w - 0.44, 3.55);
  entryGlass(g, 0, 0.4, 0.095, width, 3.028, { pairs: 2, frame, pane: C.deep });
  stoop(g, model, width + 0.48, 0.08, 1.43, 0.4, 2, 0.33, true);
  g.box(ash, 0, 3.557, 0.849, w - 0.19, 0.24, 1.89);
  g.box(rim, 0, 3.786, 0.87, w - 0.13, 0.079, 1.939);
}

function laboratories(g, d, model) {
  const p = yifuOutline(d),
    court = d.holes[0];
  // The low wing and the recessed door are outside the upper-storey outline.
  const upper = [...d.p.slice(0, 18), [99.86, 43.71], [100.47, 28.54], ...d.p.slice(21)];
  g.prism(wall, p, 0, low, [court], roof, 0.89);
  g.prism(wall, upper, low, height, [court], roof);
  model.solid(p, [court]);
  for (const [ring, inner] of [
    [p, false],
    [court, true],
    [upper, false],
  ]) {
    const last = ring === upper;
    facades(
      g,
      ring,
      (w, x, z) => {
        if (!inner && !last && x < 115 && z < 38.11) return;
        if (last && x < 115 && z < 40.02) return;
        const top = inner || last ? high : low;
        const curve = x > 140.43 && z > 39.65 && z < 60.87;
        const door = !inner && !last && x > 154.5 && z > 41 && z < 44;
        const southReturn = !inner && x < 94 && z > 60 && w > 14;
        const wing = !inner && x < 101 && z < 55;
        if (w > 2.33) {
          const count = curve ? 1 : Math.max(1, Math.round(w / (inner ? 4.53 : 5.593)));
          for (let j = last ? 2 : 0; j < top / height; j++) {
            if (door && j === 0) eastDoor(g, model, w);
            else if (southReturn && !j) {
              const pitch = w / count;
              // The first bay contains the door on path 95,55. Keep its
              // glass clear of the rainwater pipe and the adjacent window.
              g.box(wall, (pitch - w) / 2, 0.042, 0.109, pitch, height - 0.042, 0.211);
              g.frame(pitch / 2, 0, 0, () => ribbon(g, w - pitch, count - 1, 0));
            } else ribbon(g, w, count, j, 0, wing && z < 43 && !j);
          }
          for (let i = 0; i <= count; i++) {
            if (curve && i === 0) continue;
            if (southReturn && !i && !last) continue;
            const u = (i / count - 0.5) * (w - (curve ? 0 : 0.404));
            g.box(
              ash,
              u,
              last ? low : 0.068,
              0.177,
              curve ? 0.172 : wing ? 0.679 : 0.408,
              last ? height + 0.33 : top + 0.251,
              curve ? 0.469 : 0.542,
            );
          }
          if (w > 14 && !last && !inner)
            downpipe(g, southReturn ? w / 2 - 0.594 : 0.54 - w / 2, 0.395, high - 0.21);
        }
        if (!last && !door) g.box(C.foundation, 0, 0.045, 0.126, w, 0.298, 0.297);
        if (inner || last || wing) {
          g.box(ash, 0, top - 0.118, 0.079, w + 0.074, 0.498, 0.489);
          g.box(rim, 0, top + 0.37, 0.068, w + 0.114, 0.089, 0.553);
        }
      },
      inner,
      0.008,
    );
  }
  // Slim side door where the path meets the south return.
  g.frame(93.76, 56.51, Math.PI / 2, () => {
    g.box(wall, 0, 0.08, 0.367, 2.541, 3.69, 0.21);
    entryGlass(g, 0, 0.362, 0.529, 2.084, 2.896, { frame, pane: C.deep });
    g.box(ash, 0, 3.424, 0.77, 2.889, 0.206, 1.682);
    stoop(g, model, 2.683, 0, 1.199, 0.362, 2, 0.332, true);
    barrier(g, model, 0, 0.298, 2.54, 0.696);
  });

  g.flat(C.path, court, 0.089);
  g.line(ash, court, 0.092, 0.71, 0.128, true);
  roofDeck(g, 125.81, 61.59, 10.39, 2.31, high, 0.019, 5);
  roofDeck(g, 147.75, 35.42, 6.74, 2.22, high);
  g.line(
    rim,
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
    rim,
    [
      [144.63, 35.46],
      [126.5, 35.51],
      [126.4, 32.3],
    ],
    high + 0.031,
    0.33,
    0.205,
  );
}

function stairTower(g) {
  // Rounded stair enclosure visible to the left of the white frame (C036).
  g.box(wall, 109.54, low, 30.52, 12.02, 11.032, 16.751);
  g.box(roof, 109.54, 19.39, 30.52, 12.19, 0.186, 16.898);
  g.line(ash, rect(103.53, 22.145, 115.55, 38.895), 19.581, 0.227, 0.335, true);
  g.post(wall, 103.84, low, 22.82, 2.846, 12.336, 36);
  for (let j = 0; j < 4; j++) {
    const y = 9 + j * 3.88;
    g.post(ash, 103.84, y, 22.82, 2.975, 0.246, 36);
    g.post(rim, 103.84, y + 0.239, 22.82, 2.999, 0.061, 36);
    if (j === 3) continue;
    for (const a of [1.5, 3.09])
      g.frame(103.84, 22.82, a, () => {
        lights(g, 0, y + 0.37, 2.855, 0.654, 3.395, { frame, cols: 1, pane, rows: [0.55, 1] });
      });
  }
  eachEdge(rect(103.53, 22.145, 115.55, 38.895), (a, b, w, angle, i) => {
    if (i === 3) return;
    g.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, angle + Math.PI, () => {
      for (let j = i === 0 ? 0 : 1; j < 3; j++) {
        const y = low + 3.658 * j;
        const x = i === 0 ? -1.964 : 0;
        lights(g, x, y + 1.02, 0.048, w - (i === 0 ? 5.24 : 1.622), 2.026, {
          frame,
          pane,
          cols: i === 1 ? 9 : 5,
          seed: j,
        });
        g.box(ash, 0, y + 0.884, 0.081, w, 0.15, 0.28);
        g.box(ash, 0, y + 3.055, 0.083, w, 0.108, 0.24);
      }
      for (const s of [-1, 1]) g.box(ash, s * (w / 2 - 0.235), low, 0.116, 0.47, 11.476, 0.477);
    });
  });
}

export function yifu(g, d, model) {
  laboratories(g, d, model);
  lowWing(g);
  stairTower(g);
  westEntrance(g, model);
}
