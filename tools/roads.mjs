// The source survey stays intact. Resolve intersections, paths that have
// become forecourts and measured doorstep offsets here, in campus metres.
import { byID, campus, circle, rect, transform } from '../src/geo.js';
import { westPath } from '../src/lake-bridge.js';
import { apron, eastLine } from '../src/yifu-plan.js';
import {
  artEntrance,
  flowerCentre,
  musicEntrance,
  northGate,
  southGate,
  gateRear,
  hallFrame,
} from '../src/paving.js';
import { gymApproach } from '../src/gym-court.js';
import { gymCourt } from '../src/gym-front.js';
import { ribbon } from './paving-geometry.mjs';

const widths = new Map([
  [368377932, 9],
  [368377936, 5.4],
  [1197653069, 4.2],
  [1202562460, 4.2],
  [1202284688, 3.5],
]);

export function paving() {
  const roads = [],
    foot = [],
    squares = [],
    parking = [],
    court = [gymCourt];
  const road = (w, p, bend = 0) => roads.push(...ribbon(p, w, bend));
  const walk = (w, p, bend = 0) => foot.push(...ribbon(p, w, bend));
  const drive = (w, p, bend = 0) => parking.push(...ribbon(p, w, bend));
  const on = (frame, p) => {
    const project = transform(...frame);
    return p.map((v) => project(...v));
  };
  const source = new Map(campus.paths.map(({ id, p }) => [id, p]));
  // Each survey id is consumed just once. Group adjacent segments on a
  // single axis, including those wholly absorbed by a paved square.
  function take(...ids) {
    const [p] = ids.map((id) => {
      if (!source.has(id)) throw new Error('Unknown or reused path ' + id);
      const line = source.get(id);
      source.delete(id);
      return line;
    });
    return p;
  }

  // South axis. Use the same centre as the stone flower bed. The four
  // entries terminate inside the ring and share its continuous surface.
  take(368377930);
  roads.push(circle(...flowerCentre, 15.58, 96));
  // Join the actual lane cross-sections to the splayed gate openings.
  const east = take(368377927);
  const southLane = ribbon(take(368377929).slice(0, 2), 10);
  // Shift west of the Zhentao steps, then ease back at the East Gate.
  const eastLane = ribbon(
    [[79.09, -299.81], [77.57, -249.69], [74.42, -224], [74.41, -133.49], ...east.slice(6, 17)],
    7.2,
    5.9,
  );
  roads.push(...southLane, ...eastLane);
  function gate({ frame, lane: [l, r], size }, section) {
    const project = transform(...frame);
    roads.push([...section, project(l, gateRear), project(r, gateRear)], on(frame, rect(l, gateRear, r, 5)));
    squares.push(on(frame, rect(-size, gateRear, size, 5)));
  }
  gate(southGate, southLane.at(-1).slice(2));
  gate(northGate, eastLane[0].slice(0, 2));
  road(7.2, [[75.77, 20.47], ...east.slice(16)]);
  roads.push([
    [75.61, 16.87],
    [81.69, 18.22],
    [81.69, 22.72],
    [75.61, 24.07],
  ]);
  const loop = take(368377928);
  road(6.2, loop.slice(0, 6));
  road(6.2, [loop[5], [-129.06, -55.93], [-128.93, -66.19], ...loop.slice(6)]);
  const north = take(368377935);
  road(
    6.6,
    [[74.41, -213.84], ...north.slice(1, 9), [-127.3, -174.88], [-127.31, -151.31], [-128.28, -131.53]],
    6,
  );
  take(368377931, 368377933);
  road(5.3, [
    [-38.97, -32.05],
    [-38.37, 14.58],
    [0.21, 14.33],
    [49.63, 14],
  ]);
  road(5.3, [
    [47.67, -35.64],
    [49.79, 20.01],
  ]);
  walk(2.24, [
    [48.99, 0.46],
    [33.19, -0.04],
  ]);
  take(1197653065, 1197653070);
  walk(4.2, [take(1197653052)[0], [-1.26, -51.77]]);
  squares.push(
    rect(-8.15, 9.6, 8.15, 14.33),
    on(hallFrame, [
      [-7.86, 29],
      [7.86, 29],
      [7.86, 33.66],
      [5.57, 35.56],
      [-5.57, 35.56],
      [-7.86, 33.66],
    ]),
    rect(-8, -17, 6, -10),
  );

  // Xianmian: west, north and east stairs. Keep a narrow return around
  // the annex, joining the south walk instead of a second apron over it.
  take(1267437049);
  walk(
    2.36,
    [
      [49.87, 122.67],
      [102.88, 122.67],
      [102.88, 73.31],
      [96.48, 73.31],
    ],
    3.1,
  );
  squares.push(
    rect(49.94, 53.69, 58.62, 60.3),
    rect(64.34, 20.27, 69.58, 31.18),
    rect(78.12, 54.68, 85.01, 59.61),
    rect(52.42, 81.45, 101.96, 120.96),
  );
  // The shopfront and the tables share a terrace. The east-west walk
  // meets it at the front of the shop, without a diagonal colour seam.
  take(1342439019);
  walk(3.05, [
    [-1.46, 114.03],
    [49.87, 114.03],
  ]);
  squares.push(rect(2.26, 114, 45.5, 122.58), rect(14.22, 105.53, 30.94, 114.3));

  // Zhongxing and the lake. The dry end of the bridge is the actual
  // cross-section used for the deck and rails, including the bank skew.
  road(
    3.6,
    take(1197653062)
      .slice(0, 2)
      .concat([[-66.66, 87.5]]),
  );
  walk(2.1, westPath);
  // Use the actual stone bank as the inner edge. A second, independently
  // traced inner edge left ribbons of grass only centimetres wide.
  take(1220514060, 1220514061, 1220514062);
  const shore = byID.get(368392993).p;
  walk(4.36, [...shore, shore[0]], 3.25);
  walk(2.05, [
    [-10.39, 51.5],
    [-33.52, 51.44],
  ]);
  walk(
    2.04,
    [
      [-33.46, 82.62],
      [-21.9, 86.4],
      [-14.8, 84.2],
      [-7, 70],
    ],
    6.4,
  );
  walk(
    2.04,
    [
      [-66.66, 87.5],
      [-59.5, 94.6],
      [-45, 102.2],
      [-25.42, 110.66],
      [-1.46, 114.03],
    ],
    7.2,
  );
  walk(
    2.44,
    [
      [-131.39, 91.62],
      [-98, 91.62],
      [-83.65, 91.62],
      [-66.66, 87.5],
    ],
    4,
  );
  squares.push(
    rect(-124, 21.25, -113, 91.62),
    rect(-79.01, 20.83, -66, 39.14),
    rect(-82.12, 80.15, -64.85, 91.62),
    rect(-69.32, 57.72, -66.11, 62.87),
  );

  // The central woodland has winding walks on both sides of the hall.
  // Keep their measured junctions, easing short angular bends in between.
  const southWest = take(1197653053);
  walk(1.95, [...southWest.slice(0, -3), [-26.6, -56.38], [-23.86, -57.31]], 5.2);
  walk(1.95, [[-25.2, -56.84], ...take(1197653054).slice(1)], 5.2);
  for (const id of [1197653055, 1197653056])
    walk(1.95, [[18.15, byID.get(id).p[0][1]], ...take(id).slice(2)], 5.2);
  walk(
    1.95,
    take(1202284689)
      .slice(0, -2)
      .concat([[-23.88, -105.99]]),
    5.2,
  );
  take(1204166162);
  road(
    3.2,
    [
      [-26.61, -141.96],
      [-26.61, -116.79],
      [-24.05, -111.9],
      [-23.63, -55.48],
      [18.2, -55.48],
      [18.08, -109.53],
      [23.6, -114.69],
    ],
    3.62,
  );
  // The route from the Art Centre turns once towards Music. The two
  // western woodland paths now meet before the diagonal starts.
  const artWalk = take(1202284691, 1202284692);
  walk(2.32, [...artWalk, [24.54, -141.96]], 5.2);
  walk(2.1, [...take(1202284693).slice(0, -1), [-31.15, -144.27], [-26.61, -141.96]], 6.3);
  walk(2.1, [...take(1207987636, 1342439021).slice(0, 3), [-48.71, -153.24]], 4);
  walk(1.95, take(1262916589));
  // The 3.4 m passage threads between the entry stairs and the plaza sign.
  const music = take(368377937, 1202284690);
  road(4.7, [music[0], music[1], [-1.34, -141.96]]);
  road(3.4, [
    [-28.21, -141.96],
    [24.54, -141.96],
  ]);
  road(4.7, [[24.54, -141.96], music.at(-1)]);
  squares.push(
    on(musicEntrance, [
      [-14.28, 0],
      [14.33, 0],
      [14.33, 5.39],
      [11.691, 9.42],
      [6.3, 11.67],
      [-7.87, 11.67],
      [-13.79, 6.16],
    ]),
    rect(-26.61, -141.96, 24.12, -114.78),
    rect(16.45, -120.55, 21.79, -112.98),
  );

  // North row: the longitudinal path and the short paths to the three
  // porches fall within one stone forecourt with a single straight edge.
  take(1197653048, 1197653049, 1197653050, 1213291816);
  squares.push(
    [
      [-64.39, -247],
      [66, -247],
      [66, -214.15],
      [-64.39, -217.38],
    ],
    on(artEntrance, rect(-3.4, 0, 3.4, 7.2)),
    rect(60, -247, 80, -215),
    rect(75, -241, 117, -212),
    rect(81, -317, 121, -266),
    rect(77, -285, 91, -238),
  );
  take(1213291813);
  road(
    4.5,
    [
      [77.57, -249.69],
      [-0.67, -251.44],
      [-0.67, -244.26],
    ],
    4.5,
  );

  // Dining hall steps and flanking paths lie in the same terrace.
  take(1202443091, 1202443092, 1202562456, 1202562457);
  squares.push(
    rect(-112, -169.56, -88, -156.37),
    rect(-128.38, -181.5, -120.12, -174.71),
    rect(-79.7, -181.5, -76.21, -174.71),
    rect(-130, -223.04, -77, -211),
  );
  take(1202562455, 1202562458);
  road(4.5, [
    [-127.33, -156.37],
    [-76.75, -156.37],
    [-76.61, -131.81],
  ]);
  take(368377943);
  // The pitches now have one west gate. Keep the centre of the
  // pedestrian approach aligned with that opening and the opposite door.
  take(1202562446, 1303938713);
  walk(2.38, [
    [-129.19, -90.59],
    [-123.64, -90.49],
  ]);
  walk(3.34, [
    [-75.42, -91.04],
    [-86.13, -91.17],
  ]);
  walk(2.86, [
    [-102.13, -228.48],
    [-102.51, -218.44],
  ]);
  squares.push(rect(-141.23, -197.58, -137.14, -194.77));

  // Engineering and office approaches. One path and one wider threshold
  // share the actual stair axis; the curved office walk joins at its bend.
  take(1213291812, 1206310586, 1206310587, 1202562461, 1207987639, 1207987640);
  walk(2.5, [
    [73.19, -87.36],
    [79.02, -87.67],
  ]);
  walk(3.8, [
    [94, -132.71],
    [94, -121.46],
  ]);
  walk(3.8, [
    [94.16, -47.27],
    [94.16, -53.99],
  ]);
  walk(
    2.16,
    [
      [72.07, -17.32],
      [82.2, -17.01],
      [89.26, -15.04],
    ],
    4.2,
  );
  walk(
    2.16,
    [
      [82.2, -17.01],
      [81.36, -22.55],
      [82.71, -26.54],
      [88.69, -30.84],
      [90.71, -36.21],
      [94.16, -47.27],
    ],
    4,
  );
  walk(3.91, [
    [109.37, 1.58],
    [109.37, -7.67],
  ]);
  squares.push(
    rect(79.02, -89.952, 85.11, -85.397),
    rect(74.52, -141.36, 124, -133.08),
    rect(74.79, -207.19, 80.04, -136),
    rect(123, -48.73, 149.6, -34.95),
    rect(89.67, -11.34, 129.13, -4.21),
  );
  // Continue around the Yifu east arc without a second road beneath
  // the curve. Front landing, ramp and side steps join the same red paving.
  take(1206310584, 368377939);
  road(
    4.5,
    [
      [72.37, 20.47],
      [85.75, 20.47],
      [85.75, 73.31],
      [96.48, 73.31],
    ],
    4.95,
  );
  roads.push(apron, rect(85.75, 54.68, 94, 58.34));
  walk(
    2.38,
    [
      [85.75, 20.47],
      [91.52, 19.95],
      [98.66, 14.08],
      [107.5, 13.32],
      [109.37, 9.95],
      [109.37, 1.58],
    ],
    4.65,
  );
  const curve = eastLine(5.64);
  const service = take(1202562462);
  drive(4.32, [...service.slice(0, 9), [curve.at(-1)[0], 35.99], curve.at(-1)], 4.6);
  take(1276448416);
  walk(2.2, [
    [154.04, 42.44],
    [160.27, 42.44],
  ]);
  walk(
    2.32,
    [
      [136.86, 21.8],
      [136.77, 25.29],
      [159.42, 25.86],
    ],
    2,
  );
  road(4.32, [[96.48, 73.31], [130.2, 73.31], [138.31, 72.21], [143.57, 66.88], ...curve.slice(6)], 5.16);
  squares.push(byID.get(-16439316).holes[0], [
    [142.16, 70.62],
    [145.7, 74.087],
    [166.98, 74.013],
    [164.863, 60.672],
    [162.33, 51.06],
    ...eastLine(5.76, 0.75, 3.46).reverse(),
  ]);
  drive(6, take(368377945), 5);

  // Dormitories. Replace the narrow centre lines AND the old overlapping
  // aprons with the walks in photographs 4–7, returning to each doorstep.
  take(1202229999, 1202230005, 1208415100, 1202258826, 1202230004);
  road(
    3.76,
    [
      [-128.28, -131.53],
      [-175.21, -128.49],
      [-204.28, -126.76],
      [-205.36, -115.72],
      [-222.07, -108.29],
      [-236.94, -105.02],
      [-252.75, -101.55],
      [-266.89, -101.84],
    ],
    4.25,
  );
  road(
    3.76,
    [
      [-240.78, -165.04],
      [-232.36, -163.64],
      [-207.8, -162.53],
      [-146.44, -166.28],
    ],
    4.25,
  );
  road(2.63, [
    [-208.64, -194.77],
    [-207.76, -179.55],
    [-207.83, -162.53],
  ]);
  take(1202284681, 1202284682, 1202284683);
  walk(2.13, [
    [-207.8, -162.53],
    [-212.15, -137.1],
  ]);
  road(3.21, [
    [-180.16, -173.49],
    [-180.16, -164.09],
  ]);
  road(2.21, [
    [-173.35, -165.14],
    [-173.35, -160.49],
  ]);
  road(4.27, [
    [-175.33, -131.72],
    [-175.33, -128.37],
  ]);
  road(4.14, [
    [-225.91, -112.08],
    [-224.71, -107.85],
  ]);
  road(3.04, [
    [-260.98, -103.6],
    [-260.98, -101.6],
  ]);
  road(3.04, [
    [-130.96, -160.63],
    [-128.62, -160.63],
  ]);
  take(1202230002, 1204161803);
  walk(2.97, [
    [-199.75, -194.34],
    [-199.75, -180.54],
  ]);
  walk(2.97, [
    [-212.24, -194.76],
    [-212.24, -179.4],
  ]);
  walk(2.2, take(1202258825), 3);
  road(3.99, take(1202230006));
  // Two lake houses with indented porches. Follow their access paths;
  // the service road and the garden loop stay outside the buildings.
  take(1202284684, 1202284685);
  walk(2.9, [
    [-253.06, -101.55],
    [-253.06, -87.45],
  ]);
  walk(2.9, [
    [-223.35, -108],
    [-223.35, -94.12],
  ]);
  const lakeside = take(1202284686);
  walk(2.48, [...lakeside.slice(0, 3), ...take(1252848945).slice(1)], 5.8);
  walk(2.48, lakeside.slice(2));
  take(1202230001, 1202284687);
  walk(
    2.09,
    [
      [-222.07, -108.29],
      [-201.53, -100.92],
      [-196.36, -80.71],
    ],
    3.1,
  );
  walk(2.09, [
    [-201.53, -100.92],
    [-205.36, -115.72],
  ]);
  walk(2.11, take(1252848944), 4.61);
  take(1202258830);
  walk(3.12, [
    [-145.1, -24.35],
    [-145.1, -38.63],
  ]);
  walk(2.76, [
    [-182.22, -81.09],
    [-182.22, -85.63],
  ]);
  // Continue to the library entrance on the same bank, clear of the pool.
  walk(
    2.1,
    [
      [-187.1, -41.63],
      [-183.5, -47.88],
      [-169.26, -48.9],
      [-162.1, -55.48],
    ],
    4.85,
  );
  squares.push(
    rect(-147.57, -41.26, -135.08, -36.62),
    rect(-157.47, -33.06, -149.28, -23.43),
    rect(-187.64, -122.26, -137.56, -84.13),
    rect(-197.56, -109, -187.63, -89.36),
  );
  take(1215348068);
  drive(4.6, [
    [-249.52, -194.81],
    [-249.52, -201],
  ]);

  // West sports district. The former line through the basketball courts
  // now uses the perimeter apron, up to the stairs on the west of the hall.
  take(1202562450, 1202562451, 1202562452, 1202562453, 1303938707, 1303938710, 1303938711, 1303938712);
  road(4.43, [
    [-266.36, -162.64],
    [-346.23, -162.98],
    [-373.68, -162.98],
  ]);
  drive(
    4.35,
    [
      [-373.68, -162.98],
      [-377.9, -162.98],
      [-385.64, -161.27],
      [-473.85, -160.63],
      [-473.65, 28.13],
      [-414.52, 28.13],
    ],
    6,
  );
  take(1303938708, 1328400965, 1328400966);
  walk(
    2.74,
    [
      [-473.85, -160.63],
      [-473.85, -215.42],
      [-331.64, -215.42],
      [-265.15, -214.36],
      [-265.15, -194.96],
    ],
    5.5,
  );
  // West gate: one route along the fence and around the bend, not
  // a fork across the track followed by two nearly parallel pavements.
  walk(
    2.63,
    [
      [-407, -115.9],
      [-407.69, -78.12],
      [-414.28, -74.65],
      [-414.25, 51.22],
      [-412.48, 91.63],
      [-405.63, 109.86],
      [-363.88, 109.27],
    ],
    6.25,
  );
  walk(3.17, [
    [-422.9, 45.85],
    [-414.18, 45.85],
  ]);
  walk(2.42, [
    [-446.87, 53.73],
    [-414.25, 53.73],
  ]);
  squares.push(
    rect(-475, -211, -344, -158.26),
    rect(-348, -211, -268, -95.42),
    rect(-472.59, -160.03, -414.24, 27.49),
    rect(-418, -158.72, -343, -75.01),
    rect(-348, -96, -307, -73.1),
    rect(-322.93, -73.2, -313.44, -69.17),
    gymApproach,
    rect(-266.83, -95, -243, -86),
    rect(-315.41, -40, -283.49, -11.39),
    rect(-315.41, -13.4, -281.29, 105.35),
  );
  // Steps on the gym outline are already part of the curved forecourt.
  // The service bay now crosses north of the volleyball fence.
  take(1202562448, 1281978164, 1378670438);
  const gym = take(368377942);
  road(5.2, [...gym.slice(0, 6), [-268.7, -21.63]]);
  walk(
    4.45,
    [
      [-289.62, -13.04],
      [-289.62, 2.74],
      [-313.33, 2.74],
    ],
    5.05,
  );
  walk(2.04, [
    [-289.43, -20.47],
    [-300.74, -20.47],
    [-300.74, 2.74],
  ]);
  walk(2.04, [
    [-313.33, 2.74],
    [-313.33, 28.55],
  ]);
  take(1378670437, 1324963596);
  walk(
    2.04,
    [
      [-282.31, -20.65],
      [-282.31, 97.16],
      [-304.17, 108.33],
      [-343.51, 109.27],
    ],
    4.98,
  );
  drive(
    4.47,
    [
      [-363.88, 109.27],
      [-343.51, 109.27],
      [-336.15, 106.12],
      [-329.56, 101.46],
      [-320.87, 97.26],
    ],
    5.4,
  );
  for (const lot of campus.grounds.filter((g) => g.kind === 'parking')) {
    // Square the ends of both parking courts against the adjoining lane.
    if (lot.id === 960668934) parking.push([lot.p[0], [71.43, -249.9], [55.81, -250.28], lot.p[3]]);
    else if (lot.id === 1202678412) parking.push(rect(-267.45, -208.32, -231.46, -194.81));
    else parking.push(lot.p);
  }
  for (const { id, kind, p } of campus.paths) {
    if (!source.has(id)) continue;
    const main = kind === 'service';
    (main ? road : walk)(widths.get(id) ?? (main ? 4.5 : 1.95), p);
  }
  return { roads, foot, squares, parking, court };
}
