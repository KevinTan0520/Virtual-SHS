// Related 1930s entrance motifs, retained on the rebuilt Zhongxing east front.
// All dimensions below are local to the entrance, measured from the backing wall.
import { glass, metal, stone, tint } from './materials.js';
import { inscription } from './architecture.js';
import { barrier, bay, downlight, entryGlass, stoop } from './exterior.js';
import { relief } from './longmen-detail.js';

const sides = [-1, 1];
function capital(g, x, y, z, width, trim, fill) {
  const unit = width / 10;
  g.box(fill, x, y - 0.329, z, width, 0.329, 0.037);
  g.box(trim, x, y - 0.071, z - 0.034, width + 0.113, 0.087, 0.169);
  for (const s of sides) {
    const p = [
      [0.74, -0.33],
      [4.96, -0.33],
      [4.96, -0.11],
      [0, -0.11],
      [0, -0.169],
      [4.12, -0.169],
      [4.12, -0.277],
      [1.65, -0.277],
      [1.65, -0.231],
      [2.91, -0.231],
      [2.91, -0.191],
      [0.74, -0.191],
    ];
    relief(
      g,
      trim,
      p.map(([u, v]) => [x + u * unit * s, y + v]),
      z + 0.016,
      0.029,
    );
  }
}

function frieze(g, w, y, z, trim, field, diamonds) {
  g.box(field, 0, y - 0.354, z - 0.042, w, 0.338, 0.121);
  for (const v of [y - 0.357, y - 0.047]) g.box(tint(field, 1.127), 0, v, z - 0.031, w + 0.061, 0.051, 0.168);
  const step = w / diamonds;
  for (let i = 0; i < diamonds; i++) {
    const x = (i + 0.5 - diamonds / 2) * step;
    const shape = [
      [x, y - 0.044],
      [x + step * 0.291, y - 0.162],
      [x, y - 0.28],
      [x - step * 0.291, y - 0.162],
    ];
    relief(g, trim, shape, z + 0.016, 0.051);
    if (i) {
      const u = x - step / 2;
      relief(
        g,
        trim,
        [
          [u - step * 0.216, y - 0.044],
          [u + step * 0.216, y - 0.044],
          [u, y - 0.278],
        ],
        z + 0.017,
        0.049,
      );
    }
  }
}

export function schoolPortal(
  g,
  model,
  {
    text,
    wall,
    edge,
    trim,
    frame,
    half,
    inner,
    opening,
    column,
    front,
    door,
    level,
    steps,
    diamonds,
    lamps = 0,
    curtains = false,
  },
) {
  const cap = tint(edge, 0.8),
    dark = stone(0x3f3b37),
    face = 0.813;
  const top = 13.804,
    peak = 14.435,
    span = opening + 2 * column,
    pierX = (opening + column) / 2;
  const friezeY = 5.225,
    soffit = 4.196;
  // Inner masonry with the door recessed behind the two return walls.
  g.box(wall, 0, 0.064, 0.238, opening, 4.901, 0.489);
  entryGlass(g, 0, level, 0.541, door, 3.886 - level, {
    frame,
    pairs: lamps ? 2 : 1,
    transom: 0.738,
    sidelights: door * (lamps ? 0.139 : 0.239),
    pane: glass(0x293b40),
    curtain: curtains,
  });
  g.box(trim, 0, 3.887, 0.568, door + 0.21, 0.106, 0.232);
  barrier(g, model, 0, 0.389, opening, 0.787);
  stoop(
    g,
    model,
    opening + 0.018,
    0.398,
    front + 0.035,
    level,
    steps,
    0.333,
    false,
    lamps ? stone(0xbdbab7) : stone(0xd8cbbf),
  );

  for (const s of sides) {
    g.box(trim, s * (door / 2 + 0.058), level, 0.57, 0.111, 3.9 - level, 0.222);
    const x = s * pierX;
    g.box(wall, x, 0.049, front / 2, column, soffit, front);
    const sideWidth = half - opening / 2;
    barrier(g, model, s * (half - sideWidth / 2), 0.483, sideWidth, 1.009);
    barrier(g, model, x, 0.625 + front / 2, column + 0.036, front + 1.25);
    if (!lamps) {
      g.box(dark, x, 0.046, front + 0.252, column + 0.119, 0.652, 1.729);
      g.box(tint(dark, 1.284), x, 0.697, front + 0.221, column + 0.158, 0.075, 1.856);
      g.box(dark, x, 0.771, front - 0.661, column + 0.082, 0.151, 1.495);
    } else g.box(edge, x, 0.04, front - 0.39, column + 0.061, level + 0.038, 0.923);
    capital(g, x, soffit, front, column, lamps ? wall : trim, tint(edge, 0.797));
    g.box(wall, (s * (half + inner)) / 2, 0.026, 0.459, half - inner, top, 1.039);
    g.box(edge, (s * (half + inner)) / 2, top + 0.024, 0.475, half - inner + 0.123, 0.145, 1.172);
    // Through the upper two floors the two deep lights flank the name blade.
    g.box(wall, (s * inner) / 2, 4.06, 0.201, inner, top - 4.06, 0.476);
    for (const j of [0, 1]) {
      const y = 4.727 + 4.061 * j;
      bay(g, (s * inner) / 2, y, 0.462, inner, j ? top - y : 4.061, 1.105, 2.231, 0.539, wall, {
        frame,
        pane: glass(0x657c83),
        bar: 0.061,
        rows: [0.72, 1],
        seed: j + 2,
        upper: 1,
        depth: face - 0.462,
        stoneSill: edge,
        solid: true,
      });
    }
  }
  g.box(wall, 0, soffit, front / 2 - 0.019, span, friezeY - soffit, front + 0.038);
  g.box(edge, 0, friezeY - 0.009, front / 2, span + 0.107, 0.13, front + 0.13);
  frieze(g, span, friezeY, front + 0.024, trim, wall, diamonds);
  for (let i = 0; i < lamps; i++) downlight(g, (i - (lamps - 1) / 2) * 2.131, soffit, front - 0.63, 0.186);

  relief(
    g,
    wall,
    [
      [-inner, top - 0.031],
      [inner, top - 0.031],
      [0, peak],
    ],
    -0.109,
    face + 0.109,
  );
  for (const s of sides) {
    const u = s * (inner + 0.052);
    relief(
      g,
      cap,
      [
        [0, peak - 0.03],
        [u, top - 0.04],
        [u, top + 0.091],
        [0, peak + 0.104],
      ],
      -0.155,
      face + 0.383,
    );
  }
  g.box(wall, 0, 11.67, 0.923, 1.108, 1.633, 0.226);
  g.box(wall, 0, 5.817, 1.023, 0.681, 5.91, 0.446);
  g.box(tint(wall, 1.028), 0, 5.758, 1.223, 0.443, 6.512, 0.315);
  inscription(
    g,
    text,
    0,
    10.024,
    1.381,
    lamps ? 0.711 : 0.582,
    true,
    metal(0xffcf69),
    lamps ? 1.713 : 1.965,
    0.083,
  );
}
