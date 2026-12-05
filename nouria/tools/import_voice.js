// Importe des voix générées ailleurs (ex. via le connecteur ElevenLabs) dans stories/<slug>/audio/
// Usage : node tools/import_voice.js <manifest.json>
// manifest : { "slug": "...", "scenes": { "0": { "url": "https://…mp3", "words": [["mot", début_s, fin_s], …] }, … } }
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { readJSON, writeJSON, storyPaths, audioDuration, sceneName } from '../src/lib/common.js';

const m = readJSON(process.argv[2]);
const sp = storyPaths(m.slug);
fs.mkdirSync(sp.audio, { recursive: true });
for (const [i, s] of Object.entries(m.scenes)) {
  const mp3 = path.join(sp.audio, sceneName(+i) + '.mp3');
  if (s.url && !fs.existsSync(mp3)) execFileSync('curl', ['-sf', '-m', '90', '-o', mp3, s.url]);
  writeJSON(path.join(sp.audio, sceneName(+i) + '.align.json'), {
    placeholder: false, source: 'elevenlabs-connector', duration: audioDuration(mp3),
    words: s.words.map(([w, a, b]) => ({ w: w.replace(/[\u064B-\u0652]/g, ''), s: a, e: b })), // sous-titres sans voyelles
  });
  console.log(`scène ${i} : ${audioDuration(mp3).toFixed(2)} s, ${s.words.length} mots`);
}
