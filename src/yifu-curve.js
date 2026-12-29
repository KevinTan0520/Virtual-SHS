// Five nearly continuous, six-light bays stand over a recessed service
// arcade. The arc changes curvature at the east end (site view 3).
import { C, metal, tint } from './materials.js';
import { dist, direction, lerp } from './geo.js';
import { barrier, downlight, lights, stoop } from './exterior.js';
import { eastBays, eastLine, arcAt } from './yifu-plan.js';
import { cap, frame, glassBlue, dark, wall, shade, trim, spandrel, high, rise } from './yifu-skin.js';

const setback = 1.649;
export const groundArc = -setback;
function ribbon(g, mat, y, h, front, back = -0.046) {
  g.prism(mat, [...eastLine(front), ...eastLine(back).reverse()], y, h);
}

function curvedWindow(g, i, j) {
  const y = rise * j + 0.911,
    h = 2.185;
  for (let k = 0; k < 6; k++) {
    const a = arcAt(i + 0.032 + k * 0.156, 0.033),
      b = arcAt(i + 0.032 + (k + 1) * 0.156, 0.033);
    const w = dist(a, b);
    g.frame(...lerp(a, b, 0.5), direction(a, b), () => {
      // One transom per light. Adjacent lights share the vertical bar.
      const v = 0.81 + 0.04 * ((k + 3 * i + 2 * j) % 7);
      g.panel(tint(glassBlue, v), 0, y, 0, w + 0.008, h * 0.721, 0.748);
      g.panel(tint(glassBlue, v + 0.107), 0, y + h * 0.721, 0, w + 0.008, h * 0.279);
      for (const u of [0, 0.721, 1]) g.box(frame, 0, y + h * u - 0.028, 0.034, w + 0.019, 0.06, 0.078);
      g.box(frame, -w / 2, y - 0.028, 0.039, 0.057, h + 0.056, 0.086);
      if (k === 5) g.box(frame, w / 2, y - 0.028, 0.039, 0.057, h + 0.056, 0.086);
    });
  }
}

function utilityDoor(g, x, z, w = 1.054, glazed = true) {
  g.box(frame, x, 0.12, z, w + 0.13, 2.324, 0.109);
  g.box(metal(0xb6b9b7), x, 0.134, z + 0.066, w, 2.248, 0.06);
  if (glazed)
    lights(g, x + 0.094, 1.315, z + 0.098, 0.251, 0.686, {
      cols: 1,
      rows: [1],
      frame: C.trim,
      pane: dark,
      bar: 0.023,
    });
  g.box(frame, x + w * 0.381, 1.068, z + 0.112, 0.141, 0.044, 0.079);
}

export function southeast(g, model) {
  const planter = [...eastLine(1.591, 0.136, 4.053), ...eastLine(0.515, 0.136, 4.053).reverse()];
  g.prism(trim, planter, 0.041, 0.219, [], 0x6a553c);
  model.solid(planter, [], 0.431);
  ribbon(g, shade, 3.183, 0.158, 0.148, -setback - 0.052);
  ribbon(g, spandrel, 3.331, 1.579, 0.135);
  ribbon(g, spandrel, 7.085, 1.837, 0.135);
  ribbon(g, wall, 11.083, high - 11.083, 0.189);
  for (const y of [4.934, 8.954]) {
    ribbon(g, trim, y - 0.103, 0.113, 0.197);
    ribbon(g, frame, y + 2.154, 0.064, 0.116);
  }
  ribbon(g, trim, high - 0.073, 0.142, 0.262);
  ribbon(g, cap, high + 0.066, 0.052, 0.291);
  ribbon(g, C.greyBlue, 0.089, 1.128, -setback + 0.022, -setback - 0.091);
  for (let i = 0; i <= eastBays; i++) {
    const [x, z, angle] = arcAt(i);
    g.frame(x, z, angle, () => {
      const width = i === 0 || i === eastBays ? 0.658 : 0.543;
      g.box(wall, 0, 0.065, 0.067, width, high + 0.152, 0.641);
      g.box(trim, 0, 0.089, 0.367, width * 0.59, high + 0.168, 0.143);
      g.box(trim, 0, high + 0.206, 0.091, width + 0.062, 0.075, 0.681);
      barrier(g, model, 0, 0.093, width, 0.685);
      if (i > 0 && i < eastBays) g.box(shade, 0, 2.953, -0.938, 0.317, 0.273, 1.689);
    });
    if (i === eastBays) break;
    for (const j of [1, 2]) curvedWindow(g, i, j);
    const [mx, mz, theta] = arcAt(i + 0.5);
    g.frame(mx, mz, theta, () => {
      downlight(g, 0, 3.184, -0.732, 0.132);
      if (i === 2 || i === 3) utilityDoor(g, -0.392, groundArc + 0.097, 0.926, i === 2);
      if (i === 3) {
        g.box(frame, 1.33, 0.125, -1.381, 0.925, 2.877, 0.272);
        for (let k = 0; k < 21; k++)
          g.box(metal(0x737c7f), 1.33, 0.23 + 0.131 * k, -1.214, 0.853, 0.049, 0.087);
      }
      if (i === 4) {
        utilityDoor(g, 0, groundArc + 0.119, 1.18, true);
        stoop(g, model, 1.911, groundArc, 0.373, 0.249, 1);
      }
    });
  }
}
