// Usage : node scripts/render.mjs previews | cover | video | guides
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, renderMedia, selectComposition} from '@remotion/renderer';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const out = path.resolve(root, '..', 'output');
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const mode = process.argv[2] ?? 'previews';
const chromiumOptions = {gl: 'swiftshader'};

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts')});
const common = {serveUrl, browserExecutable, chromiumOptions, logLevel: 'warn'};

// image représentative (fin d'animation) de chaque scène
const FRAMES = [
  ['scene1_20_applications', 80], ['scene2a_avant_chaos', 108 + 40], ['scene2b_avant_temps', 108 + 112],
  ['scene3_transformation', 234 + 98], ['scene4_ia', 342 + 78], ['scene5_cta', 432 + 170],
];

if (mode === 'previews' || mode === 'guides') {
  const dir = path.join(out, mode === 'guides' ? 'guides' : 'previews');
  fs.mkdirSync(dir, {recursive: true});
  const inputProps = {guides: mode === 'guides'};
  const comp = await selectComposition({...common, id: 'Reel', inputProps});
  for (const [name, frame] of FRAMES) {
    await renderStill({...common, composition: comp, inputProps, frame, output: path.join(dir, `${name}.png`)});
    console.log('ok', name);
  }
}
if (mode === 'cover') {
  const comp = await selectComposition({...common, id: 'Cover'});
  await renderStill({...common, composition: comp, frame: 0, output: path.join(out, 'cover.png')});
  console.log('ok cover');
}
if (mode === 'video') {
  const comp = await selectComposition({...common, id: 'Reel'});
  await renderMedia({
    ...common, composition: comp, codec: 'h264', crf: 17, pixelFormat: 'yuv420p', muted: true, concurrency: 4,
    outputLocation: path.join(out, 'video1_hana_databi.mp4'),
    onProgress: ({progress}) => { if (Math.round(progress * 100) % 10 === 0) process.stdout.write(`\r${Math.round(progress * 100)}%`); },
  });
  console.log('\nok video');
}
