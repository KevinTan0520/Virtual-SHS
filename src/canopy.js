import * as THREE from 'three';
import { random, TAU } from './geo.js';
import { M } from './materials.js';

// Mipmapped clusters of hand-generated twigs add a fine silhouette to the solid tree models.
// No billboarding: the leaves stay still when the camera moves.
export function leavesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d'),
    r = random(1963);
  function twig(u, v, ang, len, thickness, level) {
    const x = u + Math.cos(ang) * len,
      y = v + Math.sin(ang) * len;
    ctx.beginPath();
    ctx.lineWidth = thickness;
    ctx.moveTo(u, v);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#716b55';
    ctx.stroke();
    if (level) {
      for (const side of [-1, 0, 1]) {
        const a = ang + side * (0.43 + r() * 0.71);
        const f = side === 0 ? 0.89 : 0.38 + r() * 0.54;
        twig(u + (x - u) * f, v + (y - v) * f, a, len * (0.55 + r() * 0.28), thickness * 0.62, level - 1);
      }
    }
    if (level < 2) {
      for (let i = 0; i < 9; i++) {
        const a = r() * TAU,
          l = 5 + r() * 9,
          c = 139 + Math.floor(r() * 115);
        const b = x + (r() - 0.5) * 35,
          d = y + (r() - 0.5) * 35;
        ctx.fillStyle = 'rgb(' + c + ',' + c + ',' + Math.min(255, c + 3) + ')';
        ctx.beginPath();
        ctx.ellipse(b, d, l, l * (0.27 + r() * 0.37), a, 0, TAU);
        ctx.fill();
      }
    }
  }
  for (let i = 0; i < 8; i++) twig(128, 128, (TAU * i) / 8 + 0.28 * r(), 38 + r() * 9, 2.06, 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return texture;
}

export function leavesGeometry(d) {
  const p = [],
    c = [],
    n = [],
    uv = [],
    idx = [];
  const rnd = random(1631 + d.id.length * 7);
  const narrow = d.id.startsWith('redwood') || d.id.startsWith('cedar');
  const rate = narrow ? 0.135 : 0.129;
  const norm = new THREE.Vector3(),
    side = new THREE.Vector3(),
    up = new THREE.Vector3();
  for (let j = 0; j < d.m.length; j++) {
    if (d.m[j] !== M.LEAF || rnd() > rate) continue;
    const i = j * 3;
    const x = d.p[i],
      y = d.p[i + 1],
      z = d.p[i + 2];
    norm
      .set(
        d.n[i] + (rnd() - 0.5) * 1.35,
        d.n[i + 1] + (rnd() - 0.5) * 1.04,
        d.n[i + 2] + (rnd() - 0.5) * 1.35,
      )
      .normalize();
    side
      .crossVectors(norm, new THREE.Vector3(0.12, 1, 0.08))
      .normalize()
      .multiplyScalar((0.58 + rnd() * 0.54) * (narrow ? 0.49 : 0.85));
    up.crossVectors(norm, side)
      .normalize()
      .multiplyScalar(0.57 + rnd() * 0.38);
    const k = p.length / 3,
      light = 1.26 + rnd() * 0.74;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.push(x + side.x * a + up.x * b, y + side.y * a + up.y * b, z + side.z * a + up.z * b);
      c.push(d.c[i] * light, d.c[i + 1] * light, d.c[i + 2] * light);
      n.push(norm.x, norm.y, norm.z);
    }
    idx.push(k, k + 1, k + 2, k + 2, k + 3, k);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
  }
  const g = new THREE.BufferGeometry();
  for (const [k, data, size] of [
    ['position', p, 3],
    ['color', c, 3],
    ['normal', n, 3],
    ['uv', uv, 2],
  ]) {
    g.setAttribute(k, new THREE.Float32BufferAttribute(data, size));
  }
  g.setAttribute('surfaceID', new THREE.Uint8BufferAttribute(new Uint8Array(p.length / 3).fill(M.LEAF), 1));
  g.setIndex(idx);
  return g;
}
