// Zhentao Teaching Building. The south colonnade, western screen, courtyard
// and fourth floor all have different setbacks; none is a scaled footprint.
import { C, glass, stone, tint } from './materials.js';
import { bay, barrier, lights, stoop } from './exterior.js';
import { balustrade } from './west-detail.js';
import { zhentaoEntry } from './zhentao-entry.js';
import { zhentaoCourt } from './zhentao-court.js';
import { zhentaoRoof } from './zhentao-roof.js';
import {
  aluminium,
  apron,
  axis,
  brick,
  chalk,
  flowerBox,
  graphite,
  joints,
  level,
  pane,
  seam,
  steel,
  sand,
  upper,
  wideWindow,
} from './zhentao-detail.js';

const [ground, first, second, third, top] = level;
const { westStart, westEnd, southStart, southEnd } = axis;
const span = (southEnd - southStart) / 8,
  pitch = (westEnd - westStart) / 12;
const lower = [
  [82.575, -205.877],
  [114.881, -205.877],
  [114.881, -183.642],
  [94.165, -183.642],
  [94.165, -158.502],
  [121.592, -158.502],
  [121.592, -142.562],
  [93.538, -142.562],
  [93.538, westEnd],
  [82.575, westEnd],
];
const middle = [
  [79.725, -206.588],
  [115.209, -206.588],
  [115.209, -183.571],
  [94.516, -183.571],
  [94.516, -158.53],
  [121.809, -158.53],
  [121.809, -142.537],
  [80.439, -142.537],
  [80.439, westEnd],
  [79.725, westEnd],
];

function redWindow(g, x, y, z, w, h, depth, narrow, seed) {
  const side = narrow ? 0.151 : 0.168,
    lip = tint(brick, 1.124);
  const front = z + depth;
  g.box(tint(brick, 0.723), x, y, z + 0.045, w, h, 0.132);
  for (const s of [-1, 1]) {
    const a = x + s * (w / 2 - side / 2);
    g.box(brick, a, y, z + depth / 2, side, h, depth);
    g.box(lip, a, y, front + 0.019, side, h, 0.052);
  }
  g.box(tint(brick, 0.814), x, y + h - 0.203, z + depth / 2, w, 0.202, depth + 0.041);
  g.box(lip, x, y + h - 0.087, front + 0.02, w + 0.012, 0.086, 0.058);
  g.box(apron, x, y, front - 0.172, w - 2 * side, 0.411, 0.196);
  if (narrow) {
    lights(g, x, y + 0.308, front - 0.232, w - 2 * side, h - 0.598, {
      cols: 1,
      rows: [0.266, 0.802, 1],
      frame: graphite,
      pane: C.teal,
      bar: 0.086,
      seed,
    });
  } else {
    wideWindow(g, x, y + 0.416, front - 0.228, w - 2 * side, h - 0.774, seed);
    for (let j = 0; j < 3; j++)
      g.panel(steel, x, y + h - 0.344 + 0.047 * j, front - 0.062, w - 2 * side, 0.026);
  }
}

function south(g, model) {
  const w = southEnd - southStart;
  g.frame((southStart + southEnd) / 2, -142.525, 0, () => {
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * span;
      for (const j of [0, 1, 2]) {
        if (!j && i < 2) continue;
        const base = j === 0 ? 0.101 : level[j],
          high = level[j + 1];
        const y = j ? base + 0.903 : ground + 0.119,
          h = high - y - 0.269;
        g.box(sand, x, base, 0.166, span - 0.208, y - base, 0.368);
        g.box(apron, x, base + 0.083, 0.218, span - 1.257, y - base - 0.094, 0.355);
        for (const s of [-1, 1]) {
          const u = x + s * (span / 2 - 0.414);
          g.box(sand, u, y, 0.177, 0.578, h + 0.058, 0.354);
          seam(g, u, y, 0.364, 0.539, h, joints, 9);
        }
        wideWindow(g, x, y, 0.091, span - 1.339, h, i + j * 5);
        g.box(sand, x, high - 0.268, 0.083, span, 0.268, 0.465);
      }
      redWindow(g, x, 13.18, -0.936, span - 0.819, top - 13.18, 1.968, false, i);
    }
    for (let i = 0; i <= 8; i++) {
      const y = i < 3 ? 5.081 : 0.074;
      g.box(chalk, (i - 4) * span, y, 0.595, 0.721, 13.191 - y, 1.213);
    }
    g.box(chalk, 0, 12.758, 0.261, w + 0.713, 0.435, 1.893);
    g.box(aluminium, 0, 13.172, 0.594, w + 0.77, 0.049, 1.23);
    barrier(g, model, w / 8, 0.497, w * 0.75, 1.247);
  });
}

function west(g, model) {
  const w = westEnd - westStart;
  g.frame(79.714, (westEnd + westStart) / 2, Math.PI / 2, () => {
    for (let j = 0; j < 12; j++) {
      const x = (j - 5.5) * pitch;
      for (const y of [first, second]) {
        const base = y + 0.22;
        bay(g, x, y, 0, pitch, 4.217, 1.592, 3.829, 0.22, sand, {
          cols: [0.756, 1],
          upper: 1,
          rows: [0.316, 0.761, 1],
          frame: graphite,
          pane: glass(0x384f57),
          depth: 0.265,
          stoneSill: false,
          seed: j,
          bar: 0.092,
        });
        for (const s of [-1, 1])
          seam(g, x + (s * (pitch + 1.59)) / 4, y, 0.276, (pitch - 1.59) / 2, 4.211, joints, 12);
        g.box(graphite, x - 0.167, base + 1.225, 0.071, 1.235, 0.084, 0.063);
        g.box(graphite, x - 0.167, base + 2.914, 0.072, 1.235, 0.106, 0.067);
        if (j % 4 === 0 || j % 4 === 2)
          for (let i = -4; i <= 4; i++) g.panel(steel, x + 0.157 * i, base + 0.045, 0.096, 0.024, 1.067);
      }
      // The backing wall is almost three metres beyond the piers below.
      lights(g, x, ground, -2.831, pitch - 0.096, 3.461, {
        cols: 3,
        rows: [0.806, 1],
        frame: graphite,
        pane: C.deep,
        bar: 0.076,
        seed: j,
      });
      g.box(steel, x, 4.031, -1.874, pitch, 0.256, 2.106);
      g.box(chalk, x, 4.018, -0.884, pitch, 0.102, 0.383);
      redWindow(g, x, 13.191, -0.853, 1.964, 4.228, 0.868, true, j);
    }
    for (let j = 0; j <= 12; j++) {
      const x = (j - 6) * pitch;
      g.box(chalk, x, 0.066, 0.636, 0.547, 13.113, 1.781);
      g.box(chalk, x, 0.071, -2.715, 0.329, 3.965, 0.255);
      g.box(0xd3d3cf, x, 0.158, 1.468, 0.549, 0.416, 0.146);
    }
    g.box(chalk, 0, 4.262, -0.312, w + 0.621, 0.352, 3.656);
    g.box(chalk, 0, 12.767, 0.287, w + 0.612, 0.429, 2.519);
    g.box(steel, 0, 4.198, 0.595, w, 0.066, 1.365);
    seam(g, 0, 13.195, -0.809, w, top - 13.195, tint(brick, 0.833), 15, 34);
    balustrade(g, [-w / 2, 1.461], [w / 2, 1.461], 13.215, 13.215, { span: 1.79, height: 1.124 });
    stoop(g, model, w, -2.947, 1.519, ground, 3, 0.327);
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * pitch;
      flowerBox(g, model, x, 1.252, pitch - 0.483, 0.451, ground, 4, true);
    }
    for (let i = 0; i <= 12; i++) barrier(g, model, (i - 6) * pitch, 0.632, 0.562, 1.804);
  });
}

function northCorner(g, model) {
  // The north end of the west screen has a return, not a copy of the main entrance.
  const len = westStart - axis.north;
  const z = (westStart + axis.north) / 2;
  g.frame(79.721, z, Math.PI / 2, () => {
    g.box(chalk, 0, 4.28, -0.097, len + 0.464, 0.356, 5.635);
    g.box(chalk, 0, 12.772, 0.688, len + 0.619, 0.424, 4.138);
    for (const s of [-1, 1]) g.box(chalk, (s * len) / 2, 4.411, 1.434, 0.603, 8.499, 2.717);
    for (const y of [4.653, 8.765])
      lights(g, 0, y, 1.707, len - 0.38, 3.921, {
        cols: 8,
        rows: [0.258, 0.795, 1],
        bar: 0.079,
        frame: graphite,
        pane,
      });
    g.box(chalk, 0, 8.559, 0.963, len, 0.22, 1.841);
    g.box(apron, 0, 4.572, 0.711, len, 8.15, 1.823);
    lights(g, 0, ground, -2.823, len, 3.58, { cols: 8, rows: [0.791, 1], frame: graphite, pane: C.teal });
    g.box(chalk, -len / 2 + 0.113, ground, -0.598, 0.581, 3.793, 4.278);
    barrier(g, model, -len / 2 + 0.113, -0.598, 0.581, 4.278);
    stoop(g, model, len + 0.023, -2.892, 1.494, ground, 3);
    balustrade(g, [-len / 2, 2.406], [len / 2, 2.406], 13.212);
    balustrade(g, [-len / 2, 2.406], [-len / 2, -0.941], 13.212);
  });
}

export function zhentao(g, d, model) {
  g.prism(chalk, lower, 0, first, [], stone(0x85847d));
  g.prism(sand, middle, first, third - first);
  g.prism(brick, upper, third, top - third, [], stone(0x98816d));
  model.solid(lower);
  south(g, model);
  west(g, model);
  northCorner(g, model);
  zhentaoEntry(g, model);
  zhentaoCourt(g, model);
  zhentaoRoof(g);
}
