// Optional mesh overrides from tools/export_buildings.py. Stored in campus coordinates.
// An edit can replace roof and facade geometry while retaining the original map footprint.
import edits from '../data/edits.json' with { type: 'json' };

function decode(text, Type) {
  const str = atob(text);
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = str.charCodeAt(i);
  return new Type(bytes.buffer);
}
export function replaceBuildings(model, patches = edits) {
  for (const [id, data] of Object.entries(patches)) {
    const mesh = model.parts.find((o) => o.layer === 'buildings' && o.id === id);
    if (!mesh) throw Error('Unknown campus building ID ' + id);
    const p = decode(data.position, Float32Array);
    const n = decode(data.normal, Float32Array);
    const c = decode(data.color, Float32Array);
    const m = decode(data.kind, Uint8Array);
    const i = decode(data.index, Uint32Array);
    if (
      data.version !== 1 ||
      !p.length ||
      p.length !== n.length ||
      p.length !== c.length ||
      p.length !== m.length * 3 ||
      !i.length ||
      i.length % 3 ||
      !i.every((k) => k < m.length) ||
      ![p, n, c].every((a) => a.every(Number.isFinite))
    )
      throw Error('Invalid mesh for ' + mesh.name);
    Object.assign(mesh, { p, n, c, m, i, edited: true });
  }
}
