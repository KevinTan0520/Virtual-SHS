// Nianci Library. The reading room and entrance tower use two separate arcs.
// Angles below start on the south tangent and turn towards the east.
import { glass, metal, stone, tint, M, pigment } from './materials.js';
import { rect } from './geo.js';
import { inscription, roofDeck } from './architecture.js';
import { barrier, bay, downlight, entryGlass, landing, lights, plan, stoop } from './exterior.js';

const wall = stone(0xf1deb1),
  pale = stone(0xf0e4c7),
  pier = stone(0xaab3b5);
const frame = metal(0x657071),
  plinth = stone(0x988e7f),
  flashing = metal(0x8d9494);
const gold = metal(0x946334),
  dark = pigment(M.MIRROR_GLASS, 0x243450),
  pane = glass(0x515d65);
const tile = pigment(M.BRICK, 0x988d7d),
  roof = stone(0x838789);
const rise = 3.946,
  top = 3 * rise,
  entry = 0.595,
  q = Math.PI / 2;
const tower = [-139.91, -47.254],
  reading = [-155.597, -37.505];
const towerRadius = 7.074,
  readRadius = 6.181;
const polar = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
const arc = (r, a = 0, b = q, n = 18) =>
  Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n));
const onSite = ([x, z], points) => points.map(([u, v]) => [x + u, z + v]);

function band(g, mat, inner, outer, y, h, a = 0, b = q) {
  const n = Math.max(3, Math.ceil((b - a) * 15));
  g.prism(mat, [...arc(outer, a, b, n), ...arc(inner, a, b, n).reverse()], y, h);
}

function fin(g, angle, r, height, w, d) {
  g.frame(0, 0, -angle, () => {
    g.box(pier, 0, 0.087, r, w, height - 0.087, d);
    g.box(tint(pier, 1.092), 0, height - 0.067, r, w + 0.04, 0.088, d + 0.037);
    g.box(plinth, 0, 0.039, r, w + 0.014, 0.473, d + 0.041);
  });
}

// Exactly five lights across and nine high (S103). The storey bands of
// both neighbouring elevations stop at the jambs, not inside the glass.
function cornerTower(g, model) {
  const r = towerRadius,
    side = 0.387,
    low = 1.582,
    high = 14.74;
  const delta = (q - 2 * side) / 5,
    chord = 2 * (r - 0.066) * Math.sin(delta / 2);
  const apothem = (r - 0.066) * Math.cos(delta / 2);
  g.prism(wall, [[-0.064, -0.064], ...arc(r - 0.262)], 0, 16.012, [], roof);
  for (const [a, b] of [
    [0, side],
    [q - side, q],
  ])
    band(g, wall, r - 0.314, r, 0.207, 16.024, a, b);
  band(g, wall, r - 0.33, r, 0.085, low - 0.082);
  band(g, tile, r - 0.41, r + 0.07, 0.042, 0.459);
  band(g, pier, r - 0.262, r + 0.164, low - 0.173, 0.182);
  band(g, wall, r - 0.31, r, high - 0.009, 1.649);
  band(g, flashing, r - 0.34, r + 0.094, high + 0.296, 0.122);
  band(g, pale, r - 0.322, r + 0.183, high + 0.406, 1.563);
  band(g, tint(pale, 0.932), r - 0.378, r + 0.215, high + 1.963, 0.096);
  for (const a of [0, q]) fin(g, a, r - 0.031, 16.936, 0.385, 0.731);
  for (let i = 0; i < 5; i++) {
    const a = side + (i + 0.5) * delta;
    g.frame(0, 0, -a, () => {
      for (let j = 0; j < 9; j++) {
        const h = (high - low) / 9;
        g.panel(tint(dark, 0.896 + j * 0.023 + i * 0.016), 0, low + h * j, apothem, chord + 0.008, h, 0.874);
      }
      for (let j = 0; j <= 9; j++)
        g.box(
          metal(0xb3aca0),
          0,
          low + (j * (high - low)) / 9 - 0.022,
          apothem + 0.032,
          chord + 0.018,
          0.051,
          0.079,
        );
    });
  }
  for (let i = 0; i <= 5; i++)
    g.frame(0, 0, -(side + i * delta), () =>
      g.box(metal(0xb5ae9c), 0, low, r - 0.02, 0.062, high - low, 0.129),
    );
  g.frame(0, 0, -0.201, () => {
    inscription(g, '念慈樓', 0, 9.071, r + 0.002, 0.723, true, gold, 2.087, 0.063);
    g.box(0x8b4c2c, -0.472, 6.62, r + 0.005, 0.137, 0.142, 0.045);
  });
  // The dark recessed roof of the tower sits behind the high curved parapet.
  for (const a of [0, q])
    g.frame(0, 0, -a, () => {
      g.box(wall, 0, 12.004, (r - 0.2) / 2, 0.219, 4.346, r - 0.2);
      g.box(pale, 0, 16.337, (r - 0.1) / 2, 0.277, 0.125, r - 0.035);
    });
  model.solid(plan(g, [[-0.24, -0.24], ...arc(r + 0.078)]));
}

function ribbon(g, x, y, z, w, count, seed) {
  lights(g, x, y, z, w, 1.955, {
    frame,
    cols: count,
    rows: [0.735, 1],
    bar: 0.062,
    pane: (i, j) =>
      glass(j ? 0x768186 : (i + seed) % 5 === 1 ? 0xa6a59c : (i + 2 * seed) % 7 === 0 ? 0x3b5059 : 0x626f72),
  });
  for (let i = 1; i < count; i += 2)
    g.box(0x6c7677, x + (i / count - 0.5) * w, y, z + 0.049, 0.055, 1.955, 0.067);
}

function readingCorner(g, model) {
  const r = readRadius,
    start = 0.437,
    end = 1.347;
  const center = (start + end) / 2;
  // A flat sign panel cuts a chord across the curved upper reading room.
  const ground = [[-0.081, -0.072], ...arc(r - 0.264, 0, start, 5), ...arc(r - 0.264, end, q, 4)];
  g.prism(wall, ground, 0, 3.546);
  model.solid(plan(g, ground));
  g.prism(wall, [[0, 0], ...arc(r - 0.206)], 3.538, top - 3.538, [], roof);
  g.frame(0, 0, -center, () => {
    const plane = (r - 0.264) * Math.cos((end - start) / 2);
    inscription(g, '圖書信息中心', 0, 2.413, plane + 0.004, 0.482, false, gold, 1.439, 0.051);
    inscription(g, 'Library & Media centre', 0, 1.799, plane + 0.006, 0.329, false, gold, 1, 0.027);
    const greener = pigment(M.HEDGE, 0x5b6737);
    g.box(tile, 0, 0.046, plane + 0.374, 4.751, 0.363, 0.858);
    g.box(pier, 0, 0.404, plane + 0.364, 4.864, 0.091, 0.969);
    for (let i = 0; i < 8; i++)
      g.box(
        tint(greener, 0.974 + 0.052 * (i % 3)),
        (i - 3.5) * 0.574,
        0.491,
        plane + 0.377,
        0.578,
        0.345,
        0.727,
      );
    barrier(g, model, 0, plane + 0.376, 4.825, 0.917, 1.143);
  });
  for (const [a, b, n] of [
    [0, start, 3],
    [start, end, 6],
    [end, q, 2],
  ]) {
    const angle = (b - a) / n,
      w = 2 * r * Math.sin(angle / 2);
    for (let j = 0; j < n; j++)
      g.frame(0, 0, -(a + (j + 0.5) * angle), () => {
        const z = r * Math.cos(angle / 2);
        for (const i of [1, 2]) ribbon(g, 0, i * rise + 1.074, z, w + 0.012, 1, j + i);
        if (b === start) ribbon(g, 0, 1.074, z - 0.23, w, 1, j);
      });
  }
  for (const i of [1, 2, 3]) {
    const y = i * rise - 0.397;
    band(g, pier, r - 0.338, r + 0.668, y, 0.14);
    band(g, pale, r - 0.338, r + 0.633, y + 0.134, i === 3 ? 0.987 : 1.337);
    if (i < 3) band(g, wall, r - 0.236, r + 0.078, y + 3.415, 0.533);
  }
  for (const a of [0, start, end, q]) fin(g, a, r + 0.31, top + 0.852, 0.429, 1.279);
}

function southWing(g, model) {
  const length = 22.25,
    pitch = length / 4;
  g.frame(-166.722, -31.324, 0.028, () => {
    // Long, recessed ground floor below two continuous projecting bands.
    for (let j = 0; j < 4; j++) {
      const u = (j - 1.5) * pitch;
      ribbon(g, u, 1.073, -0.767, pitch - 0.319, 6, j);
      for (const i of [1, 2]) ribbon(g, u, i * rise + 1.073, 0.035, pitch - 0.312, 6, i + j);
    }
    for (let i = 0; i < 4; i++) {
      const x = pitch * (i - 2);
      g.box(pier, x, 0.055, 0.088, 0.444, top + 0.789, 1.857);
      g.box(plinth, x, 0.032, 0.074, 0.492, 0.45, 1.883);
    }
    for (let i = 1; i <= 3; i++) {
      const y = i * rise - 0.397;
      g.box(pier, 0, y, -0.128, length + 0.201, 0.14, 1.589);
      g.box(pale, 0, y + 0.14, -0.172, length + 0.115, i === 3 ? 0.983 : 1.337, 1.615);
      if (i < 3) g.box(wall, 0, y + 3.42, -0.411, length, 0.54, 0.979);
    }
    g.box(tile, 0, 0.061, -0.117, length, 0.429, 1.872);
    barrier(g, model, 0, 0.057, length, 1.822);
  });
}

// Shallow curved ramp between the sign planter and the vestibule. Every
// short run has the same endpoints in the walking model and on the mesh.
function approach(g, model) {
  const inner = 6.891,
    outer = 8.156,
    left = reading[0] + outer;
  const rail = metal(0x8a9393),
    paving = stone(0xcac4b9);
  g.frame(...reading, 0, () => {
    const span = 18;
    const point = (r, i) => {
      const [x, z] = polar(r, 0.136 + ((q - 0.136) * i) / span);
      return [x, 0.089 + ((entry - 0.089) * i) / span, z];
    };
    for (let i = 0; i < span; i++) {
      const a = point(inner, i),
        b = point(inner, i + 1),
        c = point(outer, i + 1),
        d = point(outer, i);
      g.face(paving, a, d, c, b);
      g.face(plinth, [d[0], 0.04, d[2]], [c[0], 0.04, c[2]], c, d);
      g.face(plinth, [b[0], 0.04, b[2]], [a[0], 0.04, a[2]], a, b);
      const p = plan(
        g,
        [a, b, c, d].map(([x, , z]) => [x, z]),
      );
      model.floors.push({ p, flight: [p[0], p[1]], base: a[1], y: b[1] });
      for (const r of [inner, outer]) {
        const u = point(r, i),
          v = point(r, i + 1);
        for (const h of [0.518, 0.892])
          g.beam(rail, [u[0], u[1] + h, u[2]], [v[0], v[1] + h, v[2]], 0.027, 6);
        if (i % 3 === 0) g.post(rail, ...u, 0.03, 0.891, 7);
        if (i % 3 === 0) {
          const end = point(r, i + 3);
          model.solid(
            plan(g, [
              [u[0], u[2]],
              [end[0], end[2]],
              [end[0] + 0.039, end[2] + 0.039],
              [u[0] + 0.039, u[2] + 0.039],
            ]),
            [],
            1.73,
          );
        }
      }
    }
    for (const r of [inner, outer]) g.post(rail, r, entry, 0, 0.028, 0.893, 7);
  });
  landing(g, model, (left - 149.416) / 2, -39.903, left + 149.416, 4.796, entry, paving);
  // The four steps run continuously into the curved tower plinth.
  for (let i = 0; i < 4; i++) {
    const y = entry - (3 - i) * 0.127,
      depth = 2.046 - i * 0.328,
      angle = 0.689 - i * 0.133;
    const edge = Array.from({ length: 13 }, (_, j) =>
      polar(towerRadius + depth * (j / 12), angle * (1 - j / 12)),
    );
    const stair = [
      [left, -42.296],
      [-139.94, -42.296],
      [-139.94, -40.32],
      ...onSite(tower, [...arc(6.958, 0, angle, 12), ...edge]),
      [left, -40.18 + depth],
    ];
    g.prism(tint(paving, 0.764), stair, y - 0.127, 0.127, [], paving);
    model.floors.push({ p: stair, y });
  }
}

function recessedEntrance(g, model) {
  const x = -144.663,
    z = -40.18;
  g.frame(x, z, 0, () => {
    g.box(pale, 0, 3.481, -0.598, 9.558, 0.277, 3.18);
    for (let i = -2; i <= 2; i++) downlight(g, i * 1.959, 3.481, 0.043, 0.146);
    g.box(wall, 0, 3.726, 0.014, 9.543, top - 3.596, 0.097);
    for (let i = 1; i <= 3; i++) {
      const y = i * rise - 0.397;
      g.box(pier, 0, y, 0.454, 9.586, 0.139, 1.066);
      g.box(pale, 0, y + 0.133, 0.388, 9.54, i === 3 ? 0.993 : 1.337, 1.092);
      if (i < 3) ribbon(g, 0, i * rise + 1.073, 0.082, 9.41, 10, i);
    }
    entryGlass(g, 0, entry, -2.048, 6.089, 2.811, {
      frame: metal(0x716956),
      pane: glass(0x303f46),
      pairs: 2,
      sidelights: 1.001,
      transom: 0.778,
    });
    for (const s of [-1, 1]) {
      g.box(wall, 3.841 * s, 0.081, -2.084, 1.586, 3.477, 0.224);
      barrier(g, model, 3.849 * s, -2.025, 1.637, 0.212);
    }
    barrier(g, model, 0, -1.985, 6.218, 0.335);
    for (const s of [-1, 1]) {
      g.box(pier, s * 4.422, 3.42, -0.416, 0.237, 0.073, 2.669);
    }
  });
  g.frame(-149.416, -39.8, -q, () => {
    ribbon(g, 0, 1.197, 0.04, 4.534, 5, 0);
    for (const i of [1, 2]) ribbon(g, -0.947, i * rise + 1.072, 0.028, 2.738, 3, i);
    for (const i of [1, 2, 3]) {
      const y = i * rise - 0.397;
      g.box(pier, -0.914, y, 0.282, 2.969, 0.139, 0.783);
      g.box(pale, -0.914, y + 0.128, 0.26, 2.943, i === 3 ? 0.986 : 1.337, 0.763);
    }
  });
  approach(g, model);
}

function straight(g, len, count, storeys, options = {}) {
  const gap = len / count;
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * gap;
    for (let j = 0; j < storeys; j++) {
      if (options.skip?.(i, j)) continue;
      const w = gap * (options.narrow ? 0.517 : 0.747);
      bay(g, x, j * rise, 0, gap, rise, w, 2.039, 1.159, wall, {
        frame,
        bar: 0.063,
        rows: [0.74, 1],
        cols: Math.max(2, Math.round(w / 0.75)),
        upper: 2,
        seed: i + j,
        stoneSill: pier,
        pane,
        depth: 0.144,
      });
    }
  }
  for (let j = 0; j < storeys; j++) {
    if (!j && options.lowDoor) continue;
    g.box(pier, 0, j * rise + 0.221, 0.157, len + 0.107, 0.133, 0.338);
  }
  for (let j = 0; j <= count; j++) {
    if (j === 0 && options.firstOpen) continue;
    g.box(pier, (j - count / 2) * gap, 0.084, 0.211, 0.376, storeys * rise + 0.389, 0.549);
  }
  g.box(pale, 0, storeys * rise - 0.379, 0.08, len + 0.139, 0.644, 0.37);
  g.box(flashing, 0, storeys * rise + 0.265, 0.092, len + 0.298, 0.127, 0.453);
}

function back(g, model) {
  g.frame(-132.836, -55.062, -q, () => straight(g, 15.616, 3, 3, { firstOpen: true, narrow: true }));
  g.frame(-147.233, -62.87, Math.PI, () => straight(g, 28.796, 5, 3));
  // Low service door on the lake return (F022 / F040).
  g.frame(-161.631, -57.948, q, () => {
    straight(g, 9.844, 2, 4, { skip: (i, j) => (i === 0 && j < 2) || (i === 1 && !j), lowDoor: true });
    entryGlass(g, 2.473, 0.208, 0.126, 3.939, 2.737, { frame, pane: glass(0x696d6e), sidelights: 1.07 });
    g.box(pier, 2.473, 3.041, 0.483, 4.919, 0.316, 1.092);
    barrier(g, model, 2.471, 0.182, 4.131, 0.38);
    g.frame(2.472, 0, 0, () => stoop(g, model, 4.639, 0, 0.909, 0.208, 1));
  });
  g.frame(-172.376, -45.539, Math.PI + 0.0315, () => straight(g, 16.644, 3, 3));
  g.frame(-180.698, -42.442, q, () => straight(g, 6.181, 1, 3));
  g.frame(-177.878, -35.8725, q, () => straight(g, 6.959, 1, 3));
  g.frame(-162.8425, -49.1515, Math.atan2(7.749, -2.423), () => straight(g, Math.hypot(7.749, 2.423), 1, 3));
}

function roofscape(g, outline) {
  const penthouse = rect(-161.615, -62.841, -141.125, -44.378);
  g.prism(wall, penthouse, top, 3.61, [], stone(0xa9aba6));
  g.line(pale, penthouse, top + 3.45, 0.209, 0.287, true, 0.228);
  g.line(flashing, penthouse, top + 3.728, 0.344, 0.091, true, 0.354);
  for (const [x, z, a, len, n] of [
    [-151.37, -44.378, 0, 20.49, 4],
    [-151.37, -62.841, Math.PI, 20.49, 4],
    [-141.125, -53.609, -q, 18.463, 4],
  ]) {
    g.frame(x, z, a, () => {
      for (let i = 0; i < n; i++)
        bay(g, ((i - 1.5) * len) / n, top, 0, len / n, 3.48, len / n - 1.436, 1.729, 0.921, wall, {
          cols: 4,
          upper: 2,
          frame,
          pane,
          stoneSill: pier,
          depth: 0.14,
          seed: i,
        });
      for (let i = -2; i <= 2; i++) g.box(pier, (len * i) / n, top, 0.115, 0.357, 3.891, 0.446);
    });
  }
  // Service yard runs down the east side behind the tower.
  roofDeck(g, -136.935, -57.28, 8.455, 1.986, top + 0.055, q, 5);
  roofDeck(g, -139.362, -57.28, 8.455, 1.986, top + 0.055, q, 5);
  for (let i = 0; i < 7; i++)
    g.box(flashing, -135.292, top + 0.017, -57.203 + i * 0.117, 0.054, 0.079, 8.342);
  g.line(pale, outline.slice(1, 7), top, 0.189, 0.431, false, 0.192);
  g.line(flashing, outline.slice(1, 7), top + 0.413, 0.269, 0.118, false, 0.271);
}

export function nianci(g, d, model) {
  const outline = [
    [-132.836, -47.254],
    [-132.836, -62.87],
    [-161.631, -62.87],
    [-161.631, -53.026],
    [-164.054, -45.277],
    [-180.698, -45.801],
    [-180.698, -39.352],
    [-177.878, -39.352],
    [-177.878, -32.393],
    [-155.597, -31.999],
    [-155.597, -37.505],
    [-149.416, -37.505],
    [-149.416, -42.296],
    [-139.91, -42.296],
    [-139.91, -47.254],
  ];
  g.prism(wall, outline, 0, top, [], roof);
  model.solid(outline);
  // The entrance lintel supports the projecting second and third floors.
  g.box(wall, -144.663, 3.481, -41.227, 9.505, top - 3.481, 2.094);
  g.frame(...tower, 0, () => cornerTower(g, model));
  g.frame(...reading, 0, () => readingCorner(g, model));
  southWing(g, model);
  recessedEntrance(g, model);
  back(g, model);
  roofscape(g, outline);
}
