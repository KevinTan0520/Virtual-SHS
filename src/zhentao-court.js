// East-facing open court, D013–D014 and S071. The lettering belongs on
// the north wing. The opposite wing ends in two dark louvred fields.
import { rect } from './geo.js';
import { C, M, metal, pigment, stone, tint } from './materials.js';
import { inscription } from './architecture.js';
import { barrier, bay, downlight, entryGlass, lights, stoop } from './exterior.js';
import { balustrade, guardLine } from './west-detail.js';
import {
  apron,
  axis,
  chalk,
  graphite,
  joints,
  level,
  pane,
  sand,
  screen,
  seam,
  steel,
  wideWindow,
  wing,
} from './zhentao-detail.js';

const warm = stone(0xdfaa68),
  fleck = stone(0xb28552);
const [base, first, second, third, top] = level;

function courtWing(g, model, north) {
  const s = north ? 1 : -1,
    width = (north ? wing.east : axis.east) - wing.spine;
  const n = north ? 4 : 5,
    end = north ? 3.27 : 5.406,
    pitch = (width - end) / n;
  g.frame(wing.spine, north ? wing.north : wing.south, north ? 0 : Math.PI, () => {
    g.box(chalk, (s * width) / 2, 3.978, -0.062, width + 0.248, 0.582, 0.949);
    for (let i = 0; i < n; i++) {
      const x = s * (i + 0.5) * pitch;
      lights(g, x, 0.777, -0.189, pitch - 0.168, 3.2, {
        cols: [0.247, 0.759, 1],
        rows: [0.746, 1],
        frame: graphite,
        pane: C.teal,
        seed: i,
      });
      g.box(apron, x, 0.052, -0.024, pitch - 0.097, 0.732, 0.477);
      for (let j = 1; j <= 3; j++) {
        const y = j === 1 ? 4.543 : level[j],
          h = level[j + 1] - y,
          w = pitch - 0.674;
        const high = h - (j === 3 ? 1.22 : 0.263);
        wideWindow(g, x, y + 0.819, 0.065, w, high - 0.819, 4 * i + j);
        g.box(apron, x, y, 0.094, w, 0.787, 0.236);
        g.box(warm, x, y + high, 0.085, pitch, h - high + 0.001, 0.547);
        g.box(steel, x - s * (w / 2 - 0.189), y + 0.101, 0.281, 0.458, high - 0.081, 0.092);
        for (let k = 0; k < 4; k++)
          g.panel(0x343437, x - s * (w / 2 - 0.045 - k * 0.093), y + 0.147, 0.336, 0.032, high - 0.211);
      }
    }
    for (let i = 0; i <= n; i++) {
      const x = s * i * pitch;
      g.box(chalk, x, 0.085, -0.049, 0.56, 3.898, 0.83);
      g.box(warm, x, 4.547, 0.087, 0.671, top - 4.547, 0.553);
      seam(g, x, 4.559, 0.374, 0.661, top - 4.574, fleck, 39);
    }
    const x = s * (width - end / 2);
    g.box(warm, x, 4.531, 0.051, end, top - 4.531, 0.613);
    seam(g, x, 4.535, 0.368, end, top - 4.543, fleck, 39, 3);
    g.box(chalk, x, 0.072, -0.094, end, 3.911, 0.81);
    screen(g, x, 3.023, 0.286, end - 0.607, 0.933);
    if (north) {
      inscription(g, '甄陶樓', x, 12.291, 0.367, 1.024, true, metal(0xfff6eb), 2.283, 0.081);
    } else {
      screen(g, x + 1.118, 4.616, 0.342, 1.29, 12.58);
      screen(g, x - 0.738, 4.616, 0.345, 1.232, 12.58);
      for (const y of [second, third]) g.box(warm, x, y - 0.121, 0.407, end, 0.241, 0.177);
    }
    barrier(g, model, (s * width) / 2, -0.059, width, 0.747);
  });
}

function atrium(g, model) {
  const length = wing.south - wing.north;
  g.frame(wing.spine, (wing.north + wing.south) / 2, -Math.PI / 2, () => {
    g.box(chalk, 0, 3.964, 0.011, length, 0.606, 1.059);
    for (const s of [-1, 1])
      lights(g, 7.731 * s, base, -0.642, 9.04, 3.393, {
        frame: graphite,
        pane: C.teal,
        cols: 8,
        rows: [0.795, 1],
        solid: true,
      });
    entryGlass(g, 0, base, -0.616, 6.457, 3.363, {
      frame: graphite,
      pane: C.teal,
      pairs: 2,
      sidelights: 1.054,
    });
    for (let j = 1; j <= 3; j++) {
      const bottom = level[j] + 0.142,
        h = level[j + 1] - bottom - (j === 3 ? 1.113 : 0.194);
      const n = 24,
        w = length / n;
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * w;
        const tintRatio = 1.08 - ((i * 13 + j * 5) % 9) * 0.027;
        g.panel(tint(pigment(M.MIRROR_GLASS, 0x456f86), tintRatio), u, bottom, 0.143, w, h, 0.744);
        g.box(graphite, u - w / 2, bottom, 0.174, 0.055, h, 0.132);
        if (i % 5 === 2) {
          g.box(steel, u, bottom, 0.227, 0.198, h, 0.079);
          for (const s of [-1, 1]) g.panel(0x263d47, u + 0.05 * s, bottom, 0.275, 0.031, h);
        }
      }
      g.box(
        warm,
        0,
        bottom + h - 0.004,
        0.063,
        length,
        level[j + 1] - bottom - h + (j === 3 ? 0 : 0.164),
        0.477,
      );
    }
    for (let i = 0; i < 10; i++) downlight(g, -10.913 + 2.44 * i, 3.964, 0.226);
    stoop(g, model, 12.661, -0.71, 3.763, base, 3, 0.373);
    for (const s of [-1, 1]) {
      g.box(steel, s * 6.276, 0.099, 1.647, 0.196, 0.529, 4.756);
      guardLine(
        g,
        [
          [s * 6.276, -0.636],
          [s * 6.276, 3.821],
        ],
        base,
        { height: 0.933 },
      );
      barrier(g, model, s * 6.276, 1.633, 0.207, 4.693, 1.622);
    }
    barrier(g, model, 0, -0.597, length, 0.252);
  });
}

function eastEntrance(g, model) {
  // The north side door has a white edge, a continuous dark soffit, a
  // ventilated head over the glass and four tall banks of metal louvres.
  const length = wing.north - axis.north;
  g.frame(wing.east, (wing.north + axis.north) / 2, -Math.PI / 2, () => {
    g.box(sand, 0, first, -0.104, length, third - first + 0.067, 0.719);
    seam(g, 0, first, 0.272, length, third - first, joints, 25, 14);
    const shift = -6.487;
    for (const [x, w, z] of [
      [shift, 10.659, 0.196],
      [5.344, 12.894, -2.409],
    ]) {
      g.box(warm, x, third, z - 0.263, w, top - third, 0.662);
      seam(g, x, third, z + 0.079, w, top - third, joints, 16, Math.round(w / 1.68));
    }
    for (let i = 0; i < 4; i++) {
      const x = -7.677 + i * 4.008;
      for (let j = 1; j < (i < 2 ? 4 : 3); j++)
        screen(g, x, level[j] + 0.157, 0.245, 1.898, level[j + 1] - level[j] - (j === 3 ? 1.011 : 0.321));
    }
    g.box(chalk, -1.671, 0.083, -0.085, 15.717, 4.062, 0.481);
    for (const x of [-10.676, 8.921]) {
      const w = x < 0 ? 2.714 : 6.207;
      g.box(sand, x, 0.035, -0.089, w, 4.487, 0.763);
      seam(g, x, 0.037, 0.309, w, 4.477, joints, 13);
    }
    entryGlass(g, 3.902, 0.205, 0.206, 3.826, 3.031, { frame: graphite, sidelights: 0.902 });
    screen(g, -1.697, 3.182, 0.217, 15.106, 0.796);
    g.box(chalk, -2.625, 4.337, 1.368, 17.287, 0.669, 3.144);
    g.box(steel, -2.642, 4.017, 1.29, 16.784, 0.329, 2.972);
    g.box(chalk, 5.68, 0.079, 1.381, 0.673, 4.281, 3.053);
    for (let j = 0; j < 7; j++) downlight(g, -10.114 + 2.374 * j, 4.017, 2.05);
    g.frame(3.247, 0, 0, () => stoop(g, model, 4.641, 0.16, 2.582, 0.205, 1));
    barrier(g, model, 0, 0.054, length, 0.624);
    barrier(g, model, 5.68, 1.411, 0.691, 3.112);
    g.box(chalk, 5.34, 12.826, -0.922, 12.92, 0.298, 3.199);
    balustrade(g, [-1.064, 0.513], [11.722, 0.513], 13.13);
  });
}

function otherWalls(g, model) {
  // The complete outer north face and upper east end are estimates, using
  // the same vertical grid and cladding module as the documented court.
  const run = 115.389 - 79.69;
  g.frame(97.5395, -206.998, Math.PI, () => {
    for (let i = 0; i < 8; i++) {
      const x = ((i - 3.5) * run) / 8;
      for (let j = 0; j < 4; j++) {
        if (i === 7 && j === 0) continue;
        const h = level[j + 1] - level[j],
          narrow = i === 0 || i === 7;
        const z = j === 0 ? -0.978 : 0;
        bay(g, x, level[j], z, run / 8, h, narrow ? 1.42 : 3.5, h - (j === 3 ? 1.91 : 1.156), 0.839, sand, {
          cols: narrow ? 1 : 3,
          frame: graphite,
          upper: narrow ? 1 : 2,
          pane,
          seed: i + j,
          depth: 0.159,
          stoneSill: apron,
        });
      }
      g.box(chalk, x - run / 16, 0.065, -0.196, 0.443, 13.133, 1.067);
    }
    g.box(chalk, 0, 4.031, -0.305, run, 0.417, 1.376);
    g.box(chalk, 0, 12.877, -0.18, run, 0.321, 1.049);
    g.box(sand, -16.24, third, -1.401, 0.219, top - third, 3.114);
    barrier(g, model, 0, -0.261, run, 1.169);
  });
  const d = axis.south - wing.south;
  g.frame(axis.east, (axis.south + wing.south) / 2, -Math.PI / 2, () => {
    const pitch = d / 4;
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * pitch;
      for (let j = 0; j < 4; j++) {
        const y = level[j],
          h = level[j + 1] - y,
          narrow = i === 0 || i === 3;
        bay(g, x, y, 0, pitch, h, narrow ? 1.577 : 2.889, h - (j === 3 ? 1.805 : 1.114), 0.744, warm, {
          frame: graphite,
          pane,
          cols: 2,
          seed: i + j * 3,
          stoneSill: apron,
        });
      }
    }
    g.box(chalk, 0, 4.054, 0.013, d, 0.478, 0.655);
    g.box(steel, 0, 0.031, 0.028, d, 0.567, 0.359);
    barrier(g, model, 0, -0.145, d, 0.761);
  });
}

function garden(g, model) {
  const green = pigment(M.HEDGE, 0x688045);
  const lawn = rect(99.39, -181.923, 115.06, -160.204),
    path = rect(115.06, -206.987, 120.234, -159.172);
  g.prism(pigment(M.LAWN, 0x8aa550), lawn, 0.046, 0.11);
  g.prism(pigment(M.TILE, 0xb0aca2), path, 0.037, 0.075);
  model.floors.push({ p: lawn, y: 0.156 }, { p: path, y: 0.112 });
  for (let i = 0; i < 24; i++) g.box(0xd6d0bc, 112.367, 0.156, -181.424 + i * 0.882, 1.877, 0.054, 0.379);
  for (let j = 0; j < 17; j++)
    g.box(stone(0xb7b5ae), 98.413, 0.122, -181.336 + j * 1.241, 2.332, 0.061, 0.589);
  // Continuous edging at the flanks, clipped hedges and an opening on axis.
  for (const s of [-1, 1]) {
    const z = -171.073 + s * 9.181;
    g.box(stone(0x958d79), 105.429, 0.13, z, 11.44, 0.187, 1.862);
    for (let i = 0; i < 9; i++)
      g.box(
        tint(green, 1.062 - 0.055 * (i % 3)),
        100.477 + 1.246 * i,
        0.317,
        z,
        1.266,
        0.43 + 0.071 * (i % 3),
        1.655,
      );
    barrier(g, model, 105.435, z, 11.437, 1.787, 0.979);
    g.box(green, 100.884, 0.142, -171.06 + 5.968 * s, 1.134, 0.653, 5.982);
    barrier(g, model, 100.884, -171.06 + 5.968 * s, 1.134, 5.982, 0.996);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++)
      g.ellipsoid(
        tint(green, 0.818 + (i % 4) * 0.082),
        101.502 + i * 0.955,
        0.633,
        -171.046 + s * (8.544 + Math.sin(i * 1.582) * 0.45),
        0.732,
        0.493 + (i % 3) * 0.103,
        0.867,
        7,
        4,
      );
    g.box(stone(0xc3c1b9), 100.598, 0.124, -171.053 + s * 5.921, 0.114, 0.192, 5.907);
  }
}

export function zhentaoCourt(g, model) {
  courtWing(g, model, true);
  courtWing(g, model, false);
  atrium(g, model);
  eastEntrance(g, model);
  otherWalls(g, model);
  garden(g, model);
}
