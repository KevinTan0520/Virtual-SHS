// A few flattened GDI+ contours turn back across themselves at the tips of
// a stroke. Earcut needs a simple ring. Resolve only the intersecting paths
// at authoring time so the browser need not load a polygon boolean library.
import { readFileSync, writeFileSync } from 'node:fs';
import clipping from 'polygon-clipping';
import { area } from '../src/geo.js';
import { triangulate } from '../src/mesh.js';

const file = new URL('../data/inscriptions.json', import.meta.url);
const glyphs = JSON.parse(readFileSync(file, 'utf8'));
function clean(ring) {
  if (!area(ring)) return [];
  const [points, indices] = triangulate(ring);
  let filled = 0;
  for (let i = 0; i < indices.length; i += 3)
    filled += area([points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]]);
  if (Math.abs(filled - Math.abs(area(ring))) < 0.01) return [ring];
  const hole = area(ring) < 0;
  return clipping
    .union([ring])
    .flat()
    .map((path) => {
      const vertices = path.slice(0, -1).map((p) => p.map((v) => Math.round(v * 1000) / 1000));
      return hole ? vertices.reverse() : vertices;
    });
}
for (const text of process.argv.slice(2)) glyphs[text] = glyphs[text].flatMap(clean);
writeFileSync(file, JSON.stringify(glyphs));
