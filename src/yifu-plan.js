// The survey omits the low semicircle shown on both campus plans.
// Keep the source polygon unchanged for the inventory and its measurements.
export const entranceZ = 32.97,
  jamb = 5.13,
  west = 93.85;
export const radius = 10.5,
  cx = west + radius,
  cz = entranceZ - jamb;
export const apron = [
  [84.25, 24.61],
  [88.63, 24.76],
  [91.67, 26.87],
  [93.83, 26.87],
  [93.83, 39.31],
  [90.14, 39.31],
  [87.36, 41.87],
  [84.25, 41.87],
];
export const bend = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 25) * Math.PI;
  return [cx - radius * Math.cos(a), cz - radius * Math.sin(a)];
});

export function yifuOutline({ p }) {
  return [
    ...p.slice(0, 19),
    [west, 43.71],
    [west, entranceZ + jamb],
    [97.44, entranceZ + jamb],
    [97.44, cz],
    ...bend,
    [cx + radius, 28.62],
    ...p.slice(21),
  ];
}

export const mappedBuilding = (b) => (b.id === -16439316 ? { ...b, p: yifuOutline(b) } : b);
