// Plan coordinates [x,z] in metres, +z toward the South Gate, +y up.
import source from '../data/campus.json' with { type: 'json' };

export const campus = source;
export const byID = new Map(
  Object.values(source).flatMap((items) =>
    Array.isArray(items) ? items.filter((d) => d.id).map((d) => [d.id, d]) : [],
  ),
);
export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
export const mix = (x, y, f) => x + (y - x) * f;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const direction = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
export const lerp = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
export const rect = (x1, z1, x2, z2) => [
  [x1, z1],
  [x2, z1],
  [x2, z2],
  [x1, z2],
];
export const circle = (x, z, r, n = 40, rz = r) =>
  Array.from({ length: n }, (_, i) => [x + r * Math.cos((TAU * i) / n), z + rz * Math.sin((TAU * i) / n)]);
export const area = (p) =>
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + (a[0] * b[1] - a[1] * b[0]) / 2;
  }, 0);
export const oriented = (p, hole = false) => (area(p) > 0 === !hole ? p : p.slice().reverse());
export function bounds(p) {
  let l = Infinity,
    t = Infinity,
    r = -Infinity,
    b = -Infinity;
  for (const [x, z] of p) {
    l = Math.min(x, l);
    t = Math.min(z, t);
    r = Math.max(x, r);
    b = Math.max(z, b);
  }
  return { l, t, r, b, w: r - l, d: b - t, x: (l + r) / 2, z: (b + t) / 2 };
}
export function inside(x, z, p) {
  let inn = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i],
      b = p[j];
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inn = !inn;
  }
  return inn;
}
export function d2segment(x, z, a, b) {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    dx = x - a[0],
    dz = z - a[1];
  const f = clamp((u * dx + v * dz) / (u * u + v * v || 1), 0, 1);
  return (dx - u * f) ** 2 + (dz - v * f) ** 2;
}
export function near(x, z, p, r, close = true) {
  let j = close ? p.length - 1 : 0;
  for (let i = close ? 0 : 1; i < p.length; j = i++) if (d2segment(x, z, p[i], p[j]) < r * r) return true;
  return false;
}
export function within(x, z, { p, holes }, r = 0) {
  return (
    (inside(x, z, p) || (r > 0 && near(x, z, p, r))) &&
    !holes?.some((h) => inside(x, z, h) && !(r > 0 && near(x, z, h, r)))
  );
}
export function random(seed = 1865) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function eachEdge(p, cb, close = true) {
  for (let i = 0; i < (close ? p.length : p.length - 1); i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    if (dist(a, b) > 0.001) cb(a, b, dist(a, b), direction(a, b), i);
  }
}
export function side(a, b, r) {
  const f = r / dist(a, b);
  return [(b[1] - a[1]) * f, (a[0] - b[0]) * f];
}
export function along(p, step, cb, offset = 0) {
  let s = offset,
    n = 0;
  eachEdge(
    p,
    (a, b, w, ang) => {
      for (; s < w; s += step) cb(lerp(a, b, s / w), ang, n++);
      s -= w;
    },
    false,
  );
}
// Remove nearly collinear survey vertices before calculating facade bay counts.
export function simplify(p, tolerance = 0.22) {
  const q = p.slice();
  for (let i = q.length - 1; i >= 0 && q.length > 3; i--) {
    if (d2segment(...q[i], q[(i + q.length - 1) % q.length], q[(i + 1) % q.length]) < tolerance * tolerance)
      q.splice(i, 1);
  }
  return q;
}
export function transform(x, z, angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (u, v) => [x + u * c - v * s, z + u * s + v * c];
}
