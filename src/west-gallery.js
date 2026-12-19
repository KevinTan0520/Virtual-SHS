import { C } from './materials.js';
import { mix } from './geo.js';
import { door, windowBay } from './architecture.js';
import {
  chalk,
  edge,
  ochre,
  frame,
  soffit,
  trim,
  pane,
  deck,
  glazedBay,
  guardLine,
  downlights,
  balustrade,
  section,
} from './west-detail.js';

const bridge = 12.23,
  crown = 16.31,
  middle = 8.2;

// A section through the glazed staircase. The soffit follows the two
// straight flights and the level half-landing seen from the athletics field.
function slopedBand(g, x0, x1, y0, y1, z0, z1, h, side, under = side) {
  const a = [x0, y0, z1],
    b = [x1, y1, z1],
    c = [x1, y1, z0],
    d = [x0, y0, z0];
  const high = ([x, y, z]) => [x, y + h, z];
  g.face(under, a, d, c, b);
  g.face(side, high(a), high(b), high(c), high(d));
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ])
    g.face(side, p, q, high(q), high(p));
}
function enclosedFlight(g, path, z0, z1) {
  for (let i = 1; i < path.length; i++) {
    const [a, y0] = path[i - 1],
      [b, y1] = path[i];
    slopedBand(g, a, b, y0 - 0.53, y1 - 0.53, z0, z1, 0.34, chalk, soffit);
    const count = y0 === y1 ? 1 : 12;
    for (let j = 0; j < count; j++) {
      const h = mix(y0, y1, (j + 0.5) / count),
        step = (b - a) / count;
      g.box(edge, a + (j + 0.5) * step, h - 0.29, (z0 + z1) * 0.5, step, 0.294, z1 - z0 - 0.12);
    }
    for (const z of [z0 + 0.16, z1 - 0.16]) {
      g.beam(trim, [a, y0 + 0.92, z], [b, y1 + 0.92, z], 0.033, 7);
      const n = Math.ceil((b - a) / 0.54);
      for (let j = 0; j < n; j++)
        g.post(trim, mix(a, b, (j + 0.5) / n), mix(y0, y1, (j + 0.5) / n), z, 0.016, 0.94, 5);
    }
  }
}

function stairBox(g, l, r, depth, corner = false) {
  const width = r - l;
  const u = (f) => l + width * f;
  const rise = [
    [l, middle],
    [u(0.285), middle],
    [u(0.507), 10.215],
    [u(0.696), 10.215],
    [u(0.926), bridge],
    [r, bridge],
  ];
  const turn = [
    [u(0.285), middle],
    [u(0.507), 6.18],
    [u(0.696), 6.18],
    [u(0.926), deck],
    [r, deck],
  ];
  enclosedFlight(g, rise, -2.24, -0.24);
  enclosedFlight(g, turn, -4.49, -2.25);
  g.box(edge, u(0.15), middle - 0.45, -depth / 2, width * 0.3, 0.45, depth);
  g.box(soffit, u(0.15), middle - 0.54, -depth / 2, width * 0.3, 0.11, depth);
  // A continuous white frame on the outside and a warmer inner reveal.
  for (const [path, z] of [
    [rise, 0.076],
    [turn, -0.17],
  ]) {
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [v, h] = path[i];
      slopedBand(g, x, v, y - 0.52, h - 0.52, z - 0.38, z + 0.15, 0.54, chalk);
      slopedBand(g, x, v, y - 0.71, h - 0.71, z - 0.35, z + 0.08, 0.19, ochre, soffit);
    }
  }
  // Lower glazing is trapezoidal at each landing. Every mullion stops on
  // the same profile as the stair edge; there is no X-bracing across the view.
  for (const [path, front] of [
    [rise, 0],
    [turn, -0.26],
  ]) {
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [v, h] = path[i];
      const lower = path === turn,
        divisions = Math.max(1, Math.round((v - x) / 1.27));
      const ceil = (t) => (lower ? mix(rise[i][1], rise[i + 1][1], t) - 0.56 : bridge + 0.02);
      for (let j = 0; j < divisions; j++) {
        const s = j / divisions,
          t = (j + 1) / divisions;
        const a = mix(x, v, s),
          b = mix(x, v, t),
          y0 = mix(y, h, s),
          y1 = mix(y, h, t);
        if (ceil(s) - y0 > 0.04 || ceil(t) - y1 > 0.04) {
          const ht = Math.max(0.05, ceil(s) - y0);
          g.box(chalk, a, y0, front + 0.026, 0.135, ht, 0.21);
          g.face(
            C.curtain,
            [b, y1, front],
            [b, Math.max(y1 + 0.001, ceil(t)), front],
            [a, ceil(s), front],
            [a, y0, front],
          );
        }
      }
    }
  }
  const x = u(0.285);
  for (const [u0, rot, base] of [
    [l, Math.PI / 2, middle],
    [r, -Math.PI / 2, deck],
  ]) {
    if (corner && u0 === l) continue;
    g.frame(u0, -depth / 2, rot, () => {
      for (let at = base; at < bridge - 0.1; at += 4.04)
        glazedBay(
          g,
          -depth / 2,
          depth / 2,
          0,
          at,
          Math.min(bridge, at + 4.05),
          Math.ceil(depth / 1.22),
          false,
        );
    });
  }
  g.box(chalk, r, deck, -0.15, 0.17, bridge - deck, 0.32);
  g.box(chalk, x, middle, -0.04, 0.17, bridge - middle, 0.16);
  // Glazed return behind the stair and a row of lights under the projecting end.
  g.frame((l + r) / 2, -depth, Math.PI, () => {
    glazedBay(g, -width / 2, width / 2, 0, middle, bridge, Math.round(width / 1.29), false);
  });
  for (const z of [-0.65, -depth + 0.67]) downlights(g, l, z, x, z, middle - 0.54, 4);
}
function ribbon(g, l, r, depth, towers) {
  const length = r - l,
    mid = (l + r) / 2;
  g.box(0x828686, mid, crown - 0.22, -depth / 2, length, 0.24, depth);
  g.box(chalk, mid, crown - 0.57, -depth / 2, length + 0.08, 0.43, depth + 0.23);
  g.box(frame, mid, crown - 0.06, 0.105, length + 0.11, 0.079, 0.136);
  g.box(0x7f817f, mid, crown - 0.587, -depth / 2, length, 0.024, depth - 0.15);
  g.box(0x736354, mid, bridge - 0.048, -depth / 2, length, 0.198, depth);
  g.box(chalk, mid, bridge - 0.176, 0.056, length, 0.43, 0.27);
  for (const s of [-1, 1]) {
    g.frame(mid, s === 1 ? 0 : -depth, s === 1 ? 0 : Math.PI, () => {
      glazedBay(g, -length / 2, length / 2, 0, bridge + 0.212, crown - 0.508, Math.round(length / 1.28));
    });
  }
  for (let j = 0; j < Math.floor(length / 2.78); j++) {
    g.box(C.lamp, l + 1.4 + j * 2.78, crown - 0.671, -depth / 2, 0.19, 0.086, depth * 0.59);
  }
  let last = l;
  for (const [a, b] of [...towers, [r, r]]) {
    if (a > last) {
      const w = a - last,
        x = (last + a) / 2;
      g.box(chalk, x, bridge - 0.58, -depth / 2, w, 0.51, depth + 0.32);
      g.box(ochre, x, bridge - 0.84, -depth / 2, w, 0.27, depth + 0.08);
      g.box(soffit, x, bridge - 0.852, -depth / 2, w, 0.021, depth - 0.25);
      for (const z of [-0.89, -depth + 0.86]) downlights(g, last, z, a, z, bridge - 0.85, Math.ceil(w / 2.8));
    }
    if (a !== b) stairBox(g, a, b, depth, towers.length === 1);
    last = b;
  }
  guardLine(
    g,
    [
      [l, 0.04],
      [r, 0.04],
    ],
    crown + 0.025,
    { height: 1.17 },
  );
  for (const [a, b] of towers) {
    g.box(0x84533a, (a + b) / 2, crown + 0.024, -depth + 0.54, b - a - 0.8, 0.36, 0.55);
    g.box(0x608440, (a + b) / 2, crown + 0.383, -depth + 0.54, b - a - 0.9, 0.29, 0.46);
  }
}

// Eastern bay of B projects over the deck, offset from C and D. A transverse
// enclosed bridge turns the corner before reaching this final flight.
function returnBay(g) {
  const x0 = -416.37,
    x1 = -405.02,
    z = -103.76;
  const depth = x1 - x0;
  g.frame(x1, 0, -Math.PI / 2, () => {
    const l = 103.76,
      r = 127.36;
    ribbon(g, l, r, 5.63, [[l, r]]);
  });
  // The cream blank corner, five tall windows and balcony face south.
  g.frame(x0, z + 0.083, 0, () => {
    section(g, 0, -5.64, depth, 0, middle - 0.32, 4.56, chalk);
    section(g, 0, -5.65, depth, 0.012, middle - 0.59, 0.29, ochre);
    section(g, 0, -5.71, depth, -0.09, middle - 0.614, 0.032, soffit);
    const w = 4.92,
      cx = depth - 5.29;
    windowBay(g, cx, middle + 0.19, 0.032, w, 3.16, {
      frame: chalk,
      glass: pane,
      bars: 5,
      transom: 0.44,
      thick: 0.133,
      sill: false,
    });
    for (let j = 0; j < 6; j++)
      g.box(chalk, cx - w / 2 + (j * w) / 5, middle + 0.118, 0.19, 0.13, 3.31, 0.33);
    for (const v of [0.49, 1.17]) g.box(edge, cx, middle + v, 0.166, w, 0.061, 0.091);
    for (let j = 0; j < 38; j++)
      g.box(trim, cx - w / 2 + ((j + 0.5) * w) / 38, middle + 0.21, 0.14, 0.022, 0.74, 0.023);
    section(g, 0, -5.86, depth, -0.12, bridge - 0.21, 0.39, chalk);
    section(g, 0, -0.23, depth, 0.14, bridge + 0.04, 0.191, chalk);
    section(g, 0, -1.85, depth, -0.84, bridge + 0.14, 3.69, C.deep);
    glazedBay(g, 0, depth - 0.11, -0.695, bridge + 0.18, crown - 0.53, 13);
    balustrade(g, [0, 0.07], [depth, 0.07], bridge + 0.212);
    section(g, 0, -5.91, depth, 0.12, crown - 0.542, 0.49, chalk);
    g.box(frame, depth / 2, crown - 0.059, -0.013, depth, 0.076, 0.224);
    balustrade(g, [0, 0.051], [depth, 0.051], crown + 0.016);
    downlights(g, 0, -0.89, depth, -0.89, middle - 0.622, 8);
  });
  // Entrance set back below the stair. Keep the corner itself open on the podium.
  g.frame(-410.53, -106.21, 0, () => {
    g.box(soffit, 2.72, deck, -0.03, 5.47, 3.55, 0.38);
    door(g, 1.97, deck, 0.18, 3.74, 3.13, frame, 4);
    for (let i = 0; i < 10; i++) g.box(0x754e33, 4.32 + 0.117 * i, deck, 0.177, 0.056, 3.42, 0.095);
  });
  // The band at the next level wraps around the same corner, but is set
  // further forward than the bridge. Leave the shadow gap behind the railing.
  g.frame(-410.8, -103.62, 0, () => {
    g.box(frame, 0, crown, 0.034, 12.09, 0.104, 0.128);
    balustrade(g, [-5.96, 0.073], [5.87, 0.073], crown + 0.051, crown + 0.051, { height: 1.22 });
    g.box(chalk, 0, 19.89, -1.06, 12.43, 4.35, 2.85);
    g.box(soffit, 0, 19.675, -0.91, 12.36, 0.23, 2.66);
    g.box(ochre, 0, 20.04, 0.37, 10.18, 0.47, 0.167);
    g.box(chalk, 0, 20.51, 0.46, 10.23, 0.152, 0.324);
    for (let i = -1; i <= 1; i++)
      windowBay(g, i * 3.46, 20.73, 0.382, 3.12, 2.38, {
        bars: 2,
        transom: 0,
        frame,
        glass: pane,
        sill: false,
        thick: 0.074,
      });
    g.box(frame, 0, 24.21, -0.96, 12.56, 0.11, 2.87);
    balustrade(g, [-6.1, 0.15], [6.08, 0.15], 24.3);
    downlights(g, -5.94, -0.3, 5.94, -0.3, 19.675, 7);
  });
}
export function westGallery(g) {
  g.frame(-411.66, 0, -Math.PI / 2, () => {
    ribbon(g, 13.74, 103.76, 6.84, [
      [13.74, 35.53],
      [59.6, 81.38],
    ]);
    // The low southern end sits forward of the upper storey.
    g.box(chalk, 11.79, middle - 0.37, -3.42, 3.91, 4.87, 6.85);
    g.box(ochre, 11.79, middle - 0.59, -3.42, 3.91, 0.26, 6.85);
    glazedBay(g, 9.99, 13.77, 0.066, middle + 0.12, bridge - 0.22, 3, false);
    g.frame(9.83, -3.42, Math.PI / 2, () => {
      windowBay(g, 1.37, middle + 0.26, 0.055, 3.68, 3.13, {
        frame: chalk,
        glass: pane,
        bars: 4,
        transom: 0,
        thick: 0.138,
        sill: false,
      });
    });
    balustrade(g, [9.85, 0.12], [13.78, 0.12], bridge + 0.32);
    g.frame(13.74, -3.42, Math.PI / 2, () => glazedBay(g, -3.42, 3.42, 0, bridge + 0.27, crown - 0.455, 6));
    g.box(chalk, 13.74, bridge - 0.27, -3.42, 0.28, 0.52, 6.89);
    g.frame(103.76, -3.42, -Math.PI / 2, () => glazedBay(g, -3.42, 3.42, 0, bridge + 0.21, crown - 0.455, 6));
  });
  returnBay(g);
}
