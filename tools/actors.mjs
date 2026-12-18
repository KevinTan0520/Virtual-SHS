// Bake the browser's joint solver to portable GLB animation tracks. No textures or DOM.
import { writeFileSync } from 'node:fs';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { AnimationClip, MeshStandardMaterial, QuaternionKeyframeTrack, VectorKeyframeTrack } from 'three';
import { createCharacter } from '../src/character.js';
import { Motion } from '../src/movement.js';
import { TAU } from '../src/geo.js';

// GLTFExporter uses the browser FileReader API even for binary buffers.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};

export async function exportActors() {
  for (const cycling of [false, true]) {
    const { root, pose } = createCharacter();
    const state = new Motion();
    const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
    const channels = [];
    pose(state, cycling);
    if (!cycling) root.remove(root.getObjectByName('通勤车'));
    root.traverse((node) => {
      if (node.isMesh) node.material = material;
      if (node === root || node.isMesh || node.name === '转向轴')
        for (const key of ['position', 'quaternion', 'scale']) channels.push({ node, key, values: [] });
    });
    const frames = cycling ? 180 : 32;
    const times = [];
    for (let i = 0; i <= frames; i++) {
      const t = i / frames,
        a = TAU * t;
      times.push(t * (cycling ? 5 : 1));
      state.stride = 1;
      state.step = a;
      // Five pedal revolutions and thirteen wheel revolutions close the loop.
      state.crank = 5 * a;
      state.wheel = 13 * a;
      state.steer = 0.105 * Math.sin(a);
      state.lean = 0.13 * Math.sin(a);
      pose(state, cycling);
      for (const { node, key, values } of channels) values.push(...node[key].toArray());
    }
    const tracks = [];
    for (const { node, key, values } of channels) {
      const size = key === 'quaternion' ? 4 : 3;
      if (!values.some((v, i) => Math.abs(v - values[i % size]) > 1e-6)) continue;
      const Track = key === 'quaternion' ? QuaternionKeyframeTrack : VectorKeyframeTrack;
      tracks.push(new Track(node.name + '.' + key, times, values));
    }
    const clip = new AnimationClip(cycling ? '骑行' : '步行', -1, tracks);
    pose(new Motion(), cycling);
    const buffer = await new GLTFExporter().parseAsync(root, { binary: true, trs: true, animations: [clip] });
    const filename = cycling ? 'Rider' : 'Student';
    writeFileSync(new URL('../model/' + filename + '.glb', import.meta.url), new Uint8Array(buffer));
    console.log(filename, buffer.byteLength, 'bytes,', tracks.length, 'tracks');
  }
}
