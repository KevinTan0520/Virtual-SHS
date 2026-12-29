// South elevation facing the basketball courts. Dimensions are local to
// the shallow arch in west-sports.js. The roof lip passes in front of the
// lattice and divides it into separate lower and upper frames.
import { C, stone, metal, glass, tint } from './materials.js';
import { barrier, lights, downlight } from './exterior.js';
import { inscription } from './architecture.js';

const silver = metal(0xc8c9c6),
  wall = metal(0xafb4b2),
  joint = 0x848b8a;
const white = metal(0xf3f2e9),
  blue = metal(0x6488a1),
  type = metal(0x293747);
const pitch = 2.336,
  half = 1.5 * pitch;
const edge = 21.112,
  face = 22.112,
  soffit = 5.831,
  upper = 6.408,
  crown = 10.47;

function lattice(g, model) {
  const cap = (x, y, w, h, d) => g.box(white, x, y, face, w, h, d);
  const horizontal = (y, h) => cap(0, y, 2 * half + 0.182, h, 0.323);
  for (const j of [-1.5, -0.5, 0.5, 1.5]) {
    const x = j * pitch;
    cap(x, 0.109, 0.153, soffit - 0.109, 0.236);
    cap(x, upper, 0.165, crown - upper, 0.286);
    g.box(white, x, 0.119, face - 0.81, 0.143, soffit - 0.12, 0.148);
    g.box(white, x, upper, face - 0.81, 0.136, crown - upper, 0.152);
    g.box(silver, x, 0.09, face, 0.216, 0.153, 0.302);
    barrier(g, model, x, face - 0.393, 0.182, 1.03, soffit);
    for (const y of [2.445, 5.68, 7.55, 9.209, 10.332]) g.box(white, x, y, face - 0.397, 0.135, 0.124, 0.872);
  }
  for (const [low, high, count] of [
    [2.594, soffit, 17],
    [upper, crown, 20],
  ]) {
    horizontal(low, 0.14);
    horizontal(high - 0.143, 0.143);
    for (const bay of [-1, 0, 1]) {
      const x = bay * pitch;
      for (let i = -2; i <= 2; i++) {
        const u = x + (i * pitch) / 6;
        g.box(white, u, low + 0.112, face - 0.045, 0.043, high - low - 0.227, 0.158);
      }
      for (let i = 1; i < count; i++) {
        const y = low + 0.089 + ((high - low - 0.178) * i) / count;
        g.box(white, x, y, face + 0.042, pitch - 0.154, i % 5 ? 0.041 : 0.082, 0.139);
      }
    }
    // Close the returns with short blades so the sign has depth when seen from the side.
    for (const s of [-1, 1])
      for (let i = 1; i < count; i++)
        g.box(silver, s * half, low + ((high - low) * i) / count, face - 0.409, 0.131, 0.044, 0.744);
  }
  for (const y of [7.456, 9.123]) horizontal(y, 0.109);
  for (const i of [-1, 1]) {
    const x = half * i;
    g.box(white, x, crown - 0.103, face - 0.391, 0.162, 0.115, 1.11);
    g.frame(x + 0.094 * i, face - 0.407, (-i * Math.PI) / 2, () => {
      inscription(g, '网球中心', 0, 8.436, 0.021, 0.523, true, type, 1.46, 0.04);
    });
  }
  g.box(white, 0, crown - 0.134, face - 0.846, 2 * half + 0.141, 0.14, 0.161);
  inscription(g, '网球中心', 0, 8.937, face + 0.196, 0.954, false, type, 1.681, 0.102);
}

export function tennisFront(g, model) {
  g.box(wall, 0, 0.06, 20.914, 71.37, 5.911, 0.277);
  g.box(0x787c77, 0, 0.103, 21.057, 71.37, 0.213, 0.157);
  g.box(0x8e9394, 0, soffit + 0.048, 21.65, 72.7, 0.39, 2.695);
  g.box(0xa4aaab, 0, soffit, 21.768, 72.63, 0.054, 2.433);
  g.box(silver, 0, soffit, 22.992, 72.75, upper - soffit, 0.166);
  g.box(0x899294, 0, upper - 0.046, 22.967, 72.77, 0.056, 0.254);
  for (let i = -18; i <= 18; i++) {
    const x = 1.938 * i;
    g.box(0x808587, x, soffit, 23.083, 0.024, 0.537, 0.023);
    g.box(0x7c8182, x, soffit - 0.021, 21.981, 0.026, 0.033, 1.91);
    if (i % 3 === 0) downlight(g, x + 0.494, soffit, 22.49, 0.094);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = s * (6.198 + i * 5.316);
      const door = i === 2;
      const w = 4.257;
      for (let j = -3; j <= 3; j++) g.panel(joint, x + j * 0.745, 0.37, 21.055, 0.023, 5.379);
      lights(g, x, 3.849, edge, w, 1.362, {
        cols: 4,
        rows: [1],
        pane: glass(0x334349),
        frame: white,
        bar: 0.107,
        solid: true,
        seed: i + 1,
      });
      g.box(silver, x, 3.693, edge + 0.06, w + 0.14, 0.171, 0.21);
      if (door) {
        g.box(blue, x, 0.161, edge, 3.339, 3.307, 0.201);
        for (const u of [-1, 1]) {
          const a = x + u * 0.808;
          g.box(tint(blue, 1.153), a, 0.213, edge + 0.116, 1.547, 3.161, 0.063);
          g.box(0x8cb5c2, a, 0.626, edge + 0.151, 1.382, 2.012, 0.026);
          g.box(C.trim, x + u * 0.149, 1.205, edge + 0.22, 0.071, 0.377, 0.132);
        }
        g.box(0x55797f, x, 3.389, edge + 0.39, 4.194, 0.179, 1.132);
        g.box(silver, x, 3.518, edge + 0.39, 4.197, 0.094, 1.172);
        barrier(g, model, x, 21.054, 3.4, 0.49);
      } else {
        lights(g, x, 2.207, edge, w, 1.259, {
          cols: 4,
          rows: [0.443, 1],
          frame: white,
          pane: glass(0x465356),
          solid: true,
          bar: 0.087,
          seed: i + 2,
        });
        g.box(silver, x, 2.084, edge + 0.071, w + 0.171, 0.125, 0.243);
        g.box(stone(0x797f7d), x, 0.092, 21.508, 5.217, 0.281, 0.726);
        g.box(0x56694b, x, 0.372, 21.503, 5.039, 0.42, 0.603);
        g.box(0x617e4f, x, 0.792, 21.503, 5.003, 0.054, 0.578);
        barrier(g, model, x, 21.505, 5.208, 0.74);
      }
      g.box(silver, x + s * 2.652, 0.093, edge, 0.16, 5.749, 0.257);
    }
  }
  // Low, pale metal gate behind the open base of the screen.
  g.box(wall, 0, 0.05, edge, 7.078, 5.697, 0.153);
  barrier(g, model, 0, edge + 0.055, 7.078, 0.28);
  for (const u of [-1, 0, 1]) {
    g.box(0x888f90, u * pitch, 0.136, edge + 0.09, pitch - 0.123, 2.592, 0.075);
    for (const s of [-1, 1]) g.box(0xbec3c2, u * pitch + s * 0.529, 0.18, edge + 0.149, 1.018, 2.433, 0.042);
  }
  lattice(g, model);
}
