import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const exe = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const out = path.resolve('../output/previews');
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const jobs = JSON.parse(process.argv[2]);
const common = {serveUrl, browserExecutable: exe, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'};
const main = await selectComposition({...common, id: 'Main'});
for (const [name, frame] of jobs) {
  if (name === 'cover') {
    const c = await selectComposition({...common, id: 'Cover'});
    await renderStill({...common, composition: c, output: path.resolve('../output/cover_dg_darija.png'), frame: 0});
  } else {
    await renderStill({...common, composition: main, output: `${out}/${name}.png`, frame});
  }
  console.log('ok', name);
}
