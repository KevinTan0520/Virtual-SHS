import { metal } from './materials.js';

// Approximate the three individual cursive forms on the south parapet. Each knot is
// [right, down, stroke width] in a 100-unit square. Narrow ends form the brush tips.
const lettering = [
  [ // 龍
    [[37,10,3],[48,14,12],[52,20,9],[47,28,3]],
    [[22,26,3],[29,29,10],[45,23,10],[52,24,4]],
    [[29,29,8],[32,41,10],[28,48,3]],
    [[46,26,7],[39,36,10],[27,44,6],[47,37,9],[57,45,4]],
    [[2,61,3],[13,58,10],[30,49,10],[47,46,6],[55,50,3]],
    [[30,50,7],[28,63,11],[25,77,9],[30,86,3]],
    [[34,50,6],[43,54,8],[36,69,4],[52,59,3]],
    [[48,50,6],[50,64,9],[47,86,8],[38,78,2]],
    [[61,24,2],[69,19,9],[79,22,9],[90,18,6],[85,31,3]],
    [[74,17,5],[69,33,7],[60,58,9],[55,75,5]],
    [[59,48,4],[72,41,9],[85,38,3]],
    [[68,48,5],[76,48,7],[66,62,6],[80,55,6],[69,71,3]],
    [[82,51,5],[80,61,7],[64,78,6],[67,84,7],[96,83,7],[86,69,2]],
  ],
  [ // 門
    [[20,38,6],[22,48,14],[21,69,12],[24,76,3]],
    [[26,42,4],[33,27,9],[42,24,12],[39,37,10],[34,38,4],[48,20,9],[57,26,14],[63,20,4]],
    [[61,20,2],[69,11,13],[74,25,11],[75,57,10],[75,88,9],[68,84,8],[51,64,2]],
  ],
  [ // 樓
    [[4,47,3],[15,49,11],[38,38,12],[48,31,3]],
    [[38,21,3],[39,31,11],[35,57,9],[34,75,8],[38,82,3]],
    [[34,47,8],[23,63,9],[16,69,2]],
    [[38,53,4],[44,53,6],[52,49,4]],
    [[56,32,6],[65,10,5],[69,24,7],[52,47,9],[78,33,6]],
    [[49,29,3],[59,34,9],[73,24,7],[76,42,6],[43,55,6]],
    [[56,47,4],[57,66,6],[51,73,3]],
    [[70,49,2],[69,64,8],[79,76,4],[45,72,6],[58,57,6],[78,56,6],[67,70,4]],
    [[73,54,4],[89,60,8],[93,70,8],[83,80,8],[57,89,6],[28,95,1]],
  ],
];

// Sweep a shallow rounded metal face along a stroke. The darker sides meet the wall.
const section = [[1, 0], [1, 0.76], [0.73, 0.96], [0, 1], [-0.73, 0.96], [-1, 0.76], [-1, 0]];
const metals = [0, 0x885326, 0xe5aa4f, 0xffdc80, 0xf5c35d, 0xb98134, 0x75401e].map(metal);
function stroke(g, path, y, z, scale, thickness) {
  const points = [path[0]];
  for (let i = 1; i < path.length - 1; i++) {
    for (const j of [i - 1, i + 1])
      points.push(path[i].map((v, k) => 0.78 * v + 0.22 * path[j][k]));
  }
  points.push(path.at(-1));
  let prev;
  for (const [i, [x, v, width]] of points.entries()) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(i + 1, points.length - 1)];
    const lenA = Math.hypot(x - a[0], v - a[1]), lenB = Math.hypot(x - b[0], v - b[1]);
    const dx = (x - a[0]) / (lenA || 1) + (b[0] - x) / (lenB || 1);
    const dy = (a[1] - v) / (lenA || 1) + (v - b[1]) / (lenB || 1);
    const norm = Math.hypot(dx, dy);
    const nx = -dy / norm, ny = dx / norm;
    // Shorten the inside bevel at tight turns to avoid folding the surface back on itself.
    const bend = lenB && lenA ? ((b[0] - x) * nx + (v - b[1]) * ny) / lenB : 0;
    const edge = section.map(([u, depth]) => {
      const r = u * bend > 0 ? Math.min(width / 2, 0.25 * Math.min(lenA, lenB) / Math.abs(bend)) : width / 2;
      return [(x - 50 + nx * r * u) * scale, y + (50 - v + ny * r * u) * scale, z + thickness * depth];
    });
    for (let k = 1; k < edge.length; k++) {
      const color = metals[k];
      if (prev) g.face(color, prev[k - 1], prev[k], edge[k], edge[k - 1]);
      if (i === 0) g.face(color, edge[k], edge[k - 1], edge[0]);
      if (i === points.length - 1) g.face(color, edge[0], edge[k - 1], edge[k]);
    }
    prev = edge;
  }
}

export function longmenSign(g, z) {
  lettering.forEach((character, i) => {
    character.forEach((path, j) => stroke(g, path, 14.77 - 1.12 * i, z, 0.0088, 0.069 + j * 0.0018));
  });
}
