#!/usr/bin/env node
import fs from 'node:fs';
import { args } from './lib/args.js';
import { cfg, loadStory, die, estimate, parseScenes, writeJSON, requireKey, fetchJSON } from './lib/common.js';
import { validateScript } from './lib/validate.js';
import { newScript } from './new.js';
import { makeVoice, voiceFiles } from './voice.js';
import { makeImages, imgFile, portraitIds, portraitFile } from './images.js';
import { printScript } from './show.js';

const [cmd, ...rest] = process.argv.slice(2);
const a = args(rest);
const phVoice = a.placeholder || a['placeholder-voice'];
const phImg = a.placeholder || a['placeholder-images'];

function needStory() {
  if (!a.story) die('Précise l\'histoire : --story <slug>');
  return loadStory(a.story);
}

function checkScript(story) {
  const v = validateScript(story.script);
  if (v.errors.length) { v.errors.forEach((e) => console.error('✖ ' + e)); die('Le script contient des erreurs : corrige stories/' + story.slug + '/script.json'); }
  v.warnings.forEach((w) => console.warn('⚠ ' + w));
  return v;
}

function plan(story, { voiceScenes, imageScenes, force }) {
  const { sp, script } = story;
  const vs = voiceScenes.filter((i) => force || !fs.existsSync(voiceFiles(sp, i).mp3));
  const is = imageScenes.filter((i) => force || !fs.existsSync(imgFile(sp, i)));
  const pt = (phImg || !imageScenes.length) ? 0 : portraitIds(script).filter((id) => force || !fs.existsSync(portraitFile(sp, id))).length;
  const est = estimate(script, { voiceScenes: phVoice ? [] : vs, imageScenes: phImg ? [] : is, portraits: pt, batch: a.batch });
  return { vs, is, pt, est };
}

function printPlan(story, pl) {
  const n = story.script.scenes.length;
  console.log(`\nHistoire : ${story.slug} (${n} scènes, phénomène : ${story.script.phenomenon.name})`);
  console.log(`Voix   : ${pl.vs.length} fichier(s) à générer [${pl.vs.join(', ')}] — ${phVoice ? 'PLACEHOLDER (gratuit)' : pl.est.chars + ' caractères ElevenLabs'}`);
  console.log(`Images : ${pl.is.length} scène(s) [${pl.is.join(', ')}] + ${pl.pt} portrait(s) — ${phImg ? 'PLACEHOLDER (gratuit)' : 'Gemini ' + cfg('models').image.model + (a.batch ? ' (batch)' : '')}`);
  console.log(`Coût estimé : voix ≈ ${pl.est.voice.toFixed(2)} + images ≈ ${pl.est.images.toFixed(2)} = ${pl.est.total.toFixed(2)} ${pl.est.currency} (approximatif, voir config/pricing.json)`);
}

async function runVoices(story, scenes, force) {
  for (const i of scenes) { const r = await makeVoice(story, i, { placeholder: phVoice, force }); console.log(`  voix scène ${i} : ${r}`); }
}

async function main() {
  if (cmd === 'new') return newScript(a);

  if (cmd === 'validate') {
    const story = needStory();
    const v = checkScript(story);
    printScript(story.script, v);
    story.script.status = 'validated';
    writeJSON(story.sp.script, story.script);
    return console.log('\n✔ Script marqué comme validé. Lance : npm run make -- --story ' + story.slug);
  }

  if (cmd === 'make') {
    const story = needStory();
    checkScript(story);
    if (story.script.status !== 'validated' && !a.force) die(`Le script n'est pas validé. Relis-le puis : npm run validate -- --story ${story.slug}`);
    const all = story.script.scenes.map((_, i) => i);
    const pl = plan(story, { voiceScenes: all, imageScenes: all, force: false });
    printPlan(story, pl);
    if (a['dry-run']) return console.log('\n— DRY-RUN : aucune API appelée, rien généré —');
    console.log('\n▶ Voix'); await runVoices(story, all, false);
    console.log('\n▶ Images'); await makeImages(story, all, { placeholder: phImg, force: false, batch: a.batch });
    console.log('\n▶ Montage'); const { montage } = await import('./montage.js'); const tl = await montage(story, { skipVideo: a['skip-video'] });
    return console.log(`\n✔ Terminé : output/${story.slug}/video.mp4 (${tl.totalSec.toFixed(1)} s)`);
  }

  if (cmd === 'redo') {
    const story = needStory();
    checkScript(story);
    const n = story.script.scenes.length;
    const scenes = parseScenes(a.scene, n);
    if (!scenes?.length) die(`Précise --scene (0 à ${n - 1}).`);
    if (!['voice', 'image'].includes(a.part)) die('Précise --part voice ou --part image.');
    const pl = plan(story, { voiceScenes: a.part === 'voice' ? scenes : [], imageScenes: a.part === 'image' ? scenes : [], force: true });
    printPlan(story, pl);
    if (a['dry-run']) return console.log('\n— DRY-RUN : rien généré —');
    if (a.part === 'voice') await runVoices(story, scenes, true);
    else await makeImages(story, scenes, { placeholder: phImg, force: true, batch: a.batch });
    const { montage } = await import('./montage.js'); const tl = await montage(story);
    return console.log(`\n✔ Vidéo remontée : output/${story.slug}/video.mp4 (${tl.totalSec.toFixed(1)} s)`);
  }

  if (cmd === 'check') { // vérifie les clés et les noms de modèles (gratuit)
    const m = cfg('models'), v = cfg('voice');
    const gk = requireKey('GEMINI_API_KEY');
    const g = await fetchJSON('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': gk } });
    const names = g.models.map((x) => x.name.replace('models/', ''));
    for (const [label, name] of [['image', m.image.model], ['texte', m.text.model]]) console.log(`Gemini ${label} « ${name} » : ${names.includes(name) ? 'OK' : 'INTROUVABLE'}`);
    console.log('Modèles d\'image disponibles :', names.filter((x) => /image/.test(x)).join(', ') || '(aucun)');
    const ek = requireKey('ELEVENLABS_API_KEY');
    const e = await fetchJSON('https://api.elevenlabs.io/v1/models', { headers: { 'xi-api-key': ek } });
    const ar = e.filter((x) => x.can_do_text_to_speech && (x.languages || []).some((l) => /^ar/.test(l.language_id)));
    console.log(`ElevenLabs « ${v.model_id} » : ${e.some((x) => x.model_id === v.model_id) ? 'OK' : 'INTROUVABLE'}`);
    console.log('Modèles TTS gérant l\'arabe :', ar.map((x) => x.model_id).join(', '));
    return;
  }

  console.log('Commandes : new | validate | make | redo | check   (voir README.md)');
}

main().catch((e) => { console.error('\n✖ ' + (e.message || e)); process.exit(1); });
