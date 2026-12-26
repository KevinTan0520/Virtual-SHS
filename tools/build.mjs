import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { createCampus } from '../src/scene.js';
import { exportGLB } from './glb.mjs';
import { exportActors } from './actors.mjs';

const root = new URL('../', import.meta.url);
const fromRoot = (s) => fileURLToPath(new URL(s, root));
const read = (s) => readFileSync(fromRoot(s), 'utf8');
const args = process.argv.slice(2);

if (!args.includes('--model')) {
  const result = await build({
    entryPoints: [fromRoot('src/app.js')],
    platform: 'browser',
    target: 'es2022',
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    legalComments: 'inline',
  });
  const escapeText = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const notices = ['node_modules/three/LICENSE', 'node_modules/earcut/LICENSE', 'docs/NotoSerifSC-OFL.txt']
    .map(read)
    .join('\n\n');
  const app = result.outputFiles[0].text.replaceAll(/<\/script/gi, '<\\/script');
  const html = read('src/index.html')
    .replace('/*__STYLES__*/', () => read('src/style.css'))
    .replace('__PROJECT_LICENSE__', () => escapeText(read('LICENSE')))
    .replace('__NOTICES__', () => escapeText(notices))
    .replace('/*__APP__*/', () => app);
  writeFileSync(fromRoot('index.html'), html);
  console.log('index.html', Buffer.byteLength(html), 'bytes');
}
if (!args.includes('--web')) {
  mkdirSync(fromRoot('model'), { recursive: true });
  const model = createCampus();
  console.log('model/Virtual-SHS.glb', exportGLB(model, fromRoot('model/Virtual-SHS.glb')));
  await exportActors();
}
