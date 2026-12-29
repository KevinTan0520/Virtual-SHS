import { campus, clamp, inside, near, within, bounds, dist, mix, TAU } from './geo.js';
import { axis, whole, places } from './places.js';
import { Motion, angleDelta } from './movement.js';
import { mappedBuilding } from './residential-site.js';

export const onFoot = (mode) => mode === 'walk' || mode === 'bike';
const ease = (f) => f * f * f * (10 + f * (6 * f - 15));
const heightFor = (mode) => (mode === 'bike' ? 1.57 : 1.64);
const cap = (f, r) => clamp(f, -r, r);
const cell = (n) => Math.floor(n / 10);
const emptyCell = { floors: [], blocks: [], trunks: [] };
const bodyRadius = 0.29;
const maxStep = 0.32; // same limit up and down; a ledge must be reversible
const minClearance = 2.07;
const jointTolerance = 0.00005; // shared edges after Float32 export, in metres

function surfaceHeight(f, x, z) {
  if (f.flight) {
    const [[a, b], [c, d]] = f.flight;
    const u = c - a,
      v = d - b;
    const along = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
    // At an exact riser edge use the lower tread after frame transforms.
    const level = f.steps ? Math.ceil(along * f.steps - 1e-8) / f.steps : along;
    return mix(f.base, f.y, level);
  }
  if (f.ramp) {
    const [index, a, b] = f.ramp;
    return mix(f.base ?? 0, f.y, clamp(((index ? z : x) - a) / (b - a), 0, 1));
  }
  return f.y;
}

export class WalkSurface {
  constructor(model) {
    // Index the full footprint, including the visitor's radius. A step
    // across a cell boundary must see the same rail or tree on both sides.
    this.cells = new Map();
    this.trees = true;
    const index = (kind, item, l, t, r, b) => {
      for (let i = cell(l); i <= cell(r); i++)
        for (let j = cell(t); j <= cell(b); j++) {
          const key = i + ',' + j;
          if (!this.cells.has(key)) this.cells.set(key, { floors: [], blocks: [], trunks: [] });
          this.cells.get(key)[kind].push(item);
        }
    };
    for (const f of model.floors) {
      if (f.hill) {
        const [x, z, w, d] = f.hill;
        index('floors', f, x - w, z - d, x + w, z + d);
      } else {
        const { l, t, r, b } = bounds(f.p);
        index('floors', f, l - jointTolerance, t - jointTolerance, r + jointTolerance, b + jointTolerance);
      }
    }
    for (const o of model.obstacles) {
      const { l, t, r, b } = bounds(o.p);
      index('blocks', o, l - bodyRadius, t - bodyRadius, r + bodyRadius, b + bodyRadius);
    }
    for (const { x, z, h } of model.trees) {
      const radius = 0.26 + h * 0.026;
      index('trunks', { x, z, radius }, x - radius, z - radius, x + radius, z + radius);
    }
  }
  cellAt(x, z) {
    return this.cells.get(cell(x) + ',' + cell(z)) ?? emptyCell;
  }
  // Resolve which surface supports the feet before checking the body against
  // walls. At a step, a planter or guard may be clear only on the higher side.
  floor(x, z, prev = 0, bike = false, trees = this.trees) {
    const bin = this.cellAt(x, z);
    let y = 0.087,
      ceiling = Infinity,
      bridge = false,
      extension = false;
    for (const f of bin.floors) {
      if (f.hill) {
        const [u, v, a, b, h] = f.hill;
        const t = ((x - u) / a) ** 2 + ((z - v) / b) ** 2;
        if (t < 1) y = Math.max(y, 0.036 + h * (1 - t) ** 2);
        continue;
      }
      if (!within(x, z, f, jointTolerance)) continue;
      const top = surfaceHeight(f, x, z);
      // A solid stair has no lower walking surface. Only explicitly open
      // decks and suspended flights may be crossed from below.
      if (f.overhead && top > prev + maxStep) {
        ceiling = Math.min(ceiling, top);
        continue;
      }
      if (bike && f.stairs) return NaN;
      if (f.gate) extension = true;
      if (f.bridge) bridge = true;
      y = Math.max(y, top);
    }
    // Check the air above the destination, including any raised court
    // below a stair. Testing from the previous foot height is not stable.
    if (ceiling - y < minClearance) return NaN;
    for (const o of bin.blocks) {
      if (y >= o.height || y < o.base) continue;
      if (within(x, z, o, bodyRadius)) return NaN;
    }
    if (trees) {
      for (const t of bin.trunks) if ((x - t.x) ** 2 + (z - t.z) ** 2 < t.radius ** 2) return NaN;
    }
    if (!extension && (!inside(x, z, campus.boundary) || near(x, z, campus.boundary, 0.39))) return NaN;
    if (!bridge && campus.lakes.some((d) => inside(x, z, d.p) || near(x, z, d.p, 0.48))) return NaN;
    return y;
  }
  nearest(x, z, max = 86, bike = false, level = 0) {
    let y = this.floor(x, z, level, bike);
    if (Number.isFinite(y)) return [x, y, z];
    for (let r = 0.55; r <= max; r += r < 4 ? 0.5 : 1.5) {
      const n = clamp(Math.ceil(r * 4), 12, 72);
      for (let j = 0; j < n; j++) {
        const u = x + Math.sin((TAU * j) / n) * r,
          v = z + Math.cos((TAU * j) / n) * r;
        y = this.floor(u, v, level, bike);
        if (Number.isFinite(y)) return [u, y, v];
      }
    }
    return [0, 0.087, 34];
  }
  fromAbove(x, z, bike) {
    // In a light well the intermediate landing and the upper terrace
    // can share a footprint. Pick the visible layer, independent of order.
    let level = 0;
    for (const f of this.cellAt(x, z).floors) {
      if (f.overhead && within(x, z, f, jointTolerance)) level = Math.max(level, surfaceHeight(f, x, z));
    }
    return this.nearest(x, z, 86, bike, level);
  }
  // Re-enabling vegetation can put a trunk around a stationary visitor.
  // Try nearby points in order, requiring a clear line on the same level
  // with only the trees hidden. Never jump across a wall, lake or stair.
  clearTrunk(p, bike) {
    const { x, z, ground } = p;
    if (
      !this.trees ||
      Number.isFinite(this.floor(x, z, ground, bike)) ||
      !Number.isFinite(this.floor(x, z, ground, bike, false))
    )
      return;
    for (let i = 1; i <= 20; i++) {
      for (let j = 0; j < 32; j++) {
        const dx = Math.cos((j * TAU) / 32) * 0.1,
          dz = Math.sin((j * TAU) / 32) * 0.1;
        const u = x + dx * i,
          v = z + dz * i;
        const top = this.floor(u, v, ground, bike);
        if (!Number.isFinite(top) || Math.abs(top - ground) > 0.1) continue;
        let k = 1;
        for (; k < i; k++) {
          const y = this.floor(x + dx * k, z + dz * k, ground, bike, false);
          if (!Number.isFinite(y) || Math.abs(y - ground) > 0.1) break;
        }
        if (k === i) {
          Object.assign(p, { x: u, z: v, ground: top });
          return;
        }
      }
    }
  }
  move(p, dx, dz, heading) {
    const rolling = heading !== undefined;
    // A restored pose may have retained a lower ground height. Correct it
    // in place, without granting access to a suspended deck from below.
    const support = this.floor(p.x, p.z, p.ground, rolling);
    if (Number.isFinite(support) && support > p.ground + maxStep) p.ground = support;
    if (!dx && !dz) return;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.16));
    dx /= n;
    dz /= n;
    const attempt = (x, z) => {
      const y = this.floor(x, z, p.ground, rolling);
      if (!Number.isFinite(y) || Math.abs(y - p.ground) > maxStep) return false;
      if (rolling) {
        const front = this.floor(x + Math.sin(heading) * 0.62, z - Math.cos(heading) * 0.62, y, true);
        if (!Number.isFinite(front) || Math.abs(front - y) > 0.49) return false;
      }
      p.x = x;
      p.z = z;
      p.ground = y;
      return true;
    };
    for (let i = 0; i < n; i++) {
      if (attempt(p.x + dx, p.z + dz)) continue;
      if (rolling || dx === 0 || dz === 0) return;
      // Slide along one axis only. Taking both steps here could bypass
      // the height limit at a diagonal stair corner.
      if (Math.abs(dx) >= Math.abs(dz)) {
        if (!attempt(p.x + dx, p.z)) attempt(p.x, p.z + dz);
      } else if (!attempt(p.x, p.z + dz)) attempt(p.x + dx, p.z);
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
  if (p.ground > 0 && p.pitch > 0) {
    const upper = Math.asin(clamp((focus[1] - p.ground - 1.56) / p.radius, -1, 1));
    p.pitch = Math.min(p.pitch, upper);
  }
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
    this.roofs = campus.buildings
      .map(mappedBuilding)
      .map((d) => ({ ...d, ...bounds(d.p), height: tops.get(d.id) ?? 6 }));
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
    this.driver = new Motion();
    this.settings = { sensitivity: 1, invertX: false, invertY: false, bob: true };
    this.third = false;
    this.showBody = false;
  }
  setTrees(show) {
    this.walk.trees = show;
    if (show && onFoot(this.mode)) {
      const p = this.motion?.dest ?? this.pose;
      this.walk.clearTrunk(p, this.mode === 'bike');
    }
    this.dirty = true;
  }
  release() {
    this.held.clear();
    this.stick = [0, 0];
    this.lift = 0;
    this.driver.stop();
    this.dirty = true;
  }
  fit(aspect) {
    this.aspect = aspect;
    if (this.station) this.visit(this.place, this.mode, 0);
    this.dirty = true;
  }
  stationPose(place, mode) {
    const o = place;
    const portrait = this.aspect < 0.94 ? o.portrait : null;
    if (onFoot(mode)) {
      const [x, y, z] = this.walk.nearest(...(portrait?.walk ?? o.walk), 86, mode === 'bike', o.level);
      const target = o === axis || o === whole ? [0, 7.82, 6] : (portrait?.walkLook ?? o.walkLook ?? o.look);
      const pose = sight(
        [x, y + heightFor(mode), z],
        target,
        mode === 'bike' ? 76 : (portrait?.walkFov ?? o.walkFov ?? 68),
      );
      pose.ground = y;
      pose.pitch = mode === 'bike' ? -0.125 : cap(pose.pitch, 0.38);
      return pose;
    }
    const aspect = this.aspect;
    const alternate = mode === 'fly' && (portrait?.fly ?? o.fly);
    const framing = alternate || (portrait?.eye ? portrait : o);
    if (framing.fitAspect) {
      // Keep the entire subject framed even when the viewport is narrower than the reference.
      const half = ((framing.fov ?? o.orbitFov) * Math.PI) / 360;
      const fov = (360 / Math.PI) * Math.atan(Math.tan(half) * Math.max(1, framing.fitAspect / aspect));
      return { ...sight(framing.eye, framing.look, fov), ground: o.level ?? 0 };
    }
    if (portrait?.eye) {
      // Keep the same horizontal span on tall phones, without pulling into foliage.
      const half = (framing.fov * Math.PI) / 360;
      const fov = (360 / Math.PI) * Math.atan(Math.tan(half) * clamp(0.46 / aspect, 0.74, 1.16));
      return { ...sight(framing.eye, framing.look, fov), ground: o.level ?? 0 };
    }
    if (o === axis && aspect < 0.8) return sight([5, 135, 246], [0, 3, -7], mode === 'fly' ? 54 : 46);
    const cfg = sight(o.eye, o.look, o.orbitFov ?? (mode === 'fly' ? 54 : 42));
    cfg.ground = o.level ?? 0;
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
    this.driver.reset(dest.yaw);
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
      const [u, h, v] = this.walk.fromAbove(x, z, this.mode === 'bike');
      this.flyTo(
        {
          ...this.pose,
          x: u,
          y: h + heightFor(this.mode),
          z: v,
          ground: h,
          pitch: this.mode === 'bike' ? -0.125 : 0,
        },
        0.76,
      );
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
      this.takeControl();
      this.release();
      if (
        mode === 'bike' &&
        !Number.isFinite(this.walk.floor(this.pose.x, this.pose.z, this.pose.ground, true))
      )
        return false;
      this.mode = mode;
      this.pose.y = this.pose.ground + heightFor(mode);
      this.pose.fov = mode === 'bike' ? 76 : 68;
      this.pose.pitch = mode === 'bike' ? -0.125 : 0;
      this.driver.reset(this.pose.yaw);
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
      const [u, h, v] = this.walk.fromAbove(x, z, mode === 'bike');
      Object.assign(next, {
        x: u,
        y: h + heightFor(mode),
        z: v,
        ground: h,
        fov: mode === 'bike' ? 76 : 68,
        pitch: mode === 'bike' ? -0.125 : 0.028,
      });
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
  rotate(dx, dy, locked = false) {
    if (!dx && !dy) return;
    this.takeControl();
    const p = this.pose;
    const { sensitivity, invertX, invertY } = this.settings;
    dx *= sensitivity * (invertX ? -1 : 1);
    dy *= sensitivity * (invertY ? -1 : 1);
    if (this.mode === 'orbit') {
      const center = aim(p);
      p.yaw += dx * 0.005;
      p.pitch = clamp(p.pitch - dy * 0.0048, -1.553, p.ground > 0 ? 0.64 : -0.083);
      orbitPose(p, center, p.radius);
    } else {
      const k = locked ? 0.0023 : 0.0046;
      p.yaw += dx * k;
      p.pitch = clamp(p.pitch - dy * k, -1.48, 1.48);
      if (this.mode === 'bike') {
        this.driver.lookDelay = 1.05;
        if (!this.third) p.yaw = this.driver.heading + cap(p.yaw - this.driver.heading, 1.94);
      } else if (!this.third) this.driver.heading = p.yaw;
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
  pan(dx, dy, height, keepHeight = false) {
    this.takeControl();
    if (this.mode !== 'orbit') {
      this.rotate(dx, dy);
      return;
    }
    const p = this.pose,
      scale = (2 * p.radius * Math.tan((p.fov * Math.PI) / 360)) / height;
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const [x, y, z] = aim(p);
    // Ground-plane dragging degenerates at the horizon and reverses when
    // looking up. Blend towards the camera's up vector for facade views.
    // Keyboard travel stays horizontal, even at the gates.
    const down = -Math.sin(p.pitch);
    const screen = keepHeight ? 0 : clamp((0.36 - down) / 0.26, 0, 1);
    const v = dy * scale * mix(1 / Math.max(keepHeight ? 0.28 : 0.1, down), down, screen);
    const lift = dy * scale * screen * Math.cos(p.pitch);
    // Include both gate forecourts, so a drag doesn't snap back inside the wall.
    orbitPose(
      p,
      [
        clamp(x - dx * scale * c + v * s, -490, 167),
        lift ? clamp(y + lift, 0, 36) : y,
        clamp(z - dx * scale * s - v * c, -323, 135),
      ],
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
    const settling =
      onFoot(this.mode) && Math.abs(this.pose.y - this.pose.ground - heightFor(this.mode)) > 0.001;
    if (
      !this.motion &&
      !this.held.size &&
      !this.lift &&
      !this.stick.some(Boolean) &&
      !this.driver.active &&
      !settling
    )
      return changed;
    if (dt <= 0) return changed;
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
      this.pose.yaw = s.yaw + angleDelta(s.yaw, dest.yaw) * q;
      this.pose.pitch -= t * Math.min(m.lift * 0.008, 0.36);
      return true;
    }
    const has = (key) => +this.held.has(key),
      p = this.pose;
    const c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    const sprint = has('ShiftLeft') || has('ShiftRight');
    const u = has('KeyD') - has('KeyA') + this.stick[0],
      v = has('KeyW') - has('KeyS') - this.stick[1];
    const vx = has('ArrowRight') - has('ArrowLeft'),
      vy = has('ArrowUp') - has('ArrowDown');
    const norm = Math.max(1, Math.hypot(u, v));
    if (vx || vy) this.rotate(vx * dt * 263, -vy * dt * 240);
    if (this.mode === 'orbit') {
      if (u || v) this.pan((-u / norm) * dt * 360, (v / norm) * dt * 266, 800, true);
    } else if (onFoot(this.mode)) {
      const n = Math.ceil(dt * 90);
      for (let i = 0; i < n; i++) {
        if (this.mode === 'bike')
          this.driver.ride(this.walk, p, dt / n, u, clamp(v, -1, 1), has('Space'), sprint, this.speed);
        else this.driver.walk(this.walk, p, dt / n, u, v, sprint, this.speed, this.third);
      }
      p.y = mix(p.y, p.ground + heightFor(this.mode), 1 - Math.exp(-dt * 20));
    } else {
      const speed = (clamp(p.y * 0.49, 11, 132) * dt * (sprint ? 2 : 1) * this.speed) / norm;
      p.x = clamp(p.x + speed * (u * c + v * s), -698, 365);
      p.z = clamp(p.z + speed * (u * s - v * c), -477, 339);
      p.y = clamp(p.y + speed * (this.lift + has('KeyE') + has('Space') - has('KeyQ')), 1.72, 870);
    }
    return true;
  }
  updateCamera(camera, cameraLimit) {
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
    this.showBody = false;
    if (onFoot(this.mode) && !this.motion) {
      const bike = this.mode === 'bike',
        d = this.driver;
      const effects = !this.reduced && this.settings.bob;
      if (this.third) {
        const pitch = clamp(p.pitch - (bike ? 0.12 : 0.23), -1.25, 0.26);
        const radius = bike ? 3.94 : 3.67;
        const length = Math.cos(pitch) * radius;
        const dx = -Math.sin(p.yaw) * length,
          dz = Math.cos(p.yaw) * length;
        const dy = -Math.sin(pitch) * radius;
        let f = cameraLimit?.(p.x, p.y - 0.27, p.z, dx, dy, dz) ?? 1;
        // Pull the follow camera forward before crossing a wall, trunk or shore.
        for (let i = 1; i <= Math.floor(20 * f); i++) {
          if (!Number.isFinite(this.walk.floor(p.x + (dx * i) / 20, p.z + (dz * i) / 20, p.ground))) {
            f = Math.max(0, (i - 1) / 20);
            break;
          }
        }
        if (radius * f > (bike ? 1.27 : 0.87)) {
          this.showBody = true;
          camera.position.set(p.x + dx * f, p.y - 0.27 + dy * f, p.z + dz * f);
          camera.rotation.x = pitch;
          camera.fov = clamp(p.fov - (bike ? 20 : 13), 33, 74);
        }
      }
      if (!this.showBody) {
        if (bike) {
          const offset = 0.26 * d.lean;
          camera.position.x += offset * Math.cos(d.heading) - 0.066 * Math.sin(d.heading);
          camera.position.z += offset * Math.sin(d.heading) + 0.066 * Math.cos(d.heading);
          camera.position.y -= 0.05;
          camera.rotation.z = effects ? -d.lean * 0.19 : 0;
        } else if (effects) camera.position.y += 0.021 * d.stride * Math.sin(d.step * 2);
      }
      if (effects) camera.fov += Math.min(4, Math.max(0, d.velocity - 2) * 0.64);
    }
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
