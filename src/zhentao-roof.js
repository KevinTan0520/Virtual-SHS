// The garden is deliberately asymmetric. S070 shows the larger plant room
// in the south wing, a long rooflight and a smaller light on either side.
import { rect, random } from './geo.js';
import { C, M, glass, metal, pigment, stone, tint } from './materials.js';
import { roofDeck } from './architecture.js';
import { entryGlass } from './exterior.js';
import { guardLine } from './west-detail.js';
import { chalk, level, screen, steel, upper } from './zhentao-detail.js';

const y = level[4],
  rim = stone(0xcac6b2),
  deck = 0x866e58;
const top = y + 0.113;

function boards(g, x0, z0, x1, z1, bottom, alongX = false) {
  const length = alongX ? x1 - x0 : z1 - z0,
    width = alongX ? z1 - z0 : x1 - x0;
  g.frame((x0 + x1) / 2, (z0 + z1) / 2, alongX ? Math.PI / 2 : 0, () => {
    g.box(deck, 0, bottom, 0, width, 0.107, length);
    const n = Math.round(length / 0.33),
      d = length / n;
    for (let i = 0; i < n; i++) {
      const z = d * (i - n / 2);
      g.flat(
        tint(deck, 0.929 + ((i * 17) % 13) * 0.015),
        rect(-width / 2, z + 0.006, width / 2, z + d - 0.012),
        bottom + 0.113,
      );
    }
  });
}

function bed(g, x0, z0, x1, z1, seed, meadow = false) {
  const green = meadow ? 0x76824a : [0x849f44, 0x799144, 0x9baf53, 0x5d773f][seed % 4];
  const path = rect(x0, z0, x1, z1),
    ground = y + 0.324;
  g.prism(stone(0x999580), path, y, 0.324, [], pigment(M.LAWN, green));
  g.line(rim, path, ground - 0.043, 0.162, 0.097, true, 0.147);
  const rng = random(731 + seed);
  const salvia = pigment(M.HEDGE, green);
  for (let j = 0; j < Math.floor(((x1 - x0) * (z1 - z0)) / (meadow ? 1.62 : 6.87)); j++) {
    const x = x0 + 0.58 + (x1 - x0 - 1.16) * rng(),
      z = z0 + 0.62 + (z1 - z0 - 1.24) * rng();
    const r = 0.16 + rng() * 0.321,
      h = meadow ? 0.155 + rng() * 0.302 : 0.134;
    g.ellipsoid(
      tint(salvia, 0.841 + rng() * 0.334),
      x,
      ground + 0.014,
      z,
      r,
      h,
      r * 1.209,
      5,
      2,
      0.331,
      rng,
      true,
    );
    if (meadow && j % 6 === 0)
      for (let i = 0; i < 3; i++)
        g.beam(
          0x979553,
          [x, ground, z],
          [x + 0.212 * (i - 1), ground + h + 0.371, z + rng() * 0.261],
          0.027,
          3,
          0.01,
        );
  }
}

function rooflight(g, x, z, w, d, n, h) {
  const sky = glass(0x94b2c2),
    frame = metal(0x7b8788);
  g.frame(x, z, 0, () => {
    const a = w / 2,
      b = d / 2,
      height = top + 0.218,
      ridge = height + h;
    g.box(frame, 0, top - 0.054, 0, w + 0.137, 0.273, d + 0.093);
    for (const s of [-1, 1]) {
      const yAt = (f) => ridge - Math.abs(f) * h;
      for (let j = 0; j < n; j++) {
        const z0 = (d * j) / n - b,
          z1 = (d * (j + 1)) / n - b;
        for (let i = 0; i < 2; i++) {
          const x0 = (i * a) / 2,
            x1 = ((i + 1) * a) / 2;
          const p = [
            [x0 * s, yAt(i / 2), z0],
            [x0 * s, yAt(i / 2), z1],
            [x1 * s, yAt((i + 1) / 2), z1],
            [x1 * s, yAt((i + 1) / 2), z0],
          ];
          g.face(tint(sky, 0.935 + 0.012 * ((j * 7 + i) % 9)), ...(s > 0 ? p : p.reverse()));
        }
      }
      g.face(frame, [a * s, height, b * s], [-a * s, height, b * s], [0, ridge, b * s]);
      for (let i = 0; i <= n; i++) {
        const dz = (d * i) / n - b;
        g.beam(frame, [0, ridge + 0.017, dz], [a * s, height + 0.017, dz], 0.037, 5);
      }
      for (const f of [0.5, 1]) g.box(frame, s * a * f, yAt(f) - 0.036, 0, 0.066, 0.084, d + 0.095);
    }
    g.box(frame, 0, ridge - 0.043, 0, 0.107, 0.106, d + 0.114);
  });
}

function plantRoom(g) {
  g.box(stone(0xdcc795), 118.993, top, -151.944, 4.916, 2.641, 12.352);
  g.box(rim, 118.993, top + 2.601, -151.944, 5.082, 0.123, 12.516);
  g.box(stone(0xa4a6a3), 118.993, top + 2.724, -151.944, 4.782, 0.055, 12.181);
  for (const v of [-156.17, -153.264, -149.683, -147.305]) {
    g.box(C.ivory, 118.993, top + 2.774, v, 4.383, 0.105, 1.954);
    g.box(0xbcbebb, 118.993, top + 2.859, v, 4.137, 0.072, 1.694);
  }
  g.frame(116.529, -151.944, Math.PI / 2, () => {
    entryGlass(g, -3.551, top, 0.061, 1.618, 2.198, { frame: steel, pane: 0x545050, transom: 0.853 });
    screen(g, -0.737, top + 0.143, 0.078, 1.613, 2.186);
    screen(g, 3.56, top + 0.521, 0.078, 1.899, 1.807);
  });
  roofDeck(g, 114.909, -149.063, 6.057, 1.789, top, Math.PI / 2, 4);
  roofDeck(g, 87.89, -192.155, 4.457, 1.867, top, 0, 3);
  g.box(chalk, 104.895, top, -156.073, 1.665, 1.118, 1.286);
  g.box(steel, 104.895, top + 1.098, -156.073, 1.722, 0.087, 1.339);
  for (const x of [107.11, 107.573, 108.036]) g.post(0xc4bbb1, x, top, -156.153, 0.094, 0.871, 7);
}

export function zhentaoRoof(g) {
  // Fourth-floor perimeter walk, between the brick wall and the white colonnade.
  boards(g, 78.222, -198.031, 80.631, -150.918, 13.124);
  boards(g, 77.187, -207.026, 80.558, -198.031, 13.119);
  boards(g, 76.598, -150.913, 80.083, -141.141, 13.107);
  g.line(rim, upper, y - 0.013, 0.173, 0.251, true, 0.161);
  const boundary = [
    [80.75, -151.21],
    [80.75, -206.606],
    [112.508, -206.606],
    [112.508, -194.204],
    [115.007, -194.204],
    [115.007, -183.612],
    [94.601, -183.612],
    [94.601, -158.447],
    [121.616, -158.447],
    [121.616, -143.669],
    [84.013, -143.669],
    [84.013, -151.21],
    [80.75, -151.21],
  ];
  guardLine(g, boundary, y + 0.209, { span: 2.207, height: 0.991 });
  boards(g, 85.317, -205.963, 94.469, -151.243, y);
  boards(g, 94.468, -194.08, 114.942, -183.621, y, true);
  boards(g, 94.47, -158.461, 121.641, -153.27, y, true);
  boards(g, 113.657, -153.267, 121.552, -143.629, y, true);

  bed(g, 81.019, -205.971, 85.183, -162.617, 3, true);
  bed(g, 81.019, -157.744, 85.177, -151.484, 11, true);
  bed(g, 85.515, -206.133, 93.184, -197.119, 2);
  bed(g, 93.388, -206.133, 102.86, -197.119, 4, true);
  bed(g, 103.066, -206.133, 112.221, -197.119, 7);
  boards(g, 94.54, -196.86, 112.119, -194.142, y, true);
  bed(g, 85.615, -152.838, 94.528, -143.988, 8, true);
  bed(g, 94.718, -152.838, 103.777, -143.988, 6);
  bed(g, 103.969, -152.838, 113.367, -143.988, 4, true);
  bed(g, 84.301, -150.566, 85.483, -144.104, 9);
  rooflight(g, 92.026, -172.363, 4.702, 28.478, 19, 0.189);
  rooflight(g, 92.038, -188.663, 4.157, 3.579, 3, 0.143);
  rooflight(g, 83.234, -160.201, 3.821, 3.908, 3, 0.157);
  plantRoom(g);
}
