// Paint values carry both surface kind and sRGB. GLB uses the same diffuse palette.
export const M = {
  SOLID: 0,
  GLASS: 1,
  LAWN: 2,
  BRICK: 3,
  TILE: 4,
  STONE: 5,
  ROAD: 6,
  WATER: 7,
  LEAF: 8,
  BARK: 9,
  REDROOF: 10,
  LAMP: 11,
  STRIPE: 12,
  PAPER: 13,
  POOL: 14,
  METAL: 15,
  GUARD: 16,
  CURTAIN: 17,
  STEEL: 18,
  DECK: 19,
  HEDGE: 20,
  MIRROR_GLASS: 21,
  TRACK: 22,
  LANE_LINE: 23,
  RUBBER: 24,
};
export const pigment = (type, color) => type * 0x1000000 + color;
export const kind = (m) => Math.floor(m / 0x1000000);

// A pane on a stair can slope more than half a metre across its width.
// Find its vertical edges, so the frosted band follows the rake on export too.
export function guardHeights({ p, m, i }) {
  if (!m.includes(M.GUARD)) return null;
  const height = new Uint8Array(m.length);
  for (let j = 0; j < i.length; j += 3) {
    if (m[i[j]] !== M.GUARD) continue;
    for (let corner = 0; corner < 3; corner++) {
      const a = i[j + corner],
        b = i[j + ((corner + 1) % 3)];
      if (Math.abs(p[3 * a] - p[3 * b]) < 0.001 && Math.abs(p[3 * a + 2] - p[3 * b + 2]) < 0.001)
        height[p[3 * a + 1] > p[3 * b + 1] ? a : b] = 1;
    }
  }
  return height;
}
export function tint(m, t) {
  const c = (v) => Math.min(255, Math.max(0, Math.round((v & 255) * t)));
  return pigment(kind(m), c(m >> 16) * 65536 + c(m >> 8) * 256 + c(m));
}
export const glass = (c) => pigment(M.GLASS, c);
export const leaf = (c) => pigment(M.LEAF, c);
export const grass = (c) => pigment(M.LAWN, c);
export const stone = (c) => pigment(M.STONE, c);
export const metal = (c) => pigment(M.METAL, c);
export const C = {
  cream: stone(0xefe3c5),
  ivory: stone(0xf5f0e2),
  white: 0xf6f4ea,
  grey: stone(0xb4b3a8),
  warm: stone(0xd9c8af),
  greyBlue: stone(0xb3c3c7),
  lime: stone(0xe2e6e0),
  concrete: stone(0xc8c9bf),
  foundation: stone(0x87857b),
  ash: 0x747b77,
  dark: 0x384543,
  charcoal: 0x354145,
  black: 0x222f31,
  trim: 0xe9e6d8,
  mullion: 0x8d9d97,
  gold: metal(0xca9341),
  bronze: metal(0x785437),
  tile: pigment(M.REDROOF, 0xb95a3e),
  ridge: 0x98442f,
  roof: stone(0x9c9f99),
  terra: pigment(M.BRICK, 0xb56446),
  red: pigment(M.BRICK, 0x9e4736),
  pane: glass(0x537684),
  teal: glass(0x3c6267),
  sky: glass(0x7899a1),
  deep: glass(0x263f49),
  grass: grass(0x91b66b),
  park: grass(0x779e5b),
  brick: pigment(M.TILE, 0xc69e86),
  path: pigment(M.TILE, 0xd8c6ac),
  asphalt: pigment(M.ROAD, 0x959791),
  shadow: 0x656d69,
  water: pigment(M.WATER, 0x438e88),
  pool: pigment(M.POOL, 0x37adbd),
  paper: pigment(M.PAPER, 0xd2d8d3),
  lamp: pigment(M.LAMP, 0xffedc6),
  guard: pigment(M.GUARD, 0xb2d8db),
  curtain: pigment(M.CURTAIN, 0x7695ad),
};
