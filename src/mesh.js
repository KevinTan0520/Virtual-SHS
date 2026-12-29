import earcut from 'earcut';
import { TAU, dist, eachEdge, oriented, circle } from './geo.js';
import { kind } from './materials.js';

const linear = Float32Array.from({ length: 256 }, (_, i) =>
  i < 11 ? i / 3294.6 : ((i / 255 + 0.055) / 1.055) ** 2.4,
);
export function triangulate(ring, holes = []) {
  const points = ring.slice(),
    starts = [];
  for (const h of holes) {
    if (h.length < 3) continue;
    starts.push(points.length);
    points.push(...h);
  }
  return [points, earcut(points.flat(), starts, 2)];
}

// A single indexed mesh per editable site element. Positions are baked in campus metres.
// The same mesh buffers feed both the real-time renderer and the portable glTF writer.
export class Mesh {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.rgb = [];
    this.mat = [];
    this.idx = [];
    this.c = 1;
    this.s = 0;
    this.x = 0;
    this.z = 0;
    this.y = 0;
  }
  frame(x, z, angle, draw, dy = 0) {
    const { c, s, x: ox, z: oz, y: oy } = this,
      co = Math.cos(angle),
      si = Math.sin(angle);
    this.x += x * c - z * s;
    this.z += x * s + z * c;
    this.y += dy;
    this.c = c * co - s * si;
    this.s = s * co + c * si;
    draw(this);
    this.c = c;
    this.s = s;
    this.x = ox;
    this.z = oz;
    this.y = oy;
  }
  point(x, y, z) {
    return [this.x + x * this.c - z * this.s, this.y + y, this.z + x * this.s + z * this.c];
  }
  vertex(p, n, m, light = 1) {
    this.pos.push(
      this.x + p[0] * this.c - p[2] * this.s,
      this.y + p[1],
      this.z + p[0] * this.s + p[2] * this.c,
    );
    this.nor.push(n[0] * this.c - n[2] * this.s, n[1], n[0] * this.s + n[2] * this.c);
    this.rgb.push(linear[(m >> 16) & 255] * light, linear[(m >> 8) & 255] * light, linear[m & 255] * light);
    this.mat.push(kind(m));
  }
  face(m, a, b, c, d, fade = 1) {
    const u = b[0] - a[0],
      v = b[1] - a[1],
      w = b[2] - a[2],
      r = c[0] - a[0],
      s = c[1] - a[1],
      t = c[2] - a[2];
    const nx = v * t - w * s,
      ny = w * r - u * t,
      nz = u * s - v * r;
    const length = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (length < 1e-8) return;
    const n = [nx / length, ny / length, nz / length],
      k = this.mat.length;
    this.vertex(a, n, m, fade);
    this.vertex(b, n, m);
    this.vertex(c, n, m);
    this.idx.push(k, k + 1, k + 2);
    if (d) {
      this.vertex(d, n, m, fade);
      this.idx.push(k, k + 2, k + 3);
    }
  }
  // Origin of a box is the centre of its bottom face.
  box(m, x, y, z, w, h, d) {
    const left = x - w / 2,
      right = x + w / 2,
      back = z - d / 2,
      front = z + d / 2,
      top = y + h;
    const a = [left, y, back],
      b = [right, y, back],
      c = [right, y, front],
      e = [left, y, front];
    const at = [left, top, back],
      bt = [right, top, back],
      ct = [right, top, front],
      et = [left, top, front];
    this.face(m, a, at, bt, b);
    this.face(m, b, bt, ct, c);
    this.face(m, c, ct, et, e);
    this.face(m, e, et, at, a);
    this.face(m, at, et, ct, bt);
    if (y + this.y > 0.01) this.face(m, a, b, c, e);
  }
  // A one-sided vertical panel facing local +z.
  panel(m, x, y, z, w, h, fade = 1) {
    const l = x - w / 2,
      r = x + w / 2;
    this.face(m, [r, y, z], [r, y + h, z], [l, y + h, z], [l, y, z], fade);
  }
  flat(m, p, y, holes = [], down = false) {
    if (p.length < 3) return;
    const [pts, indices] = triangulate(p, holes),
      k = this.mat.length;
    const n = [0, down ? -1 : 1, 0];
    for (const [x, z] of pts) this.vertex([x, y, z], n, m);
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      this.idx.push(k + a, k + (down ? b : c), k + (down ? c : b));
    }
  }
  walls(m, p, y, h, inner = false, fade = 1) {
    eachEdge(oriented(p, inner), ([x, z], [u, v]) =>
      this.face(m, [x, y, z], [x, y + h, z], [u, y + h, v], [u, y, v], fade),
    );
  }
  prism(m, p, y, h, holes = [], top = m, fade = 1) {
    this.walls(m, p, y, h, false, fade);
    for (const hole of holes) this.walls(m, hole, y, h, true, fade);
    this.flat(top, p, y + h, holes);
    if (y + this.y > 0.01) this.flat(m, p, y, holes, true);
  }
  line(m, p, y, w, h = 0.08, close = false, overlap = 0.02) {
    eachEdge(
      p,
      (a, b, len, rot) =>
        this.frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rot, () =>
          this.box(m, 0, y, 0, len + overlap, h, w),
        ),
      close,
    );
  }
  strip(m, p, y, w, closed = false) {
    const k = this.mat.length,
      n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[!closed && i === 0 ? i : (i + n - 1) % n],
        b = p[!closed && i === n - 1 ? i : (i + 1) % n];
      const l = w / (2 * (dist(a, b) || 1)),
        dx = (b[1] - a[1]) * l,
        dz = (a[0] - b[0]) * l;
      for (const s of [-1, 1]) this.vertex([p[i][0] + s * dx, y, p[i][1] + s * dz], [0, 1, 0], m);
      if (i > 0 || closed) {
        const l = k + ((i + n - 1) % n) * 2,
          r = k + i * 2;
        this.idx.push(l, r, r + 1, l, r + 1, l + 1);
      }
    }
  }
  post(m, x, y, z, r, h, n = 12, rt = r) {
    const p = circle(x, z, r, n),
      q = circle(x, z, rt, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.face(
        m,
        [p[i][0], y, p[i][1]],
        [q[i][0], y + h, q[i][1]],
        [q[j][0], y + h, q[j][1]],
        [p[j][0], y, p[j][1]],
      );
    }
    if (rt > 0.0001) this.flat(m, q, y + h);
    if (y + this.y > 0.01) this.flat(m, p, y, [], true);
  }
  beam(m, a, b, r, n = 6, rt = r) {
    const u = b[0] - a[0],
      v = b[1] - a[1],
      w = b[2] - a[2],
      l = Math.hypot(u, v, w);
    if (l < 0.00001) return;
    const flat = Math.hypot(u, w);
    const x = flat > 0.0001 ? w / flat : 1,
      z = flat > 0.0001 ? -u / flat : 0;
    const dx = (v * z) / l,
      dy = (w * x - u * z) / l,
      dz = (-v * x) / l;
    let p, q;
    for (let i = 0; i <= n; i++) {
      const c = Math.cos((i * TAU) / n),
        s = Math.sin((i * TAU) / n);
      const ox = x * c + dx * s,
        oy = dy * s,
        oz = z * c + dz * s;
      const pp = [a[0] + ox * r, a[1] + oy * r, a[2] + oz * r],
        qq = [b[0] + ox * rt, b[1] + oy * rt, b[2] + oz * rt];
      if (i) this.face(m, p, pp, qq, q);
      p = pp;
      q = qq;
    }
  }
  // Rounded crowns, rocks and domes. Shared vertices give controlled smooth normals.
  ellipsoid(m, x, y, z, rx, ry, rz, n = 10, rows = 6, jitter = 0, rng = Math.random, half = false) {
    const k = this.mat.length;
    for (let j = 0; j <= rows; j++) {
      const ang = (half ? Math.PI / 2 : Math.PI) * (1 - j / rows),
        radius = Math.sin(ang),
        elev = Math.cos(ang);
      const pole = j === rows || (!half && j === 0);
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n + ((j % 2) * Math.PI) / n,
          u = radius * Math.cos(a),
          w = radius * Math.sin(a);
        const f = !jitter || pole ? 1 : 1 + (rng() - 0.5) * jitter;
        const len = Math.hypot(u / rx, elev / ry, w / rz);
        const normal = [u / rx / len, elev / ry / len, w / rz / len];
        const brightness = jitter ? 0.81 + elev * 0.19 + (pole ? 0 : rng() * 0.15) : 1;
        this.vertex([x + rx * f * u, y + ry * elev * f, z + rz * f * w], normal, m, brightness);
        if (j) {
          const down = k + (j - 1) * n + i,
            next = k + (j - 1) * n + ((i + 1) % n);
          if (j < rows) this.idx.push(down, down + n, next + n);
          if (j > 1 || half) this.idx.push(down, next + n, next);
        }
      }
    }
  }
  finish() {
    const Index = this.mat.length > 65534 ? Uint32Array : Uint16Array;
    return {
      p: new Float32Array(this.pos),
      n: new Float32Array(this.nor),
      c: new Float32Array(this.rgb),
      m: new Uint8Array(this.mat),
      i: new Index(this.idx),
    };
  }
}

export class Model {
  parts = [];
  instances = [];
  trees = [];
  obstacles = [];
  floors = [];
  zones = [];
  extraShadows = [];
  add(id, name, layer, draw, props = {}) {
    const mesh = new Mesh();
    draw(mesh);
    if (mesh.idx.length) this.parts.push({ id, name, layer, ...mesh.finish(), ...props });
  }
  repeat(id, name, layer, draw, transforms, props = {}) {
    if (!transforms.length) return;
    const mesh = new Mesh();
    draw(mesh);
    this.instances.push({ id, name, layer, ...mesh.finish(), transforms, ...props });
  }
  solid(p, holes = [], height = 50, base = -Infinity) {
    this.obstacles.push({ p, holes, height, base });
  }
  // A post, rail, or other fixture inside an already reserved plot.
  // The collision volume need not change the campus planting mask.
  fixture(p, height = 50, base = -Infinity) {
    this.obstacles.push({ p, holes: [], height, base, footprint: null });
  }
}
