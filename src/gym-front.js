import { C, metal, glass, stone, tint } from './materials.js';
import { rect, dist, direction, lerp } from './geo.js';
import { barrier, bay, downlight, entryGlass, lights, plan, stoop } from './exterior.js';
import { inscription } from './architecture.js';

const bone = stone(0xe8e4d8),
  trim = stone(0xd2d0c6),
  reveal = stone(0xcac2ae);
const rail = metal(0x909492),
  sash = metal(0x3e4342),
  glassBlue = glass(0x455963);
const front = -26.8,
  back = -31.52,
  mid = -277.47;

// Green hardstanding runs from the recessed steps to the sports court.
export const gymCourt = [
  [-6.02, 0.35],
  [5.874, 0.35],
  [6.322, 1.41],
  [10.93, 1.41],
  [10.93, 8.08],
  [6.01, 8.08],
  [6.01, 15.41],
  [-11.64, 15.41],
  [-11.64, 5.01],
  [-6.02, 5.01],
].map(([x, z]) => [mid + x, front + z]);

function blade(g, model) {
  // Four square holes in the west blade. Split the slab both ways so light
  // reaches the entry through the holes from the side of the display.
  g.frame(-6.12, -1.07, Math.PI / 2, () => {
    const split = (lo, hi, y, h) => g.box(bone, (lo + hi) / 2, y, 0, hi - lo, h, 0.46);
    split(-3.78, 5.83, 0.045, 6.54);
    for (const v of [6.585, 7.845]) {
      split(-3.78, 1.32, v, 0.82);
      split(2.14, 2.62, v, 0.82);
      split(3.44, 5.83, v, 0.82);
    }
    split(-3.78, 5.83, 7.405, 0.44);
    split(-3.78, 5.83, 8.665, 2.085);
    g.box(trim, 1.025, 10.75, 0, 9.69, 0.13, 0.53);
    g.box(trim, 5.84, 0.045, 0, 0.15, 10.73, 0.516);
    barrier(g, model, 1.025, 0, 9.69, 0.5);
  });
}

function entry(g, model, wall) {
  g.frame(mid, front, 0, () => {
    stoop(g, model, 9.08, -4.76, 0.35, 0.56, 3, 0.414, false, stone(0xbdb8aa));
    g.box(0xa9a69d, 0, 0.091, 1.51, 8.8, 0.012, 0.22);
    for (let i = -3; i <= 3; i++) g.box(0x4f5657, 0, 0.102, 1.51 + 0.03 * i, 8.77, 0.008, 0.013);
    blade(g, model);
    // The two narrow flanking ramps extend beyond the front steps.
    for (const s of [-1, 1]) {
      const x = s * 5.22,
        run = 4.88;
      const ramp = (x, z, lift = 0) => [x, 0.56 - ((z - 0.35) / run) * 0.47 + lift, z];
      const left = x - 0.647,
        right = x + 0.647;
      g.box(stone(0xbdb8aa), x, 0.05, -2.205, 1.36, 0.51, 5.11);
      model.floors.push({ p: rect(mid + x - 0.683, front - 4.76, mid + x + 0.683, front + 0.35), y: 0.56 });
      g.face(C.concrete, ramp(left, 0.35), ramp(left, 5.23), ramp(right, 5.23), ramp(right, 0.35));
      for (const side of [-1, 1]) {
        const u = x + 0.647 * side;
        const edge = [ramp(u, 0.35), [u, 0.04, 0.35], [u, 0.04, 5.23], ramp(u, 5.23)];
        g.face(trim, ...(side === 1 ? edge.reverse() : edge));
        for (const h of [0.11, 0.58, 0.91])
          g.beam(rail, ramp(u, 0.35, h), ramp(u, 5.23, h), h === 0.91 ? 0.038 : 0.024, 7);
        for (let i = 0; i <= 4; i++) {
          const [a, h, b] = ramp(u, 0.35 + 1.22 * i);
          g.post(rail, a, h, b, 0.031, 0.92, 7);
        }
        barrier(g, model, u, 2.79, 0.07, run, 1.5);
      }
      model.floors.push({
        p: rect(mid + left, front + 0.35, mid + right, front + 5.23),
        y: 0.56,
        base: 0.09,
        ramp: [1, front + 5.23, front + 0.35],
      });
    }

    g.box(bone, 0, 9.28, 1.1, 12.39, 0.64, 0.4);
    g.box(wall, 0, 8.92, -1.91, 12.39, 0.97, 6.13);
    g.box(trim, 0, 8.81, -1.91, 12.39, 0.116, 6.13);
    g.box(bone, 0, 9.89, -1.93, 12.65, 0.45, 6.33);
    g.box(0x737676, 0, 10.34, -1.93, 12.67, 0.086, 6.33);
    for (let i = -3; i <= 3; i++) g.box(reveal, i * 1.65, 8.79, -1.89, 0.052, 0.03, 5.76);
    for (let i = -2; i <= 2; i++) for (const z of [-2.83, 0.26]) downlight(g, 2.23 * i, 8.81, z);
    g.box(reveal, 0, 8.42, 0.46, 12, 0.392, 0.34);

    // Tall glazing above the doors is recessed a second time under the roof.
    lights(g, 0, 4.5, -4.631, 11.73, 4.27, {
      frame: sash,
      pane: glass(0x3b4f55),
      cols: 10,
      rows: [0.19, 0.78, 1],
      solid: true,
      bar: 0.084,
    });
    g.box(bone, 0, 3.61, -4.08, 11.88, 0.94, 1.45);
    g.box(0x265657, 0, 3.71, -3.3, 11.39, 0.76, 0.12);
    g.box(0x408b91, 0, 3.78, -3.221, 11.21, 0.621, 0.04);
    inscription(g, '上海中学体育馆', 0, 4.09, -3.194, 0.419, false, C.white, 1.67);
    for (const s of [-1, 1]) {
      g.box(reveal, s * 4.85, 0.56, -4.37, 2.03, 3.06, 0.71);
      lights(g, s * 4.88, 0.77, -3.965, 1.58, 2.66, { cols: 2, frame: sash, pane: C.deep });
      g.box(trim, 5.72 * s, 0.56, -3.7, 0.26, 8.26, 1.97);
      for (const z of [-2.65, -0.88]) g.box(reveal, 5.911 * s, 0.35, z, 0.073, 8.48, 0.06);
      barrier(g, model, s * 4.85, -4.32, 2.14, 0.762);
    }
    entryGlass(g, 0, 0.561, -4.558, 7.56, 3.02, { frame: sash, pairs: 3, sidelights: 0.7 });
    g.box(0x894535, 0, 0.563, -3.93, 6.21, 0.023, 0.88);
    barrier(g, model, 0, -4.556, 7.55, 0.32);

    // A narrow stair tower flanks the portico. The square pairs sit below
    // a raised blank panel and a projecting string course.
    g.box(wall, 8.46, 0.02, -1.95, 4.98, 12.39, 5.77);
    g.box(trim, 8.46, 0.08, 0.99, 4.95, 0.32, 0.22);
    for (const x of [6.14, 10.78]) {
      g.box(trim, x, 0.12, 1.024, 0.32, 12.47, 0.38);
      g.box(bone, x, 12.37, -1.93, 0.33, 0.22, 6.23);
    }
    for (const y of [1.12, 4.09, 7.06])
      for (const s of [-1, 1])
        bay(g, 8.46 + s * 0.4, y, 0.951, 0.8, 1.21, 0.48, 0.79, 0.19, wall, {
          cols: 1,
          rows: [1],
          pane: C.deep,
          frame: rail,
          bar: 0.044,
          stoneSill: false,
          depth: 0.16,
        });
    g.box(bone, 8.46, 8.95, 1.13, 5.04, 0.44, 0.67);
    g.box(0xa69e8b, 8.46, 9.39, 1.14, 4.97, 0.071, 0.68);
    g.box(0xdfd7c5, 8.46, 12.27, -1.87, 4.99, 0.28, 6.04);
    inscription(g, '体育馆', 8.46, 9.91, 0.951, 0.558, false, 0x73533d, 1.76, 0.049);
    barrier(g, model, 8.46, -1.85, 5.01, 6.09);
  });
}

function display(g, model) {
  // Free-standing LED cabinet and steel return frame in front of the glazing.
  for (const s of [-1, 1]) {
    const x = s * 5.74;
    g.box(bone, x, 0.1, 1.55, 0.31, 9.54, 0.41);
    g.box(rail, x, 0.105, 1.55, 0.43, 0.34, 0.49);
    g.box(trim, x, 9.21, 0.68, 0.31, 0.43, 2.06);
    for (const y of [4.74, 8.82]) g.box(sash, x, y, 1.83, 0.32, 0.16, 0.53);
    barrier(g, model, x, 1.55, 0.43, 0.49);
  }
  g.box(rail, 0, 4.37, 1.994, 11.92, 5.49, 0.39);
  g.box(0xe9e4d9, 0, 4.4, 2.19, 11.93, 5.42, 0.098);
  g.box(0x4b4140, 0, 4.5, 2.25, 11.72, 5.22, 0.04);
  g.panel(0x382d2d, 0, 4.59, 2.276, 11.54, 5.04, 0.72);
  for (let j = 1; j < 10; j++) g.panel(0x433636, 0, 4.59 + j * 0.5, 2.281, 11.54, 0.019);
  inscription(g, '上海市上海中学', 0, 7.94, 2.296, 0.827, false, 0xff9957, 1.38);
  inscription(g, '欢迎您', 0, 6.32, 2.296, 0.93, false, 0xffad69, 1.38);
  for (let i = -3; i <= 3; i++) g.box(rail, i * 1.72, 4.58, 1.76, 0.08, 4.97, 0.09);
}

// The display spans an open colonnade. The window wall steps back to
// the inner face, leaving both the posts and the return beam exposed.
function forecourt(g, model, a, b, c, inner) {
  const platform = [a, b, c, ...inner.slice().reverse()];
  g.prism(trim, platform, 0.04, 0.33, [], C.concrete);
  model.floors.push({ p: platform, y: 0.37 });
  const a1 = [-303.62, -39.05],
    tip = [-283.59, -22.06];
  const frame = (p, q, draw) => g.frame(...lerp(p, q, 0.5), direction(p, q), () => draw(dist(p, q)));
  for (const [u, v] of [
    [a1, b],
    [b, tip],
    [a1, inner[0]],
  ]) {
    frame(u, v, (length) => {
      g.box(bone, 0, 8.79, 0, length + 0.15, 0.83, 0.54);
      g.box(trim, 0, 9.62, 0, length + 0.16, 0.093, 0.6);
    });
  }
  for (const [x, z] of [a1, lerp(a1, b, 0.36), lerp(a1, b, 0.67), b, lerp(b, tip, 0.5)]) {
    g.box(bone, x, 0.05, z, 0.56, 9.52, 0.51);
    g.box(trim, x, 0.09, z, 0.59, 0.42, 0.55);
    barrier(g, model, x, z, 0.56, 0.53);
  }
  // A short return faces the track below the main sign.
  const landing = [b, tip, c];
  g.prism(trim, landing, 0.044, 0.324, [], C.concrete);
  model.floors.push({ p: landing, y: 0.368 });
  frame(a1, b, (span) => {
    g.frame(2.3, -1.24, 0, () => display(g, model));
    for (const v of [-1.99, 1.91]) g.box(rail, v, 8.97, -2.1, 0.151, 0.33, 4.22);
    const depth = 0.616;
    g.box(trim, 0, 0.089, depth / 2, span, 0.15, depth);
    model.floors.push({ p: plan(g, rect(-span / 2, 0, span / 2, depth)), y: 0.239 });
  });
  frame(b, tip, (span) => {
    g.box(trim, 0, 0.089, 0.17, span, 0.15, 0.37);
    model.floors.push({ p: plan(g, rect(-span / 2, -0.015, span / 2, 0.355)), y: 0.239 });
    for (const s of [-1, 1]) {
      const x = (s * span) / 4;
      g.box(0x888d8a, x, 0.377, 0, span / 2 - 0.56, 0.05, 0.062);
      g.box(rail, x, 1.19, 0, span / 2 - 0.56, 0.055, 0.064);
      for (let j = -11; j <= 11; j++) g.box(rail, x + 0.18 * j, 0.393, 0, 0.025, 0.804, 0.025);
      barrier(g, model, x, 0, span / 2 - 0.5, 0.069, 1.27);
    }
  });
}
function ribbon(g, model, a, b, n, wall, accent, inset = false) {
  const width = dist(a, b),
    pitch = width / n;
  g.frame(...lerp(a, b, 0.5), direction(a, b), () => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * pitch;
      for (let j = 0; j <= 1; j++) {
        const y = 0.19 + j * 4.36;
        if (inset && j === 0 && i === 1) {
          entryGlass(g, x, 0.37, 0.106, pitch - 0.87, 3.24, { pairs: 2, frame: sash, pane: glassBlue });
          continue;
        }
        const w = inset ? pitch - 0.78 : pitch - 1.11;
        bay(
          g,
          x,
          y,
          0.043,
          pitch,
          4.36,
          w,
          j ? 2.73 : inset ? 3.31 : 2.91,
          j ? 0.72 : inset ? 0.21 : 0.53,
          wall,
          {
            pane: tint(glassBlue, 1 + (i % 3) * 0.04),
            cols: 4,
            rows: [0.25, 0.78, 1],
            frame: sash,
            seed: i + j * 2,
            bar: 0.064,
            depth: 0.216,
            stoneSill: trim,
          },
        );
      }
      const u = x - pitch / 2;
      g.box(trim, u, 0.07, 0.53, 0.466, 9.42, 1.07);
      g.box(accent, u, 0.15, 1.083, 0.347, 9.43, 0.097);
      g.box(bone, u, 9.5, 0.573, 0.482, 0.125, 1.154);
      barrier(g, model, u, 0.51, 0.49, 1.19);
    }
    g.box(0x91857a, 0, 0.07, 0.18, width, 0.33, 0.29);
    barrier(g, model, 0, 0.206, width, 0.444);
    g.box(trim, 0, 8.72, 0.55, width, 0.48, 1.23);
    g.box(bone, 0, 9.2, 0.53, width + 0.07, 0.23, 1.36);
    g.box(0x817b71, 0, 9.417, 0.53, width, 0.083, 1.4);
  });
}

export function southWing(g, model, wall, accent) {
  const a = [-303.62, -38.97],
    b = [-292.93, -22.04],
    c = [-283.84, front];
  const d = [-271.22, front],
    e = [-228.36, -26.57],
    f = [-228.25, -39.44],
    h = [-277.65, -39.91];
  const inner = [
    [-296.58, -39.06],
    [-292.51, -31.99],
    [-283.75, -31.68],
  ];
  const outline = [
    ...inner,
    [-283.72, back],
    [-271.22, back],
    d,
    e,
    f,
    h,
    [-275.49, -42.92],
    [-271.11, -51.18],
    [-269.31, -61.54],
    [-278.12, -61.54],
    [-278.12, -39.35],
  ];
  g.prism(wall, outline, 0.005, 9.17, [], 0x585c63);
  model.solid(outline);
  g.line(trim, outline, 9.08, 0.26, 0.31, true);
  g.line(0x88867d, outline, 9.39, 0.305, 0.08, true);
  forecourt(g, model, a, b, c, inner);
  ribbon(g, model, inner[0], inner[1], 2, wall, bone, true);
  ribbon(g, model, inner[1], inner[2], 2, wall, bone, true);
  ribbon(g, model, lerp(d, e, 0.109), e, 7, wall, bone);
  ribbon(g, model, e, f, 3, wall, accent);
  ribbon(g, model, f, h, 9, wall, trim);
  ribbon(g, model, [-275.49, -42.92], [-271.11, -51.18], 2, wall, trim);
  ribbon(g, model, [-271.11, -51.18], [-269.31, -61.54], 2, wall, trim);
  entry(g, model, wall);
  for (const s of [-1, 1]) {
    const x = -300.7 + 6.8 * s;
    g.box(C.concrete, x, 0.1, -18.26, 3.95, 0.37, 0.91);
    for (let i = -2; i <= 2; i++)
      g.ellipsoid(i % 2 === 0 ? 0x416537 : 0x79903e, x + i * 0.73, 0.61, -18.26, 0.573, 0.39, 0.48, 8, 5);
    barrier(g, model, x, -18.26, 4, 0.92);
  }
}
