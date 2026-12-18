import { campus, clamp, inside, near, within, bounds, dist, mix, TAU } from './geo.js';
import { axis, whole, places } from './places.js';

const onFoot = (mode) => mode === 'walk' || mode === 'bike';
const ease = (f) => f * f * f * (10 + f * (6 * f - 15));
const shortest = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const heightFor = (mode) => (mode === 'bike' ? 1.77 : 1.64);
const cap = (f, r) => clamp(f, -r, r);
const floorKey = (x, z) => Math.floor(x / 10) + ',' + Math.floor(z / 10);

export class WalkSurface {
  constructor(model) {
    this.floors = model.floors;
    this.blocks = model.obstacles.map((o) => ({ ...o, ...bounds(o.p) }));
    this.trunks = new Map();
    this.trees = true;
    for (const t of model.trees) {
      const id = floorKey(t.x, t.z);
      if (!this.trunks.has(id)) this.trunks.set(id, []);
      this.trunks.get(id).push(t);
    }
  }
  // NaN represents an impassable point. The bridge supersedes the water collision.
  floor(x, z, prev = 0) {
    const r = 0.29;
    let y = 0.087,
      bridge = false,
      extension = false;
    for (const o of this.blocks) {
      if (x < o.l - r || z < o.t - r || x > o.r + r || z > o.b + r) continue;
      if (within(x, z, o, r)) return NaN;
    }
    if (this.trees) {
      for (const dx of [-0.85, 0.85])
        for (const dz of [-0.85, 0.85]) {
          for (const t of this.trunks.get(floorKey(x + dx, z + dz)) || []) {
            if ((x - t.x) ** 2 + (z - t.z) ** 2 < (0.26 + t.h * 0.026) ** 2) return NaN;
          }
        }
    }
    for (const f of this.floors) {
      if (f.hill) {
        const [u, v, a, b, h] = f.hill;
        const t = ((x - u) / a) ** 2 + ((z - v) / b) ** 2;
        if (t < 1) y = Math.max(y, 0.036 + h * (1 - t) ** 2);
      } else if (f.bridge) {
        if (near(x, z, f.bridge, 0.93, false)) {
          bridge = true;
          y = f.y;
        }
      } else if (inside(x, z, f.p)) {
        if (f.y === 0.09) extension = true;
        if (f.ramp) {
          const [index, a, b] = f.ramp;
          const rise = f.y * clamp(((index ? z : x) - a) / (b - a), 0, 1);
          y = Math.max(y, rise);
        } else if (f.y < 0.9 || prev >= f.y - 0.53) y = Math.max(y, f.y);
        if (f.y === 0.36) bridge = true;
      }
    }
    if (!extension && (!inside(x, z, campus.boundary) || near(x, z, campus.boundary, 0.39))) return NaN;
    if (!bridge && campus.lakes.some((d) => inside(x, z, d.p) || near(x, z, d.p, 0.48))) return NaN;
    if (
      !bridge &&
      near(x, z, this.floors.find((f) => f.bridge).bridge, 1.41, false) &&
      x > -58.1 &&
      x < -38.4
    )
      return NaN;
    if (x > -410 && x < -316 && z > -66 && z < 100) y = Math.max(0.148, y);
    if (x > -346 && x < -268 && z > -160 && z < -96) y = Math.max(0.151, y);
    return y;
  }
  nearest(x, z, max = 86) {
    let y = this.floor(x, z);
    if (Number.isFinite(y)) return [x, y, z];
    for (let r = 0.55; r <= max; r += r < 4 ? 0.5 : 1.5) {
      const n = clamp(Math.ceil(r * 4), 12, 72);
      for (let j = 0; j < n; j++) {
        const u = x + Math.sin((TAU * j) / n) * r,
          v = z + Math.cos((TAU * j) / n) * r;
        y = this.floor(u, v);
        if (Number.isFinite(y)) return [u, y, v];
      }
    }
    return [0, 0.087, 34];
  }
  move(p, dx, dz) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.202));
    dx /= n;
    dz /= n;
    const attempt = (x, z) => {
      const y = this.floor(x, z, p.ground);
      if (!Number.isFinite(y) || y > p.ground + 0.46 || y < p.ground - 0.65) return false;
      p.x = x;
      p.z = z;
      p.ground = y;
      return true;
    };
    for (let i = 0; i < n; i++) {
      if (attempt(p.x + dx, p.z + dz)) continue;
      if (dx !== 0) attempt(p.x + dx, p.z);
      if (dz !== 0) attempt(p.x, p.z + dz);
    }
  }
}

export function sight(eye, target, fov = 42) {
  const [x, y, z] = eye,
    dx = target[0] - x,
    dy = target[1] - y,
    dz = target[2] - z;
  return {
    x,
    y,
    z,
    yaw: Math.atan2(dx, -dz),
    pitch: Math.atan2(dy, Math.hypot(dx, dz)),
    radius: Math.hypot(dx, dy, dz),
    fov,
    ground: 0,
  };
}
export function aim(p) {
  const r = p.radius * Math.cos(p.pitch);
  return [p.x + Math.sin(p.yaw) * r, p.y + p.radius * Math.sin(p.pitch), p.z - Math.cos(p.yaw) * r];
}
function orbitPose(p, focus, r) {
  p.radius = clamp(r, 7.5, 2480);
  const len = p.radius * Math.cos(p.pitch);
  p.x = focus[0] - Math.sin(p.yaw) * len;
  p.y = focus[1] - p.radius * Math.sin(p.pitch);
  p.z = focus[2] + Math.cos(p.yaw) * len;
  if (p.y < 1.61) p.y = 1.61;
}

// Fit the real school boundary, including the indented south edge, to the available viewport.
function frameCampus(p, aspect) {
  const focus = aim(p);
  if (aspect < 0.92) {
    // Orient the long dimension vertically and leave room for the mobile controls.
    p.pitch = -1.05;
    p.yaw = -1.26;
    focus[0] = -128;
    focus[2] = -91;
  }
  const [cx, cy, cz] = focus;
  const h = Math.tan((p.fov * Math.PI) / 360),
    w = h * aspect;
  const right = [Math.cos(p.yaw), Math.sin(p.yaw)];
  const forward = [Math.sin(p.yaw), -Math.cos(p.yaw)];
  let r = 0;
  for (const [x, z] of campus.boundary) {
    const u = (x - cx) * right[0] + (z - cz) * right[1];
    const v = (x - cx) * forward[0] + (z - cz) * forward[1];
    const screenY = -Math.sin(p.pitch) * v;
    const depth = Math.cos(p.pitch) * v;
    r = Math.max(
      r,
      Math.abs(u) / (w * 0.9) - depth,
      Math.abs(screenY) / (h * (aspect < 0.92 ? 0.68 : 0.755)) - depth,
    );
  }
  orbitPose(p, focus, r);
  return p;
}

export class Navigation {
  constructor(model) {
    this.walk = new WalkSurface(model);
    const tops = new Map(
      model.parts
        .filter((d) => d.sourceId)
        .map((d) => [d.sourceId, d.p.reduce((top, v, k) => (k % 3 === 1 ? Math.max(top, v) : top), 0)]),
    );
    this.roofs = campus.buildings.map((d) => ({ ...d, ...bounds(d.p), height: tops.get(d.id) ?? 6 }));
    this.aspect = 1.6;
    this.mode = 'orbit';
    this.place = axis;
    this.station = true;
    this.pose = sight(axis.eye, axis.look);
    this.held = new Set();
    this.motion = null;
    this.dirty = true;
    this.stick = [0, 0];
    this.lift = 0;
    this.speed = 1;
    this.reduced = false;
  }
  release() {
    this.held.clear();
    this.stick = [0, 0];
    this.lift = 0;
  }
  fit(aspect) {
    this.aspect = aspect;
    if (this.station) this.visit(this.place, this.mode, 0);
    this.dirty = true;
  }
  stationPose(place, mode) {
    const o = place;
    if (onFoot(mode)) {
      const [x, y, z] = this.walk.nearest(...o.walk);
      const target = o === axis || o === whole ? [0, 7.82, 6] : o.look;
      const pose = sight([x, y + heightFor(mode), z], target, 64);
      pose.ground = y;
      pose.pitch = cap(pose.pitch, 0.47);
      return pose;
    }
    const aspect = this.aspect;
    if (o === axis && aspect < 0.8) return sight([5, 135, 246], [0, 3, -7], mode === 'fly' ? 54 : 46);
    const cfg = sight(o.eye, o.look, mode === 'fly' ? 54 : 42);
    if (o === whole) return frameCampus(cfg, aspect);
    if (aspect < 1.19) {
      const r = cfg.radius * (o === axis ? clamp(1.12 / aspect, 1, 1.57) : clamp(1.28 / aspect, 1, 1.98));
      orbitPose(cfg, o.look, r);
      cfg.fov = 46;
    }
    return cfg;
  }
  flyTo(dest, seconds = 0.86) {
    this.release();
    if (this.reduced || seconds === 0) {
      this.motion = null;
      this.pose = dest;
    } else {
      const s = { ...this.pose };
      const lift = clamp(Math.hypot(dest.x - s.x, dest.z - s.z) * 0.23, 0, 107);
      this.motion = { s, dest, elapsed: 0, seconds, lift };
    }
    this.dirty = true;
  }
  visit(place, mode = this.mode, seconds = 0.98) {
    this.mode = mode;
    this.place = place;
    this.station = true;
    this.flyTo(this.stationPose(place, mode), seconds);
  }
  at(x, z) {
    this.place = null;
    this.station = false;
    if (onFoot(this.mode)) {
      const [u, h, v] = this.walk.nearest(x, z);
      this.flyTo({ ...this.pose, x: u, y: h + heightFor(this.mode), z: v, ground: h, pitch: 0 }, 0.76);
    } else {
      const next = { ...this.pose, pitch: -0.72, fov: 44 };
      orbitPose(next, [x, 1, z], 115);
      this.flyTo(next, 0.77);
    }
  }
  switch(mode) {
    if (mode === this.mode) return;
    const old = this.mode,
      p = this.pose;
    if (onFoot(old) && onFoot(mode)) {
      this.mode = mode;
      this.pose.y = p.ground + heightFor(mode);
      if (this.motion) this.motion.dest.y = this.motion.dest.ground + heightFor(mode);
      this.dirty = true;
      return;
    }
    if (this.station && this.place) {
      this.visit(this.place, mode, 0.78);
      return;
    }
    this.mode = mode;
    const [x, , z] = old === 'orbit' ? aim(p) : [p.x, 0, p.z];
    const next = { ...p };
    if (onFoot(mode)) {
      const [u, h, v] = this.walk.nearest(x, z);
      Object.assign(next, { x: u, y: h + heightFor(mode), z: v, ground: h, fov: 64, pitch: 0.028 });
    } else if (mode === 'fly') {
      Object.assign(next, { y: clamp(p.y, 19, 690), pitch: Math.min(p.pitch, -0.41), fov: 55 });
    } else {
      next.fov = 42;
      next.pitch = clamp(p.pitch, -1.35, -0.58);
      orbitPose(next, [clamp(x, -480, 157), 1, clamp(z, -306, 121)], clamp(p.y * 1.46, 91, 840));
    }
    this.flyTo(next, 0.64);
  }
  takeControl() {
    if (this.motion && onFoot(this.mode)) this.pose = this.motion.dest;
    else if (this.motion && this.mode === 'orbit') {
      // During a long transfer the interpolated camera can be high above the model.
      // Put the new orbit pivot back on the campus rather than in the air.
      const p = this.pose;
      p.pitch = clamp(p.pitch, -1.55, -0.13);
      p.radius = clamp((p.y - 1.2) / -Math.sin(p.pitch), 8, 2480);
    }
    this.motion = null;
    this.station = false;
    this.dirty = true;
  }
  rotate(dx, dy) {
    this.takeControl();
    const p = this.pose;
    if (this.mode === 'orbit') {
      const center = aim(p);
      p.yaw += dx * 0.005;
      p.pitch = clamp(p.pitch - dy * 0.0048, -1.553, -0.083);
      orbitPose(p, center, p.radius);
    } else {
      p.yaw -= dx * 0.0047;
      p.pitch = clamp(p.pitch + dy * 0.0045, -1.48, 1.48);
    }
  }
  faceNorth() {
    this.takeControl();
    const next = { ...this.pose },
      focus = aim(next);
    next.yaw = (campus.rotation * Math.PI) / 180;
    if (this.mode === 'orbit') orbitPose(next, focus, next.radius);
    this.flyTo(next, 0.42);
  }
  pan(dx, dy, height) {
    this.takeControl();
    if (this.mode !== 'orbit') {
      this.rotate(dx, dy);
      return;
    }
    const p = this.pose,
      scale = (2 * p.radius * Math.tan((p.fov * Math.PI) / 360)) / height;
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const v = (dy * scale) / Math.max(0.28, -Math.sin(p.pitch));
    const [x, y, z] = aim(p);
    orbitPose(
      p,
      [clamp(x - dx * scale * c + v * s, -490, 167), y, clamp(z - dx * scale * s - v * c, -312, 127)],
      p.radius,
    );
  }
  zoom(factor) {
    this.takeControl();
    const p = this.pose;
    if (this.mode === 'orbit') orbitPose(p, aim(p), p.radius * factor);
    else if (this.mode === 'fly') p.y = clamp(p.y * factor, 1.77, 780);
    else p.fov = clamp(p.fov * factor, 36, 83);
  }
  tick(dt) {
    const changed = this.dirty;
    this.dirty = false;
    if (!this.motion && !this.held.size && !this.lift && !this.stick.some(Boolean)) return changed;
    if (this.motion) {
      const m = this.motion;
      m.elapsed += dt;
      const f = clamp(m.elapsed / m.seconds, 0, 1),
        q = ease(f);
      if (f >= 1) {
        this.pose = m.dest;
        this.motion = null;
        return true;
      }
      const { s, dest } = m,
        t = 4 * q * (1 - q);
      for (const k of ['x', 'y', 'z', 'pitch', 'radius', 'fov']) this.pose[k] = mix(s[k], dest[k], q);
      this.pose.y += m.lift * t;
      this.pose.yaw = s.yaw + shortest(s.yaw, dest.yaw) * q;
      this.pose.pitch -= t * Math.min(m.lift * 0.008, 0.36);
      return true;
    }
    const has = (key) => +this.held.has(key),
      p = this.pose;
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const slow = has('ShiftLeft') || has('ShiftRight');
    const u = has('KeyD') - has('KeyA') + this.stick[0],
      v = has('KeyW') - has('KeyS') - this.stick[1];
    const vx = has('ArrowRight') - has('ArrowLeft'),
      vy = has('ArrowUp') - has('ArrowDown');
    const norm = Math.max(1, Math.hypot(u, v));
    if (vx || vy) this.rotate(vx * dt * (this.mode === 'orbit' ? 230 : -273), vy * dt * 217);
    if (this.mode === 'orbit') {
      if (u || v) this.pan((-u / norm) * dt * 360, (v / norm) * dt * 266, 800);
    } else if (onFoot(this.mode)) {
      const distance = ((this.mode === 'bike' ? 7.62 : 3.21) * dt * (slow ? 1.96 : 1) * this.speed) / norm;
      this.walk.move(p, (u * c + v * s) * distance, (u * s - v * c) * distance);
      p.y = mix(p.y, p.ground + heightFor(this.mode), Math.min(1, dt * 24));
    } else {
      const speed = (clamp(p.y * 0.49, 11, 132) * dt * (slow ? 2 : 1) * this.speed) / norm;
      p.x = clamp(p.x + speed * (u * c + v * s), -698, 365);
      p.z = clamp(p.z + speed * (u * s - v * c), -477, 339);
      p.y = clamp(p.y + speed * (this.lift + has('KeyE') + has('Space') - has('KeyQ')), 1.72, 870);
    }
    return true;
  }
  updateCamera(camera) {
    const p = this.pose;
    if (this.mode === 'orbit' && !this.motion && !this.station && p.y < 32) {
      const blocked = () =>
        this.roofs.some(
          (o) =>
            p.y < o.height + 0.65 &&
            p.x > o.l - 1 &&
            p.x < o.r + 1 &&
            p.z > o.t - 1 &&
            p.z < o.b + 1 &&
            within(p.x, p.z, o, 0.68),
        );
      if (blocked()) {
        const pivot = aim(p);
        // Walk along the viewing ray out of a building, keeping the same point in frame.
        for (let j = 0; j < 135 && blocked(); j++) orbitPose(p, pivot, p.radius + 0.88);
      }
    }
    camera.position.set(p.x, p.y, p.z);
    camera.rotation.set(p.pitch, -p.yaw, 0, 'YXZ');
    camera.fov = p.fov;
    camera.near = clamp(p.y * 0.0052, 0.085, 3.1);
    camera.far = 3400;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  nearestPlace() {
    const p = this.pose;
    const [x, , z] = this.mode === 'orbit' ? aim(p) : [p.x, 0, p.z];
    let best = Infinity,
      selected = null;
    for (const d of places) {
      const distance = dist(d.point, [x, z]);
      if (distance < best) {
        selected = d;
        best = distance;
      }
    }
    return { place: selected, distance: best };
  }
}
