import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { cfg, p, die, sceneName, readJSON, writeJSON } from './lib/common.js';
import { voiceFiles } from './voice.js';
import { imgFile } from './images.js';

function pickMusic() {
  const dir = p('assets', 'music');
  const f = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => /\.(mp3|wav|m4a|ogg)$/i.test(x)).sort() : [];
  return f.length ? path.join(dir, f[0]) : null;
}

function browserPath() {
  if (process.env.REMOTION_BROWSER) return process.env.REMOTION_BROWSER;
  return fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
}

function buildCues(words, perCue, fps, lead) {
  const cues = [];
  for (let k = 0; k < words.length; k += perCue) {
    const g = words.slice(k, k + perCue);
    cues.push({ text: g.map((w) => w.w).join(' '), from: Math.round((lead + g[0].s) * fps), to: Math.round((lead + g[g.length - 1].e) * fps) });
  }
  cues.forEach((c, i) => { // pas de trou : un sous-titre reste jusqu'au suivant (si l'écart est < 0,35 s) ; durée min 0,4 s
    const next = cues[i + 1];
    if (next && next.from - c.to < 0.35 * fps) c.to = next.from;
    c.to = Math.max(c.to, c.from + Math.round(0.4 * fps));
  });
  return cues;
}

export function buildTimeline(story) {
  const v = cfg('video');
  const { script, sp } = story;
  const fps = v.fps;
  const speed = script.voice_speed ?? v.voiceSpeed ?? 1; // accélère la voix sans changer la hauteur (ffmpeg atempo)
  let start = 0;
  const scenes = script.scenes.map((s, i) => {
    const vf = voiceFiles(sp, i);
    if (!fs.existsSync(vf.mp3) || !fs.existsSync(imgFile(sp, i))) die(`Scène ${i} : voix ou image manquante. Lance d'abord « npm run make -- --story ${story.slug} ».`);
    const al0 = readJSON(vf.align);
    const al = { duration: al0.duration / speed, words: al0.words.map((w) => ({ ...w, s: w.s / speed, e: w.e / speed })) };
    const leadFrames = Math.round(v.leadInSec * fps);
    const durFrames = Math.ceil((v.leadInSec + al.duration + v.tailSec) * fps);
    const sc = {
      i, image: `images/${sceneName(i)}.png`, audio: `audio/${sceneName(i)}.mp3`,
      startFrame: start, durFrames, leadFrames, seconds: al.duration, speed,
      cues: buildCues(al.words, v.subtitleWordsPerCue, fps, v.leadInSec), nameFrom: null,
    };
    if (s.kind === 'explain') { // le nom anglais apparaît au moment où il est prononcé
      const tok = script.phenomenon.name.split(/\s+/)[0].toLowerCase();
      const w = al.words.find((x) => x.w.toLowerCase().replace(/[^a-z]/g, '').includes(tok));
      sc.nameFrom = Math.max(0, Math.round(((w ? w.s : 0.4) + v.leadInSec - 0.15) * fps));
    }
    start += durFrames;
    return sc;
  });
  const totalSec = start / fps;
  return { fps, width: v.width, height: v.height, fadeFrames: v.fadeFrames, zoom: [v.zoomFrom, v.zoomTo], totalFrames: start, totalSec, scenes,
    bloom: v.bloom !== false, phenomenon: script.phenomenon.name, signature: v.signature, musicVolume: v.musicVolume, subtitleBottom: v.subtitleBottomPx };
}

function preparePublic(story, tl, music) {
  const pub = path.join(story.sp.out, '.build', 'public');
  fs.rmSync(pub, { recursive: true, force: true });
  for (const d of ['images', 'audio', 'fonts']) fs.mkdirSync(path.join(pub, d), { recursive: true });
  for (const s of tl.scenes) {
    fs.copyFileSync(path.join(story.sp.dir, s.image), path.join(pub, s.image));
    const src = path.join(story.sp.dir, s.audio), dst = path.join(pub, s.audio);
    if (s.speed && s.speed !== 1) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-filter:a', `atempo=${s.speed}`, '-b:a', '192k', dst]);
    else fs.copyFileSync(src, dst);
  }
  const ff = p('node_modules', '@fontsource', 'cairo', 'files');
  fs.copyFileSync(path.join(ff, 'cairo-arabic-700-normal.woff2'), path.join(pub, 'fonts', 'cairo-arabic-700.woff2'));
  fs.copyFileSync(path.join(ff, 'cairo-latin-700-normal.woff2'), path.join(pub, 'fonts', 'cairo-latin-700.woff2'));
  if (music) { // musique normalisée (-16 LUFS) : le volume réglé dans config/video.json est alors le même pour tous les morceaux
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', music, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '160k', path.join(pub, 'music.mp3')]);
    tl.music = 'music.mp3';
  }
  return pub;
}

export async function montage(story, opts = {}) {
  const { script, sp, slug } = story;
  const v = cfg('video');
  const tl = buildTimeline(story);
  if (tl.totalSec < v.targetMinSec || tl.totalSec > v.targetMaxSec)
    console.warn(`  ⚠ durée ${tl.totalSec.toFixed(1)} s : hors de la cible ${v.targetMinSec}–${v.targetMaxSec} s`);
  // On relie les fichiers des scènes (audio/images) dans stories/<slug>/ : chemins relatifs "images/…" et "audio/…"
  const music = pickMusic();
  fs.mkdirSync(sp.out, { recursive: true });
  const pub = preparePublic(story, tl, music);
  writeJSON(path.join(sp.out, '.build', 'timeline.json'), tl);

  console.log('  bundle Remotion…');
  const serveUrl = await bundle({ entryPoint: p('src', 'remotion', 'index.jsx'), publicDir: pub });
  const browserExecutable = browserPath();
  const common = { serveUrl, browserExecutable, chromiumOptions: { gl: 'swangle', disableWebSecurity: false }, logLevel: 'error' };

  if (!opts.skipVideo) {
  console.log(`  rendu vidéo (${tl.totalFrames} images, ${tl.totalSec.toFixed(1)} s)…`);
  const comp = await selectComposition({ ...common, id: 'Video', inputProps: tl });
  let last = -1;
  await renderMedia({
    ...common, composition: comp, inputProps: tl, codec: 'h264', pixelFormat: 'yuv420p', crf: 18, audioBitrate: '192k',
    outputLocation: path.join(sp.out, '.build', 'raw.mp4'), concurrency: Math.max(1, (await import('node:os')).cpus().length),
    ...(opts.frameRange ? { frameRange: opts.frameRange } : {}),
    onProgress: ({ progress }) => { const pc = Math.floor(progress * 10); if (pc !== last) { last = pc; process.stdout.write(`  ${pc * 10}%\r`); } },
  });
  // passe finale : yuv420p (compatibilité Instagram/TikTok), moov au début du fichier
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(sp.out, '.build', 'raw.mp4'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
    '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'copy', '-movflags', '+faststart', path.join(sp.out, 'video.mp4')]);
  console.log('  vidéo : output/' + slug + '/video.mp4        ');
  }

  // couverture : scène la plus forte + accroche en gros (ajoutée ici, pas par l'IA)
  const cs = script.cover_scene ?? 0;
  const props = { image: tl.scenes[cs].image, hook: script.scenes[0].narration.replace(/[.…]+$/, ''), signature: v.signature };
  const cc = await selectComposition({ ...common, id: 'Cover', inputProps: props });
  await renderStill({ ...common, composition: cc, inputProps: props, output: path.join(sp.out, 'cover.jpg'), imageFormat: 'jpeg', jpegQuality: 92 });
  console.log('  couverture : output/' + slug + '/cover.jpg');

  fs.writeFileSync(path.join(sp.out, 'caption.txt'), `${script.caption}\n\n${(script.hashtags || []).join(' ')}\n`);
  console.log('  légende : output/' + slug + '/caption.txt');
  return tl;
}
