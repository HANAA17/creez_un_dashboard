import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const p = (...a) => path.join(ROOT, ...a);

// Charge .env sans jamais afficher les clés
const envFile = p('.env');
if (fs.existsSync(envFile) && process.loadEnvFile) process.loadEnvFile(envFile);

export const readJSON = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
export const writeJSON = (f, o) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n');
};
export const cfg = (name) => readJSON(p('config', name + '.json'));
export const text = (name) => fs.readFileSync(p('config', name), 'utf8').trim();

export function storyPaths(slug) {
  const dir = p('stories', slug);
  return {
    dir,
    script: path.join(dir, 'script.json'),
    audio: path.join(dir, 'audio'),
    images: path.join(dir, 'images'),
    chars: path.join(dir, 'characters'),
    prompts: path.join(dir, 'prompts'),
    out: p('output', slug),
  };
}

export function loadStory(slug) {
  const sp = storyPaths(slug);
  if (!fs.existsSync(sp.script)) die(`Script introuvable : stories/${slug}/script.json`);
  return { slug, sp, script: readJSON(sp.script) };
}

export function die(msg) {
  console.error('\n✖ ' + msg + '\n');
  process.exit(1);
}

export function requireKey(name) {
  if (!process.env[name]) die(`La clé ${name} est absente. Ajoute-la dans le fichier .env (voir .env.example) ou comme secret de l'environnement.`);
  return process.env[name];
}

export function audioDuration(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
  return parseFloat(out);
}

export const sceneName = (i) => `scene_${String(i).padStart(2, '0')}`;

// Petit client JSON avec nouvelle tentative (429 / 5xx)
export async function fetchJSON(url, opts = {}, tries = 4) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, opts);
      if (r.ok) return await r.json();
      const body = await r.text();
      last = new Error(`HTTP ${r.status} ${url.split('?')[0]} : ${body.slice(0, 400)}`);
      last.status = r.status;
      if (r.status !== 429 && r.status < 500) throw last;
    } catch (e) {
      last = e;
      if (e.status && e.status !== 429 && e.status < 500) throw e;
    }
    await new Promise((res) => setTimeout(res, 1500 * 2 ** i));
  }
  throw last;
}

export function parseScenes(arg, n) {
  if (arg === undefined || arg === true) return null;
  return String(arg).split(',').map((x) => parseInt(x, 10)).filter((x) => x >= 0 && x < n);
}

// Estimation de coût (approximative, voir config/pricing.json)
export function estimate(script, { voiceScenes, imageScenes, portraits, batch }) {
  const pr = cfg('pricing');
  const im = cfg('models').image;
  const chars = voiceScenes.reduce((s, i) => s + script.scenes[i].narration.length, 0);
  const nImg = imageScenes.length + portraits;
  const unit = (pr.gemini_image_each[im.imageSize] ?? pr.gemini_image_each['1K']) * (batch ? pr.gemini_image_batch_discount : 1);
  const voice = (chars / 1000) * pr.elevenlabs_per_1000_chars;
  const images = nImg * unit;
  return { chars, nImg, voice, images, total: voice + images, currency: pr.currency };
}
