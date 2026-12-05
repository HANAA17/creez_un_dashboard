import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { cfg, requireKey, fetchJSON, audioDuration, sceneName, writeJSON } from './lib/common.js';

const CHARS_PER_SEC = 14; // estimation darija parlée (placeholder + dry-run)

export const voiceFiles = (sp, i) => ({
  mp3: path.join(sp.audio, sceneName(i) + '.mp3'),
  align: path.join(sp.audio, sceneName(i) + '.align.json'),
});

// Transforme l'alignement caractère par caractère en mots {w, s, e}
export function wordsFromAlignment(al) {
  const words = [];
  let cur = null;
  al.characters.forEach((ch, k) => {
    const s = al.character_start_times_seconds[k];
    const e = al.character_end_times_seconds[k];
    if (/\s/.test(ch)) { if (cur) { words.push(cur); cur = null; } return; }
    if (!cur) cur = { w: '', s, e };
    cur.w += ch; cur.e = e;
  });
  if (cur) words.push(cur);
  return words;
}

function placeholderVoice(narration, mp3) {
  const dur = Math.max(1.5, narration.length / CHARS_PER_SEC);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `sine=frequency=196:duration=${dur.toFixed(2)}`,
    '-af', 'volume=0.03,afade=t=in:d=0.1,afade=t=out:st=' + (dur - 0.2).toFixed(2) + ':d=0.2', '-ar', '44100', '-b:a', '128k', mp3]);
  const toks = narration.split(/\s+/).filter(Boolean);
  const total = toks.reduce((s, t) => s + t.length + 1, 0);
  let t = 0;
  return toks.map((w) => { const d = ((w.length + 1) / total) * dur; const o = { w, s: t, e: t + d }; t += d; return o; });
}

async function elevenLabs(narration, voice) {
  const key = requireKey('ELEVENLABS_API_KEY');
  const models = [voice.model_id, ...(voice.fallback_models || [])];
  let lastErr;
  for (const model of models) {
    try {
      const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice.voice_id}/with-timestamps?output_format=${voice.output_format}`;
      const body = { text: narration, model_id: model, voice_settings: voice.voice_settings };
      if (voice.language_code) body.language_code = voice.language_code;
      const r = await fetchJSON(url, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body) });
      return { model, audio: Buffer.from(r.audio_base64, 'base64'), alignment: r.alignment || r.normalized_alignment };
    } catch (e) {
      lastErr = e;
      if (![400, 404, 422].includes(e.status)) throw e;
      console.warn(`  ⚠ modèle ${model} refusé (${e.status}) — essai du suivant…`);
    }
  }
  throw lastErr;
}

// Texte envoyé à la voix : tts_text (si présent) sinon narration, + dictionnaire config/pronunciation.json.
// Les sous-titres gardent toujours l'écriture normale de "narration".
export function ttsText(scene) {
  let t = scene.tts_text || scene.narration;
  const f = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'config', 'pronunciation.json');
  if (fs.existsSync(f)) for (const [from, to] of Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')).replace || {})) t = t.split(from).join(to);
  return t;
}

export async function makeVoice(story, i, { placeholder, force }) {
  const { sp, script } = story;
  const f = voiceFiles(sp, i);
  fs.mkdirSync(sp.audio, { recursive: true });
  if (!force && fs.existsSync(f.mp3) && fs.existsSync(f.align)) return 'existant';
  const narration = ttsText(script.scenes[i]);
  let words, tag = 'ElevenLabs';
  if (placeholder) { words = placeholderVoice(narration, f.mp3); tag = 'placeholder'; }
  else {
    const r = await elevenLabs(narration, cfg('voice'));
    fs.writeFileSync(f.mp3, r.audio);
    words = wordsFromAlignment(r.alignment);
    tag = `ElevenLabs (${r.model})`;
  }
  writeJSON(f.align, { placeholder: !!placeholder, duration: audioDuration(f.mp3), words });
  return tag;
}
