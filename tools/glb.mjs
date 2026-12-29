import { writeFileSync } from 'node:fs';
import { M, guardHeights } from '../src/materials.js';
import { campus } from '../src/geo.js';
import { allPlaces } from '../src/places.js';
import { siteViews } from '../src/site-views.js';
import { Navigation } from '../src/navigation.js';

const groups = {
  terrain: '01 地形与道路',
  water: '02 水面',
  buildings: '03 建筑与校门',
  site: '04 桥亭与设施',
  sports: '05 运动场地',
  trees: '06 乔木',
  flora: '07 灌木与花坛',
};
const shading = new Map([
  [M.GLASS, 1],
  [M.MIRROR_GLASS, 1],
  [M.METAL, 2],
  [M.WATER, 3],
  [M.POOL, 3],
  [M.LEAF, 4],
  [M.GUARD, 5],
  [M.CURTAIN, 6],
  [M.STEEL, 2],
  [M.HEDGE, 4],
]);
const materials = [
  ['墙体与地面', 0.91, 0],
  ['窗玻璃', 0.25, 0.27],
  ['金属', 0.39, 0.54],
  ['水面', 0.22, 0.16],
  ['植被', 0.94, 0],
  ['渐变玻璃栏板', 0.28, 0.12, 0.63],
  ['通透玻璃幕墙', 0.16, 0.22, 0.55],
].map(([name, roughnessFactor, metallicFactor, alpha]) => ({
  name,
  pbrMetallicRoughness: {
    roughnessFactor,
    metallicFactor,
    ...(alpha ? { baseColorFactor: [1, 1, 1, alpha] } : {}),
  },
  ...(alpha ? { alphaMode: 'BLEND', doubleSided: true } : {}),
}));

function pad(n) {
  return (4 - (n % 4)) % 4;
}
function int(n) {
  const d = Buffer.alloc(4);
  d.writeUInt32LE(n);
  return d;
}
function chunk(id, b, fill) {
  const padBytes = Buffer.alloc(pad(b.length), fill);
  return Buffer.concat([int(b.length + padBytes.length), Buffer.from(id, 'ascii'), b, padBytes]);
}
function extrema(array) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < array.length; i++) {
    const k = i % 3;
    min[k] = Math.min(min[k], array[i]);
    max[k] = Math.max(max[k], array[i]);
  }
  return { min, max };
}
function rgba(part) {
  const rgb = part.c,
    heights = guardHeights(part);
  const colors = new Uint8Array((rgb.length / 3) * 4);
  for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) {
    for (let n = 0; n < 3; n++) colors[j + n] = Math.round(Math.min(1, rgb[i + n]) * 255);
    colors[j + 3] = heights?.[i / 3] ? 64 : 255;
  }
  return colors;
}

// Sharing one glTF mesh between repeated trees keeps objects editable without requiring extensions.
export function exportGLB(model, path) {
  const doc = {
    asset: {
      version: '2.0',
      generator: 'Virtual SHS · campus mesh builder',
      copyright:
        'Map geometry © OpenStreetMap contributors (ODbL 1.0) https://www.openstreetmap.org/copyright',
    },
    scene: 0,
    scenes: [{ name: '上海市上海中学 · 徐汇校区', nodes: [] }],
    nodes: [],
    meshes: [],
    accessors: [],
    bufferViews: [],
    buffers: [],
    materials,
    extras: {
      unit: 'metre',
      originWGS84: campus.origin,
      rotationDegrees: campus.rotation,
      note: 'Unofficial exterior study. Local +Y is up, +Z toward the South Gate. Heights are approximate.',
    },
  };
  const navigation = new Navigation(model);
  doc.extras.siteViews = siteViews.map(({ id, name, eye, look, fov }) => ({ id, name, eye, look, fov }));
  doc.extras.views = allPlaces.map((d) => {
    const { x, y, z, fov } = navigation.stationPose(d, 'orbit');
    return { id: d.id, name: d.name, eye: [x, y, z], look: d.look, fov };
  });
  const bin = [],
    parents = {};
  let bytes = 0;
  const addNode = (obj) => doc.nodes.push(obj) - 1;
  for (const [id, name] of Object.entries(groups)) {
    const node = { name, children: [] };
    parents[id] = node;
    doc.scenes[0].nodes.push(addNode(node));
  }
  function accessor(data, count, type, componentType, extra = {}) {
    const raw = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
    const view = {
      buffer: 0,
      byteOffset: bytes,
      byteLength: raw.length,
      target: type === 'SCALAR' ? 34963 : 34962,
    };
    const bufferView = doc.bufferViews.push(view) - 1;
    const padding = Buffer.alloc(pad(raw.length));
    bin.push(raw, padding);
    bytes += raw.length + padding.length;
    return doc.accessors.push({ bufferView, componentType, count, type, ...extra }) - 1;
  }
  function makeMesh(d) {
    const vertices = d.p.length / 3;
    const attributes = {
      POSITION: accessor(d.p, vertices, 'VEC3', 5126, extrema(d.p)),
      NORMAL: accessor(d.n, vertices, 'VEC3', 5126),
      COLOR_0: accessor(rgba(d), vertices, 'VEC4', 5121, { normalized: true }),
    };
    const batches = materials.map(() => []);
    for (let j = 0; j < d.i.length; j += 3) {
      const index = shading.get(d.m[d.i[j]]) ?? 0;
      batches[index].push(d.i[j], d.i[j + 1], d.i[j + 2]);
    }
    const primitives = [];
    for (const [material, batch] of batches.entries()) {
      if (!batch.length) continue;
      const indices = new d.i.constructor(batch);
      primitives.push({
        attributes,
        material,
        indices: accessor(indices, batch.length, 'SCALAR', indices.BYTES_PER_ELEMENT === 4 ? 5125 : 5123),
      });
    }
    return doc.meshes.push({ name: d.name, primitives }) - 1;
  }
  for (const d of [...model.parts, ...model.instances]) {
    if (!(d.layer in parents)) continue;
    const mesh = makeMesh(d);
    const branch = parents[d.layer].children;
    if (d.transforms) {
      const children = d.transforms.map(([x, y, z, a, sx, sy, sz], i) =>
        addNode({
          name: d.name + ' · ' + (i + 1),
          mesh,
          translation: [x, y, z],
          scale: [sx, sy, sz],
          rotation: [0, Math.sin(-a / 2), 0, Math.cos(-a / 2)],
        }),
      );
      branch.push(addNode({ name: d.name, children }));
    } else {
      const extras = { id: d.id };
      if (d.sourceId) extras.osm = (d.sourceId < 0 ? 'relation/' : 'way/') + Math.abs(d.sourceId);
      branch.push(addNode({ name: d.name, mesh, extras }));
    }
  }
  doc.buffers.push({ byteLength: bytes });
  const header = chunk('JSON', Buffer.from(JSON.stringify(doc)), 32);
  const body = chunk('BIN\0', Buffer.concat(bin), 0);
  const glb = Buffer.concat([
    Buffer.from('glTF'),
    int(2),
    int(12 + header.length + body.length),
    header,
    body,
  ]);
  writeFileSync(path, glb);
  return { meshes: doc.meshes.length, nodes: doc.nodes.length, bytes: glb.byteLength };
}
