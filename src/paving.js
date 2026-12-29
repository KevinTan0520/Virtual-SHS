// Heights and layout shared by the offline surface partition and the scene.
export const pavingLevel = 0.08;
export const brickTone = 0xc59f8c;
// Gate apron coordinates are local to the columns. End the campus lanes
// at the same cross-section as the raised forecourt between the booths.
export const gateRear = -4.61;
export const southGate = { frame: [-1.6, 123.21, 0], size: 15.2, lane: [-4.19, 4.19, 2.15] };
export const northGate = { frame: [80, -312.72, Math.PI + 0.163], size: 18, lane: [-5.356, 5.32, 1.747] };
export const hallFrame = [-3.05, -85.48, -0.007];
export const flowerCentre = [-0.19, 56.7];
export const artEntrance = [37.15, -225.837, 0.0196];
export const musicEntrance = [-3.765, -136.285, Math.PI + 0.0056];

// Ordered points along the road define the axis of each crossing. Paint is
// inset from the two road edges, even where the survey is slightly skewed.
export const crossings = [
  [[-0.7, 68.07], [-1.46, 114.03], 0.15, 10],
  [[0.21, 14.33], [0.14, 45.34], 0.73, 9],
  [[49.94, 55.7], [11.39, 56.22], 0.8, 7.2],
  [[73.58, -114.14], [73.26, -92.47], 0.24, 7.2],
  [[72.14, -47.56], [71.84, -36.33], 0.46, 7.2],
  [[-130.59, -27.71], [-129.39, -81.71], 0.18, 6.2],
  [[-139.18, -24.5], [-185.8, -23.31], 0.128, 5.2],
];
