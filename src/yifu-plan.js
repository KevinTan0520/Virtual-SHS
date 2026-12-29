// The survey omits the low semicircle shown on both campus plans.
// Keep the source polygon unchanged for the inventory and its measurements.
export const entranceZ = 32.97,
  jamb = 5.13,
  west = 93.85;
export const radius = 10.5,
  cx = west + radius,
  cz = entranceZ - jamb;
export const entryLevel = 0.56;
export const piers = [-4.722, -1.914, 1.914, 4.722];
export const ramp = { landing: 5.68, end: 12.87, back: 0.524, front: 2.142 };
export const apron = [
  [84.25, 24.61],
  [88.63, 24.76],
  [91.67, 26.87],
  [93.83, 26.87],
  [93.83, 47.6],
  [90.96, 47.6],
  [90.96, 41.87],
  [87.36, 41.87],
  [84.25, 41.87],
];
export const bend = Array.from({ length: 26 }, (_, i) => {
  const a = (i / 25) * Math.PI;
  return [cx - radius * Math.cos(a), cz - radius * Math.sin(a)];
});

// Direction 3. A varying-radius bend fitted to the existing southeast
// outline, sampled at equal lengths. Six mullion intervals per bay.
const curve = (t) => {
  const u = 1 - t;
  return [
    140.44 * u ** 3 + 3 * 150.8 * u * u * t + 3 * 154.73 * u * t * t + 154.73 * t ** 3,
    60.77 * u ** 3 + 3 * 59.19 * u * u * t + 3 * 53.06 * u * t * t + 39.61 * t ** 3,
  ];
};
const guide = Array.from({ length: 201 }, (_, i) => curve(i / 200));
const lengths = [0];
for (let i = 1; i < guide.length; i++)
  lengths.push(lengths[i - 1] + Math.hypot(guide[i][0] - guide[i - 1][0], guide[i][1] - guide[i - 1][1]));
export const eastBays = 5;
export const eastSpan = lengths.at(-1) / eastBays;
export function arcAt(t, offset = 0) {
  const s = Math.min(lengths.at(-1), eastSpan * Math.max(0, t));
  const i = Math.max(
    1,
    lengths.findIndex((x) => x >= s),
  );
  const u = (i - 1 + (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1])) / 200;
  const [x, z] = curve(u),
    a = curve(u - 0.0001),
    b = curve(u + 0.0001);
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return [x - Math.sin(angle) * offset, z + Math.cos(angle) * offset, angle];
}
export function eastLine(offset, from = 0, to = eastBays) {
  const n = Math.ceil((to - from) * 8);
  return Array.from({ length: n + 1 }, (_, i) => arcAt(from + ((to - from) * i) / n, offset).slice(0, 2));
}

export function yifuOutline({ p }, offset = 0) {
  return [
    ...p.slice(0, 2),
    ...eastLine(offset).reverse(),
    ...p.slice(10, 19),
    [west, 43.71],
    [west, entranceZ + jamb],
    [97.44, entranceZ + jamb],
    [97.44, cz],
    ...bend,
    [cx + radius, 28.62],
    ...p.slice(21),
  ];
}
