import { rect, direction, transform, dist } from './geo.js';
export const deck = 4.16;

// X,Z coordinates shared by the deck mesh, the map and the walking surface.
// The jog in the east parapet clears the field-side entrance between C and D.
export const podium = [
  [-424.2, 16.4],
  [-411.68, 16.4],
  [-411.68, -39.3],
  [-414.8, -46.65],
  [-414.8, -56.4],
  [-411.68, -64.04],
  [-411.68, -81.88],
  [-398.68, -81.88],
  [-398.68, -77.86],
  [-393.68, -77.86],
  [-393.68, -82.92],
  [-396.04, -82.92],
  [-396.04, -113.57],
  [-347.2, -113.57],
  [-347.2, -128.9],
  [-352.1, -128.9],
  [-352.1, -149],
  [-359.32, -149],
  [-359.32, -141.18],
  [-362.98, -141.18],
  [-362.98, -132.16],
  [-410.48, -132.84],
  [-410.61, -105.63],
  [-456.6, -105.86],
  [-456.6, -81.56],
  [-424.2, -81.36],
  [-424.2, -59.6],
  [-456.64, -59.71],
  [-456.68, -35.41],
  [-424.2, -35.59],
  [-424.2, -13.7],
  [-456.8, -13.66],
  [-456.8, 3.91],
  [-424.2, 4.47],
];
export const lightwells = [
  rect(-404.68, -114, -399.32, -96.08),
  rect(-426.2, -100.28, -416.38, -88.47),
  rect(-438.1, -55.85, -424.26, -39.25),
  rect(-382.42, -126.43, -366.17, -121.26),
];
// Roof as seen in the aerial supplied for this revision. The notch wraps
// around the south-facing ribbon window and the projecting east bay.
export const roofOutline = [
  [-396.22, -113.54],
  [-347.23, -113.54],
  [-347.23, -79.55],
  [-355.87, -79.55],
  [-355.87, -81.83],
  [-396.22, -81.83],
];
export const roofLawn = rect(-395.08, -105.14, -349.08, -82.93);
export const roofCanopy = rect(-395.82, -113.29, -374.33, -109.96);
export const roofPlanting = [
  rect(-374.16, -112.86, -347.92, -111.16),
  rect(-374.16, -111.16, -370.42, -106.52),
  rect(-353.48, -111.16, -347.92, -106.52),
  rect(-348.78, -106.52, -347.92, -100.74),
  rect(-348.78, -91.76, -347.92, -82.12),
  rect(-355.42, -82.66, -348.78, -80.09),
  rect(-348.78, -82.12, -347.92, -80.09),
];

// Plain survey coordinates for the yellow platform. The end of each flight
// and the two corresponding ends of the parapet must be coincident.
export const link = { west: -347.46, east: -300.72, north: -94.35, south: -79.75, level: 4.26 };
export const linkOutline = rect(link.west, link.north, link.east, link.south);
function stair(bottom, top, width, count, { level = deck, ground = 0.093, landing = 0 } = {}) {
  const length = dist(bottom, top);
  const local = transform(...top, direction(top, bottom) - Math.PI / 2);
  const outline = rect(-width / 2, 0, width / 2, length).map((p) => local(...p));
  const flights = [];
  if (landing) {
    const middle = (ground + level) * 0.5;
    const low = local(0, (length + landing) * 0.5),
      high = local(0, (length - landing) * 0.5);
    flights.push(
      [bottom, low, ground, middle, count / 2],
      [low, high, middle, middle, 0],
      [high, top, middle, level, count / 2],
    );
  } else flights.push([bottom, top, ground, level, count]);
  return { bottom, top, width, count, level, ground, outline, flights };
}
export const terraceStairs = [
  stair([-384.56, -80.31], [-393.68, -80.31], 3.71, 26),
  stair([-343.41, -146.1], [-352.1, -146.1], 4.04, 26),
  stair([-402, -106.31], [-402, -114], 4.73, 24),
];
export const courtStair = stair([-345.26, -104.25], [-345.26, link.north], 2.94, 26, {
  level: link.level,
  ground: 0.151,
  landing: 1.58,
});
export const trackStair = stair([-320.58, -71.5], [-320.58, link.south], 4.06, 25, { level: link.level });
export const stairsPlan = [...terraceStairs, courtStair, trackStair];
export const stairFootprints = stairsPlan.map((stair) => stair.outline);
const opening = (s) => [s.top[0] - s.width / 2, s.top[0] + s.width / 2];
const [nw, ne] = opening(courtStair),
  [sw, se] = opening(trackStair);
// The end facing the gym overlooks the angled facade. Take the guard all
// the way around it. The only other break is the entrance to the hall.
export const linkRails = [
  [
    [link.west, link.north],
    [nw, link.north],
  ],
  [
    [ne, link.north],
    [link.east, link.north],
    [link.east, link.south],
    [se, link.south],
  ],
  [
    [sw, link.south],
    [link.west, link.south],
  ],
];
