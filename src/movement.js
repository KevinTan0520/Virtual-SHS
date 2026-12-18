import { clamp, mix, TAU } from './geo.js';

export const wheelRadius = 0.34;
export const wheelbase = 1.06;
export const crankLength = 0.16;
export const angleDelta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const approach = (a, b, dt, k) => mix(a, b, -Math.expm1(-dt * k));
const settle = (value, target, dt, k) => {
  const next = approach(value, target, dt, k);
  return Math.abs(target - next) < 0.001 ? target : next;
};

// The observer can look around independently of the frame. All animation phases
// use the actual distance covered, including partial steps against an obstacle.
export class Motion {
  constructor() {
    this.reset(0);
  }
  reset(yaw) {
    this.heading = yaw;
    this.wheel = this.crank = this.step = 0;
    this.stop();
  }
  stop() {
    this.velocity = this.steer = this.lean = this.stride = this.grade = 0;
    this.vx = this.vz = this.lookDelay = 0;
    this.pedalling = false;
  }
  get active() {
    return this.velocity || this.steer || this.lean || this.stride || this.vx || this.vz;
  }
  walk(surface, p, dt, u, v, sprint, scale, third) {
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw);
    const speed = ((sprint ? 4.85 : 2.45) * scale) / Math.max(1, Math.hypot(u, v));
    this.vx = settle(this.vx, speed * (u * c + v * s), dt, u || v ? 19 : 27);
    this.vz = settle(this.vz, speed * (u * s - v * c), dt, u || v ? 19 : 27);
    const { x, z } = p;
    surface.move(p, this.vx * dt, this.vz * dt);
    const distance = Math.hypot(p.x - x, p.z - z);
    this.velocity = distance / dt;
    this.stride = settle(this.stride, Math.min(1.28, this.velocity / 2.25), dt, 17);
    this.step = (this.step + (distance * TAU) / (1.85 + 0.21 * this.velocity)) % TAU;
    if (!third) this.heading = p.yaw;
    else if (u || v) {
      const heading = p.yaw + Math.atan2(u, v);
      this.heading += angleDelta(this.heading, heading) * -Math.expm1(-dt * 16);
    }
  }
  ride(surface, p, dt, turn, throttle, brake, sprint, scale) {
    const v = this.velocity;
    const target = (sprint ? 9.5 : 6.3) * scale;
    const drag = 0.33 + 0.012 * v * v;
    const slowing = brake || throttle < -0.06;
    const power = slowing ? 0 : 3.8 * Math.max(0, throttle) * (1 - (v / target) ** 2);
    const a = (brake ? -8.4 : slowing ? -5.6 * Math.abs(throttle) : power) - drag - 7.5 * this.grade;
    const next = clamp(v + a * dt, 0, 15);
    const speed = (next + v) * 0.5;

    // Limit the steering angle with speed to keep lateral acceleration modest.
    const limit = Math.min(0.61, Math.atan((5.2 * wheelbase) / (speed * speed + 0.01)));
    this.steer = settle(this.steer, clamp(turn, -1, 1) * limit, dt, 10);
    const yawRate = (speed * Math.tan(this.steer)) / wheelbase;
    const delta = yawRate * dt,
      mid = this.heading + 0.5 * delta;
    const travel = dt * speed;
    const { x, z, ground } = p;
    if (travel > 0) {
      surface.move(p, Math.sin(mid) * travel, -Math.cos(mid) * travel, this.heading + delta);
    }
    const ds = Math.hypot(p.x - x, p.z - z);
    const fraction = travel ? Math.min(1, ds / travel) : 0;
    this.velocity = fraction < 0.99 ? 0 : next;
    // With a foot down the rider can pivot to get away from a wall.
    const rotation = speed < 0.01 || (!fraction && !v) ? this.steer * dt * 2.2 : delta * fraction;
    this.heading += rotation;
    p.yaw += rotation;
    this.lookDelay = Math.max(0, this.lookDelay - dt);
    if (!this.lookDelay && this.velocity > 0) {
      p.yaw += angleDelta(p.yaw, this.heading) * -Math.expm1(-dt * Math.min(4, speed * 1.7));
    }
    this.lean = settle(this.lean, Math.atan((this.velocity * yawRate) / 9.81), dt, 8);
    this.grade = settle(this.grade, ds > 0.001 ? clamp((p.ground - ground) / ds, -0.24, 0.24) : 0, dt, 6);
    this.wheel = (this.wheel + ds / wheelRadius) % TAU;
    this.pedalling = !slowing && throttle > 0.06 && this.velocity > 0 && v <= target;
    if (this.pedalling) this.crank = (this.crank + ds / (wheelRadius * 2.6)) % TAU;
  }
}
