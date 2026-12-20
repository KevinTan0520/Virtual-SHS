import { C, stone, metal, glass, tint } from './materials.js';
import { rect } from './geo.js';
import { bay } from './exterior.js';
import { courtWing } from './gym-court.js';
import { southWing } from './gym-front.js';

const wall = stone(0xf0e8dc),
  pier = stone(0xd89b6e),
  shadow = stone(0xac7450);
const joint = 0xbfb7ac,
  coping = metal(0xd9d6cd),
  frame = metal(0x364147);
const hall = rect(-313.15, -77.45, -275.84, -39.05);
const width = 37.31,
  length = 38.4;
const eave = 16.32;

// Court and track photos after the west campus work show apricot ribs on
// the high hall. The two end parapets stand proud of the long-side coping.
function endWall(g, south) {
  const h = 17.35;
  g.box(wall, 0, 0.04, -0.13, width, h, 0.51);
  g.box(coping, 0, h, -0.11, width + 0.15, 0.145, 0.62);
  for (const y of [0.36, 3.25, 6.19, 9.13, 12.07, 15.01]) g.panel(joint, 0, y, 0.131, width, 0.043);
  g.box(0x928780, 0, 0.06, 0.14, width, 0.37, 0.13);
  for (let j = -2; j <= 2; j++) {
    const u = (j * (width - 0.39)) / 4;
    g.box(pier, u, 0.27, 0.15, 0.464, h - 0.27, 0.32);
    if (Math.abs(j) !== 2) {
      const side = j > 0 ? -1 : 1;
      g.post(coping, u + 0.31 * side, 0.31, 0.205, 0.076, 15.98, 8);
      for (const y of [1.2, 4.3, 7.4, 10.5, 13.6, 16.1])
        g.post(0x898782, u + 0.31 * side, y, 0.205, 0.091, 0.084, 8);
    }
  }
  if (!south) return;
  // The access ladder is set to one side of the screen, visible above the apron.
  for (const s of [-1, 1]) {
    const u = 10.58 + s * 0.36;
    g.post(frame, u, 9.1, 0.59, 0.031, 9.1, 7);
    for (let y = 9.8; y < 17; y += 1.64) g.box(frame, u, y, 0.36, 0.047, 0.068, 0.49);
  }
  for (let i = 0; i < 29; i++) g.box(frame, 10.58, 9.38 + i * 0.302, 0.59, 0.71, 0.033, 0.05);
  for (let i = 0; i < 8; i++) {
    const y = 11.7 + 0.92 * i;
    const p = (k) => [
      10.58 + 0.46 * Math.cos((k * Math.PI) / 8),
      y,
      0.59 + 0.75 * Math.sin((k * Math.PI) / 8),
    ];
    for (let k = 0; k < 8; k++) g.beam(frame, p(k), p(k + 1), 0.021, 5);
    if (!i) for (const k of [1, 3, 5, 7]) g.post(frame, p(k)[0], y, p(k)[2], 0.016, 6.44, 5);
  }
}

function longWall(g, track) {
  const pitch = 4.62,
    step = 4.95;
  const ash = track ? pier : stone(0xc7c3b9);
  const division = track ? shadow : 0x949692;
  g.box(0x918982, 0, 0.05, 0.19, length, 0.46, 0.15);
  g.box(wall, 0, 0.5, 0.105, length, 3.47, 0.2);
  for (const s of [-1, 1]) {
    const w = length / 2 - 3 * pitch;
    g.box(wall, (s * (length - w)) / 2, 3.97, 0.106, w, 9.9, 0.198);
    g.box(ash, s * (length / 2 - 0.09), 0.05, 0.115, 0.372, 16.31, 0.448);
    for (const y of [4.81, 7.32, 9.69, 12.14]) g.panel(joint, (s * (length - w)) / 2, y, 0.212, w, 0.034);
  }
  for (let i = -3; i < 3; i++) {
    const x = (i + 0.5) * pitch;
    for (const j of [0, 1]) {
      // The central six bays on the west side have four lights on both registers.
      const h = !track && j ? 3.51 : 3.91;
      bay(g, x, 3.97 + j * step, 0.015, pitch, step, pitch - 0.45, h, 0.4, wall, {
        frame,
        pane: glass(track ? 0x55687a : 0x425a68),
        rows: [0.24, 0.77, 1],
        cols: 4,
        depth: 0.19,
        bar: 0.083,
        seed: i + 4 + j,
        stoneSill: false,
        solid: true,
      });
    }
  }
  for (const y of [4.23, 8.99, 13.31]) g.box(wall, 0, y, 0.183, length - 0.21, 0.11, 0.19);
  if (track) g.box(wall, 0, 13.87, 0.105, length, 2.09, 0.2);
  else {
    for (let i = -3; i < 3; i++)
      bay(g, (i + 0.5) * pitch, 13.87, 0.018, pitch, 2.09, pitch - 0.57, 1.333, 0.189, wall, {
        frame,
        pane: glass(0x43575f),
        rows: [1],
        cols: 4,
        bar: 0.072,
        depth: 0.187,
        stoneSill: false,
      });
    for (const s of [-1, 1]) g.box(wall, s * 16.53, 13.87, 0.105, 5.34, 2.09, 0.2);
  }
  g.box(coping, 0, 15.84, 0.19, length + 0.1, 0.89, 0.45);
  for (const y of track ? [1.77, 3.64, 14.86] : [1.77, 3.64]) g.panel(joint, 0, y, 0.212, length, 0.036);
  for (let i = -2; i <= 2; i++) {
    const u = i * pitch;
    g.box(division, u, 0.32, 0.27, 0.78, 15.52, 0.17);
    for (const s of [-1, 1]) g.box(ash, u + s * 0.28, 0.1, 0.457, 0.389, 15.77, 0.595);
    g.box(ash, u, 0.26, 0.361, 0.25, 12.04, 0.31);
    for (const y of [12.63, 13.18]) g.box(ash, u, y, 0.56, 0.24, 0.169, 0.26);
  }
}

function highHall(g, model) {
  model.solid(hall);
  g.prism(wall, hall, 0, eave, [], metal(0x444954));
  for (const s of [-1, 1]) {
    g.frame(-294.495, -58.25 + (s * length) / 2, s > 0 ? 0 : Math.PI, () => endWall(g, s > 0));
    g.frame(-294.495 + (s * width) / 2, -58.25, (-s * Math.PI) / 2, () => longWall(g, s < 0));
    model.solid(rect(-313.15, -58.25 + s * 19.2 - 0.3, -275.84, -58.25 + s * 19.2 + 0.3));
  }
  model.solid(rect(-313.37, -77.43, -313.15, -39.06));
  for (let i = -2; i <= 2; i++) {
    const z = -58.25 + 4.62 * i;
    model.solid(rect(-313.92, z - 0.47, -313.15, z + 0.47));
  }
  const span = width / 4;
  for (let i = 0; i < 4; i++) {
    const x = -313.15 + (i + 0.5) * span;
    g.box(tint(metal(0x393e49), i % 2 ? 1.05 : 0.98), x, eave, -58.25, span, 0.195, 38.17);
    for (let j = -5; j <= 5; j++) g.box(0x4e535c, x + j * 0.829, eave + 0.195, -58.25, 0.032, 0.046, 37.91);
    if (i) {
      g.box(0x747a80, x - span / 2, eave + 0.195, -58.25, 0.164, 0.109, 38.05);
      for (let k = -4; k <= 4; k++)
        g.box(0x94989c, x - span / 2, eave + 0.299, -58.25 + k * 4.2, 0.23, 0.041, 0.155);
    }
  }
}

export function gym(g, d, model) {
  highHall(g, model);
  courtWing(g, model, wall, pier);
  southWing(g, model, wall, pier);
}
