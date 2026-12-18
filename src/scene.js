import { Model } from './mesh.js';
import { landscape, water, axisGarden } from './terrain.js';
import { buildings } from './buildings.js';
import { entrances } from './gates.js';
import { sports } from './sports.js';
import { plants } from './plants.js';
import { details } from './site-details.js';
import { replaceBuildings } from './edits.js';

export function createCampus(overrides) {
  const model = new Model();
  for (const emit of [landscape, water, buildings, entrances, sports, axisGarden, plants, details])
    emit(model);
  replaceBuildings(model, overrides);
  return model;
}
