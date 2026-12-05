import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { cfg, text, p, requireKey, fetchJSON, sceneName, die } from './lib/common.js';

const API = 'https://generativelanguage.googleapis.com/v1beta';
export const imgFile = (sp, i) => path.join(sp.images, sceneName(i) + '.png');
export const portraitFile = (sp, id) => path.join(sp.chars, id + '.png');
export const NOURIA_SHEET = p('assets', 'character', 'nouria_sheet.png');

// Personnages (hors Nouria) qui reçoivent un portrait de référence : présents dans 2 scènes ou plus
export function portraitIds(script) {
  const count = {};
  script.scenes.forEach((s) => (s.characters || []).forEach((c) => { if (c !== 'nouria') count[c] = (count[c] || 0) + 1; }));
  return Object.keys(count).filter((c) => count[c] >= 2 && script.characters.some((x) => x.id === c));
}

// Construit le prompt final : style (une seule source) + descriptions FIXES mot pour mot + action de la scène
export function buildPrompt(script, i) {
  const s = script.scenes[i];
  const style = text('style.txt');
  const parts = [style];
  for (const id of s.characters || []) {
    if (id === 'nouria') parts.push('CHARACTER (keep exactly as in the reference sheet): ' + text('nouria.txt'));
    else {
      const c = script.characters.find((x) => x.id === id);
      if (!c) die(`Scène ${i} : personnage inconnu « ${id} » (absent de "characters" dans script.json)`);
      parts.push(`CHARACTER (keep consistent with the attached reference portrait if provided): ${c.description}`);
    }
  }
  parts.push('SCENE: ' + s.image_prompt);
  return parts.join('\n\n');
}

function refsFor(story, i) {
  const { script, sp } = story;
  const refs = [];
  for (const id of script.scenes[i].characters || []) {
    if (id === 'nouria') {
      if (!fs.existsSync(NOURIA_SHEET)) die('assets/character/nouria_sheet.png est introuvable. Dépose la feuille de référence de Nouria à cet endroit (ou utilise --placeholder-images).');
      refs.push(NOURIA_SHEET);
    } else if (fs.existsSync(portraitFile(sp, id))) refs.push(portraitFile(sp, id));
  }
  return refs;
}

const b64 = (f) => fs.readFileSync(f).toString('base64');
const mime = (f) => (f.endsWith('.jpg') ? 'image/jpeg' : 'image/png');

function requestBody(prompt, refs, withSize) {
  const im = cfg('models').image;
  const parts = refs.map((f) => ({ inline_data: { mime_type: mime(f), data: b64(f) } }));
  parts.push({ text: prompt });
  const imageConfig = { aspectRatio: im.aspectRatio }; // 9:16 passé dans le PARAMÈTRE de l'API
  if (withSize && im.imageSize) imageConfig.imageSize = im.imageSize;
  return { contents: [{ parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig } };
}

function extract(resp) {
  const parts = resp?.candidates?.[0]?.content?.parts || [];
  const part = parts.find((x) => (x.inlineData || x.inline_data));
  const d = part && (part.inlineData || part.inline_data);
  if (!d) {
    const why = resp?.candidates?.[0]?.finishReason || resp?.promptFeedback?.blockReason || 'aucune image renvoyée';
    throw Object.assign(new Error('Pas d\'image : ' + why), { status: 0 });
  }
  return Buffer.from(d.data, 'base64');
}

async function generateOne(prompt, refs) {
  const key = requireKey('GEMINI_API_KEY');
  const im = cfg('models').image;
  const models = [im.model, ...(im.fallbacks || [])];
  let last;
  for (const model of models) {
    for (const withSize of [true, false]) {
      try {
        const r = await fetchJSON(`${API}/models/${model}:generateContent`, {
          method: 'POST', headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
          body: JSON.stringify(requestBody(prompt, refs, withSize)),
        });
        return extract(r);
      } catch (e) {
        last = e;
        if (![0, 400, 404].includes(e.status)) throw e;
        if (e.status === 0) throw e;
      }
    }
    console.warn(`  ⚠ modèle d'image ${model} indisponible — essai du suivant…`);
  }
  throw last;
}

async function save(buf, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(buf).png().toFile(file);
}

// ---------- Placeholder gratuit ----------
export async function placeholderImage(script, i, file) {
  const s = script.scenes[i];
  const W = 1080, H = 1920;
  const gx = [300, 780, 540, 220, 860][i % 5], gy = [620, 540, 760, 880, 700][i % 5];
  const nouria = (s.characters || []).includes('nouria');
  const label = `SCENE ${i}  ·  ${(s.characters || []).join(', ')}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffc766" stop-opacity="0.85"/><stop offset="1" stop-color="#ffc766" stop-opacity="0"/></radialGradient>
    <radialGradient id="b" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2f6bff" stop-opacity="0.6"/><stop offset="1" stop-color="#2f6bff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#000"/>
  <circle cx="${gx}" cy="${gy}" r="260" fill="url(#g)"/>
  <circle cx="${gx}" cy="${gy}" r="22" fill="#ffd9a0"/>
  <g fill="none" stroke="#cfcfcf" stroke-opacity="0.55" stroke-width="3">
    <rect x="90" y="760" width="900" height="520"/><path d="M90 1000H990M330 760V1280M700 760V1280"/>
    <path d="M0 1280H1080"/><path d="M180 1280L90 1500M900 1280L990 1500"/>
  </g>
  ${nouria ? `<circle cx="540" cy="860" r="300" fill="url(#b)"/><circle cx="540" cy="900" r="95" fill="#1f4fd8"/><path d="M455 840Q540 770 625 840" stroke="#e11d2e" stroke-width="12" fill="none"/>
  <circle cx="510" cy="900" r="6" fill="#0a0a30"/><circle cx="570" cy="900" r="6" fill="#0a0a30"/>
  <path d="M540 995V1300M540 1060L450 1200M540 1060L630 1200M470 1300L610 1300L640 1500L440 1500Z" stroke="#fff" stroke-width="4" fill="none"/>` : `<circle cx="540" cy="900" r="60" fill="none" stroke="#fff" stroke-width="4"/><path d="M540 960V1250M540 1020L470 1160M540 1020L610 1160M490 1250L590 1250" stroke="#fff" stroke-width="4" fill="none"/>`}
  <text x="540" y="140" font-family="DejaVu Sans, Arial, sans-serif" font-size="34" fill="#777" text-anchor="middle">PLACEHOLDER</text>
  <text x="540" y="1700" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" fill="#444" text-anchor="middle">${label}</text>
</svg>`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).png().toFile(file);
}

// ---------- Orchestration ----------
async function pool(items, n, fn) {
  const q = [...items];
  await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { while (q.length) await fn(q.shift()); }));
}

export async function makeImages(story, scenes, { placeholder, force, batch }) {
  const { script, sp } = story;
  fs.mkdirSync(sp.prompts, { recursive: true });
  scenes.forEach((i) => fs.writeFileSync(path.join(sp.prompts, sceneName(i) + '.txt'), buildPrompt(script, i)));

  if (placeholder) {
    for (const i of scenes) {
      if (!force && fs.existsSync(imgFile(sp, i))) { console.log(`  scène ${i} : image existante`); continue; }
      await placeholderImage(script, i, imgFile(sp, i)); console.log(`  scène ${i} : placeholder`);
    }
    return;
  }

  const todo = scenes.filter((i) => force || !fs.existsSync(imgFile(sp, i)));
  scenes.filter((i) => !todo.includes(i)).forEach((i) => console.log(`  scène ${i} : image existante`));
  if (!todo.length) return;

  // 1) portraits de référence des personnages récurrents
  for (const id of portraitIds(script)) {
    const f = portraitFile(sp, id);
    if (!force && fs.existsSync(f)) continue;
    const c = script.characters.find((x) => x.id === id);
    const prompt = `${text('style.txt')}\n\nCHARACTER REFERENCE PORTRAIT: full body, standing, front three-quarter view, centered on a plain deep black background, thin white and grey line art. ${c.description}`;
    process.stdout.write(`  portrait ${id}… `);
    await save(await generateOne(prompt, []), f); console.log('ok');
  }


  if (batch) return makeImagesBatch(story, todo);

  await pool(todo, cfg('models').image.concurrency || 2, async (i) => {
    const buf = await generateOne(buildPrompt(script, i), refsFor(story, i));
    await save(buf, imgFile(sp, i));
    console.log(`  scène ${i} : image générée`);
  });
}

// Mode batch Gemini (≈ -50 % de coût, résultat en quelques minutes à quelques heures). NON TESTÉ avec une vraie clé.
async function makeImagesBatch(story, todo) {
  const { script, sp } = story;
  const key = requireKey('GEMINI_API_KEY');
  const im = cfg('models').image;
  const requests = todo.map((i) => ({ request: requestBody(buildPrompt(script, i), refsFor(story, i), true), metadata: { key: String(i) } }));
  const size = JSON.stringify(requests).length;
  if (size > 18e6) die('Batch trop volumineux (> 18 Mo) : relance sans --batch.');
  const H = { 'x-goog-api-key': key, 'content-type': 'application/json' };
  const job = await fetchJSON(`${API}/models/${im.model}:batchGenerateContent`, {
    method: 'POST', headers: H,
    body: JSON.stringify({ batch: { display_name: `nouria-${story.slug}`, input_config: { requests: { requests } } } }),
  });
  console.log(`  batch envoyé : ${job.name} — attente (Ctrl+C possible : relance la même commande plus tard n'est PAS une reprise, garde ce nom)…`);
  for (;;) {
    await new Promise((r) => setTimeout(r, 20000));
    const st = await fetchJSON(`${API}/${job.name}`, { headers: H });
    const state = st.metadata?.state || st.state;
    process.stdout.write(`  état : ${state}\r`);
    if (/SUCCEEDED/.test(state)) {
      const res = st.response?.inlinedResponses?.inlinedResponses || st.response?.inlinedResponses || [];
      for (const r of res) {
        const i = parseInt(r.metadata?.key, 10);
        await save(extract(r.response), imgFile(sp, i)); console.log(`\n  scène ${i} : image reçue (batch)`);
      }
      return;
    }
    if (/FAILED|CANCELLED|EXPIRED/.test(state)) die('Le batch a échoué : ' + state);
  }
}
