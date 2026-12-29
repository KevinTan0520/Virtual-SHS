// Plan geometry, in metres. Construct each side of a bend once, so the two
// neighbouring segments use the same cross-section and have no overlapping caps.
import clip from 'polygon-clipping';
import { area, d2segment, dist, lerp, near, side } from '../src/geo.js';

const keyPoint = ([x, z]) => [Math.round(x * 1e5) / 1e5, Math.round(z * 1e5) / 1e5];

function clean(ring) {
  const result = [];
  for (const v of ring) {
    const p = keyPoint(v);
    if (!result.length || dist(result.at(-1), p) > 0.00001) result.push(p);
  }
  if (result.length > 1 && dist(result[0], result.at(-1)) < 0.000011) result.pop();
  return result;
}

// Keep shared coordinates to the same precision through each boolean operation.
// Omit the repeated closing vertex in the runtime data (earcut closes the ring).
export function normalize(mp) {
  return mp
    .map((poly) => poly.map(clean).filter((p) => p.length > 2 && Math.abs(area(p)) > 0.00001))
    .filter((poly) => poly.length);
}

export function unite(rings) {
  return normalize(clip.union(...rings.map((p) => [clean(p)])));
}

// Ease the surveyed, often angular bends without moving a path's endpoints.
// A corner shorter than its half-width uses a straight mitre instead.
function ease(points, radius, half, loop) {
  if (!radius) return points;
  const result = [],
    n = points.length;
  for (let i = 0; i < n; i++) {
    const a = points[(i + n - 1) % n],
      b = points[i],
      c = points[(i + 1) % n];
    if (!loop && (i === 0 || i === n - 1)) {
      result.push(b);
      continue;
    }
    const u = side(a, b, 1),
      v = side(b, c, 1),
      dot = u[0] * v[0] + u[1] * v[1];
    const turn = Math.sqrt(Math.max(0, 1 - dot) / Math.max(1e-6, 1 + dot));
    const left = dist(a, b),
      right = dist(b, c);
    const trim = Math.min(left * 0.46, right * 0.46, radius * turn);
    if (trim < 0.1 || trim < half * turn * 1.12) {
      result.push(b);
      continue;
    }
    const l = lerp(b, a, trim / left),
      r = lerp(b, c, trim / right);
    const count = Math.max(3, Math.ceil(Math.atan(turn) * 12));
    for (let j = 0; j <= count; j++) {
      const t = j / count;
      result.push(lerp(lerp(l, b, t), lerp(b, r, t), t));
    }
  }
  return result;
}

function sections(p, width, loop) {
  const n = p.length;
  return p.map(([x, z], i) => {
    const prev = i || loop ? side(p[(i + n - 1) % n], p[i], 1) : null;
    const next = i + 1 < n || loop ? side(p[i], p[(i + 1) % n], 1) : null;
    const [a, b] = prev ?? next,
      [c, d] = next ?? prev;
    const den = 1 + a * c + b * d;
    // Limit mitres at the pointed ends of planting beds.
    const k = width / (2 * Math.max(den, 0.17)),
      u = (a + c) * k,
      v = (b + d) * k;
    return [
      [x - u, z - v],
      [x + u, z + v],
    ];
  });
}

export function ribbon(points, width, radius = 0) {
  const loop = dist(points[0], points.at(-1)) < 0.001;
  const p = ease(clean(points), radius, width / 2, loop);
  const ends = sections(p, width, loop),
    n = p.length;
  const rings = [];
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const [a, b] = ends[i],
      [c, d] = ends[(i + 1) % n];
    rings.push([a, b, d, c]);
  }
  return rings;
}

// Only the lawn/paving boundary gets a kerb. The site limit and the water
// have their own retaining walls. Clip the band to the remaining grass so
// it never crosses a junction or doubles up between two paving materials.
export function border(lawn, campus, width) {
  const edges = [],
    limits = [campus.boundary, ...campus.lakes.map((l) => l.p)];
  for (const poly of lawn)
    for (const p of poly) {
      const ends = sections(p, width * 2, true);
      for (let i = 0; i < p.length; i++) {
        const j = (i + 1) % p.length;
        if (limits.some((r) => near(...lerp(p[i], p[j], 0.5), r, 0.0001))) continue;
        const [a, b] = ends[i],
          [c, d] = ends[j];
        edges.push([a, b, d, c]);
      }
    }
  return unite(edges);
}

// Polygon clipping drops collinear points. At a T junction this would
// give the long edge different vertices from the two abutting surfaces.
// Reinsert the shared split points before triangulation and Float32 export.
export function alignEdges(layers) {
  const rings = Object.values(layers).flat(2);
  const points = [...new Map(rings.flat().map((p) => [p.join(), p])).values()].sort((a, b) => a[0] - b[0]);
  const tolerance = 0.00004;
  function lower(x) {
    let l = 0,
      r = points.length;
    while (l < r) {
      const m = (l + r) >> 1;
      if (points[m][0] < x) l = m + 1;
      else r = m;
    }
    return l;
  }
  for (const ring of rings) {
    const chain = [];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const cuts = [];
      const right = Math.max(a[0], b[0]) + tolerance;
      const top = Math.min(a[1], b[1]) - tolerance,
        bottom = Math.max(a[1], b[1]) + tolerance;
      for (let j = lower(Math.min(a[0], b[0]) - tolerance); j < points.length && points[j][0] <= right; j++) {
        const q = points[j];
        if (q[1] < top || q[1] > bottom || d2segment(...q, a, b) > tolerance ** 2) continue;
        if (dist(a, q) > tolerance && dist(b, q) > tolerance) cuts.push(q);
      }
      chain.push(a, ...cuts.sort((u, v) => dist(a, u) - dist(a, v)));
    }
    ring.splice(0, ring.length, ...chain);
  }
}
