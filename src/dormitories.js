// Edge numbers refer to data/campus.json. Main court, street and service
// elevations are intentionally different. Shared walls have no windows.
import { C, metal, stone } from './materials.js';
import { lerp, dist, direction } from './geo.js';
import { lights } from './exterior.js';
import { downpipe } from './longmen-detail.js';
import { grillePanel, shortRail } from './dorm-porch.js';
import { base, rise, recess, entrance, gallery, roomBay, condenser } from './dorm-detail.js';
import {
  crest,
  eave,
  edge,
  plaster,
  deck,
  run,
  elevations,
  insetPlan,
  roofBand,
  roofCap,
  serviceRoof,
} from './dorm-roof.js';

const uniform = (n) => Array(n).fill(1 / n);
const wings = {
  1202230008: {
    // 1B, north side seen from the courtyard (F030–31)
    galleries: { 28: [[0.094, 0.183, 0.18, 0.186, 0.184, 0.173], 0, [0, 3]] },
    rooms: [3, 7, 11, 15, 19, 23, 25],
    party: [26, 27, 29],
    pipes: [
      [-180, -179],
      [-138.9, -175.4],
    ],
    huts: [
      [-173.5, -179.5, 4.26, 3.21, 0.081, 1.97],
      [-148.4, -176.8, 3.3, 2.83, 0.081, 1.23],
    ],
  },
  1202230010: {
    // 1D, entrance on the dog-leg opposite the swimming hall
    galleries: { 4: [uniform(5), -1, [2]], 3: [[1], 0, [], 'south'], 2: [uniform(6), -1, [2]] },
    rooms: [6, 10, 14, 16, 18, 20, 22, 24, 26, 30],
    ends: [5],
    party: [0, 1],
    drains: [5, 16, 20],
    pipes: [
      [-202, -141],
      [-175, -136.98],
      [-137, -140],
    ],
    huts: [
      [-194.6, -141.4, 4.1, 2.94, 0.193, 1.77],
      [-174.7, -136.77, 5.65, 3.01, 0, 2.18],
      [-146, -141.05, 3.31, 3.24, -0.089, 1.31],
    ],
  },
  960668928: {
    // 3, west end landing and a second entry where the path branches
    galleries: {
      32: [[0.254, 0.373, 0.373], 0, [0]],
      31: [uniform(2), -1],
      30: [uniform(2), -1, [], 'landing'],
      29: [[1], 0, [], 'bend'],
      28: [uniform(3), -1, [1]],
    },
    rooms: [2, 6, 10, 14, 18, 20, 22, 26],
    ends: [27, 33],
    drains: [20, 27, 33],
    pipes: [
      [-261.7, -109.4],
      [-237.63, -114.9],
      [-228, -117.6],
      [-214.44, -126.6],
    ],
    huts: [
      [-256, -110.8, 4.35, 2.33, -0.19, 0.74],
      [-244, -113.49, 5.16, 3.73, -0.214, 2.24],
      [-230.05, -117.6, 3.76, 2.97, -0.395, 1.38],
      [-218.37, -124.42, 4.8, 3.16, -0.64, 2.12],
    ],
  },
  1202230007: {
    // 1C, shorter straight block and north step
    rooms: [2, 4],
    entries: { 2: 0.726 },
    ends: [3],
    party: [1],
    drains: [3],
    pipes: [
      [-204, -175],
      [-185, -176.23],
    ],
    huts: [[-199.55, -175.44, 4.79, 3.81, -0.052, 1.926]],
  },
  960668927: {
    rooms: [0, 4, 8, 12, 14],
    entries: { 12: 0.633 },
    ends: [13, 15],
    drains: [15],
    pipes: [
      [-229, -171.1],
      [-212.9, -173.47],
    ],
    huts: [[-214.3, -173, 3.815, 2.76, -0.088, 1.746]],
  },
  1202230009: {
    // 1A, connections to both long wings
    rooms: [1, 3, 5, 8],
    entries: { 3: 0.52 },
    party: [0, 6, 7],
    drains: [1, 5, 8],
    pipes: [
      [-138.4, -166],
      [-139.4, -147],
    ],
    huts: [[-137.62, -160.04, 4.69, 3.704, Math.PI / 2, 2.015]],
  },
};
export const dormitoryIDs = Object.keys(wings).map(Number);

// Leave air between the north and east wings. The view out at the end
// of the gallery and the five floor plates are visible in F031.
function eastLink(g, p) {
  const a = lerp(p[0], p[10], 0.191),
    b = lerp(p[2], p[3], 0.803);
  const link = [p[0], p[1], p[2], b, a];
  g.prism(plaster, link, 0, base);
  const w = dist(p[0], a);
  g.frame(...lerp(p[0], a, 0.5), direction(p[0], a), () => {
    g.box(plaster, 0, base, -0.007, w, 0.919, 0.204);
    grillePanel(g, 0, base + 0.917, w - 0.26, rise - 1.11);
    for (let j = 1; j <= 4; j++) shortRail(g, 0, base + j * rise + 0.986, w - 0.326);
  });
  for (let j = 1; j < 5; j++) {
    const y = base + j * rise;
    g.prism(edge, link, y - 0.196, 0.21);
    for (const [u, v] of [
      [a, p[0]],
      [b, p[2]],
    ]) {
      g.line(plaster, [u, v], y, 0.194, 0.96);
      g.line(C.trim, [u, v], y + 0.956, 0.253, 0.063);
      if (u === b) g.line(metal(0x727878), [u, v], y + 1.188, 0.04, 0.047);
    }
  }
  for (const [x, z] of [a, p[0], b, p[2]]) g.box(edge, x, 0.08, z, 0.374, crest, 0.425);
  g.prism(plaster, link, crest - 0.255, 0.28, [], deck);
  return [a, b, p[3], p[4], p[6], p[7], p[8], p[9], p[10]];
}

// The end wall in photo 4 has a row of small high lights at the foot
// of the link, with only a service unit facing the yard on level one.
function eastEnd(g, w) {
  g.box(C.foundation, 0, 0.046, 0.032, w, 0.227, 0.149);
  const frame = metal(0xe4e5dd);
  const openings = [];
  for (let j = 0; j < 4; j++) {
    const y = base + j * rise;
    for (const x of [-6.98, -2.72, -1.01, 3.357, 5.074]) {
      const low = j ? 1.054 : 1.711;
      lights(g, x, y + low, 0.035, j ? 1.236 : 0.853, j ? 1.662 : 0.728, {
        frame,
        cols: j ? 2 : 1,
        rows: j ? [0.764, 1] : [1],
        pane: C.deep,
        solid: !j,
        bar: 0.062,
      });
      if (!j) openings.push([x, 1.218]);
    }
    for (const h of [0.633, 2.496]) g.panel(0x8d815c, 0, y + h, 0.012, w, 0.017);
  }
  condenser(g, -5.667, 1.926, 0.174);
  g.box(0xb6b3a6, -4.786, 0.204, 0.117, 0.231, 2.408, 0.236);
  g.box(0xb6b3a6, -5.169, 2.429, 0.117, 0.662, 0.177, 0.233);
  g.box(0xa7a596, -5.268, 0.048, 0.547, 7.721, 0.274, 1.092);
  return openings;
}

function backWall(g, model, w, door, seed, plain) {
  const cuts = [];
  if (door) {
    const x = Math.max(-w / 2 + 1.564, Math.min(w / 2 - 1.564, (door - 0.5) * w));
    cuts.push([-w / 2, x - 1.455], [x - 1.455, x + 1.455, true], [x + 1.455, w / 2]);
  } else cuts.push([-w / 2, w / 2]);
  const openings = [];
  for (const [a, b, portal] of cuts) {
    const n = Math.max(1, Math.round((b - a) / 3.38)),
      width = (b - a) / n;
    if (width < 1.23) continue;
    for (let k = 0; k < n; k++) {
      const x = a + (k + 0.5) * width;
      for (let j = 0; j < 4; j++) {
        if (portal && !j) g.frame(x, 0, 0, () => entrance(g, model, width));
        else
          roomBay(g, x, j ? base + j * rise : 0, width, j, {
            narrow: portal || width < 2.32,
            ac: !portal && width > 2.7 && (!plain || j > 0 || (seed === 14 && k === n - 1)),
            height: rise + (j ? 0 : base),
            seed: seed + k,
            plain,
          });
      }
      openings.push([x, Math.min(1.84, width * 0.538)]);
    }
    if (!portal && !plain) g.box(C.foundation, (a + b) / 2, 0.042, 0.112, b - a, 0.338, 0.137);
  }
  for (let j = 1; j < 4; j++) g.box(edge, 0, base + j * rise - 0.117, 0.164, w, 0.061, 0.084);
  return openings;
}

function gable(g, w, closesGallery) {
  // Terminate the recessed floor plates against a full-height end wall.
  // Otherwise the gutter and sill strips would span an open slot.
  if (closesGallery) {
    g.box(plaster, 0, 0.019, -0.081, w, eave - 0.084, 0.184);
    g.box(edge, 0, eave - 0.199, 0.012, w, 0.172, 0.119);
  }
  for (let j = 0; j < 5; j++) {
    const y = base + j * rise;
    const x = -w * 0.217;
    lights(g, x, y + 0.875, 0.023, 0.847, 1.537, { cols: 1, frame: C.trim, pane: C.pane, seed: j });
    g.box(edge, x, y + 0.79, 0.096, 0.999, 0.089, 0.235);
    if (j < 4) g.box(edge, 0, y + rise - 0.082, 0.016, w, 0.061, 0.103);
    if (w > 12) lights(g, -x, y + 1.02, 0.017, 1.201, 1.389, { cols: 2, frame: C.trim, seed: 3 + j });
  }
  g.box(C.foundation, 0, 0.044, 0.02, w, 0.37, 0.116);
}

export function dormitory(g, d, model) {
  const {
    galleries = {},
    rooms,
    entries = {},
    party = [],
    ends = [],
    drains = [],
    pipes,
    huts,
  } = wings[d.id];
  // Merge the short, collinear vertices at the two surveyed step axes.
  const p =
    d.id === 1202230009 ? eastLink(g, d.p) : d.id === 960668927 ? d.p.filter((_, i) => i !== 13) : d.p;
  const sloping = (i) => galleries[i] || rooms.includes(i);
  const core = insetPlan(p, (i) => (galleries[i] ? recess : 0));
  const top = insetPlan(p, (i) => (sloping(i) ? run : 0));
  const attic = insetPlan(p, (i) => (galleries[i] ? recess : rooms.includes(i) ? 1.286 : 0));
  model.solid(d.p);
  g.prism(plaster, core, 0, eave - 0.218, [], plaster, 0.928);
  g.prism(plaster, attic, eave - 0.005, crest - eave);
  roofCap(g, p, top);
  for (const [key] of Object.entries(galleries)) {
    const i = +key,
      j = (i + 1) % p.length;
    const slab = [p[i], p[j], core[j], core[i]];
    for (let k = 0; k < 4; k++) g.prism(edge, slab, base + k * rise - 0.224, 0.224, [], stone(0xaaa9a5));
  }
  elevations(g, p, top, (i, w, l, r) => {
    if (party.includes(i)) return;
    if (sloping(i)) {
      const openings =
        d.id === 1202230009 && i === 8
          ? eastEnd(g, w)
          : galleries[i]
            ? gallery(g, model, w, ...galleries[i])
            : backWall(
                g,
                model,
                w,
                entries[i],
                i,
                (d.id === 960668927 && i === 14) || (d.id === 1202230007 && i === 4),
              );
      roofBand(g, w, openings, l, r, !!galleries[i]);
    } else {
      // Close the triangular return at the end of the tiled face.
      if (l || r)
        g.face(
          plaster,
          [-w / 2, eave, 0.003],
          [w / 2, eave, 0.003],
          [w / 2 + r, crest, 0.003],
          [-w / 2 + l, crest, 0.003],
        );
      const gap = (d.id === 960668927 && i === 13) || (d.id === 1202230007 && i === 3);
      if (gap) {
        // The faces inside the passage are unpierced in photograph 5.
        g.box(C.greyBlue, 0, 0.067, 0.053, w, 0.586, 0.119);
        for (let j = 0; j < 4; j++)
          for (const y of [1.329, 2.945]) g.panel(0x796d4d, 0, y + j * rise, 0.014, w, 0.023);
      } else if (ends.includes(i)) gable(g, w, !!Object.keys(galleries).length);
      else if (w > 1.32 && w < 3.2) {
        for (let j = 0; j < 4; j++)
          lights(g, 0, base + j * rise + 1.137, 0.035, 0.559, 1.248, { cols: 1, frame: C.trim, seed: j });
      }
    }
    if (d.id === 960668927 && i === 14) {
      const u = w / 2 - 0.257;
      g.box(C.ivory, u, 0.425, 0.257, 0.069, eave - 0.506, 0.071);
      for (const y of [1.132, 3.299, 6.543, 9.768, 12.96]) {
        g.box(0x838581, u, y, 0.211, 0.087, 0.043, 0.191);
        g.beam(C.ivory, [u, y - 0.089, 0.257], [u - 0.276, y + 0.087, 0.173], 0.038, 6);
      }
    }
    if (drains.includes(i)) {
      const x = w / 2 - 0.748;
      downpipe(g, x, 0.226, eave - 0.252);
      for (let j = 0; j < 4; j++) g.box(C.grey, x, base + 0.526 + j * rise, 0.104, 0.117, 0.055, 0.217);
    }
  });
  serviceRoof(g, pipes, huts);
}
