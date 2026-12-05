// Génère une courte boucle de piano doux SYNTHÉTIQUE (aucun droit d'auteur, domaine public / CC0).
// C'est un morceau de TEST : remplace-le par ta propre musique dans assets/music/.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const SR = 44100, DUR = 80, BPM = 66;
const buf = new Float32Array(SR * DUR);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function note(t, m, len, vel) {
  const f = hz(m), n = Math.floor(len * SR), s = Math.floor(t * SR);
  for (let i = 0; i < n && s + i < buf.length; i++) {
    const x = i / SR;
    const env = Math.min(1, x / 0.008) * Math.exp(-x * 1.6);
    const v = Math.sin(2 * Math.PI * f * x) + 0.45 * Math.sin(4 * Math.PI * f * x) * Math.exp(-x * 3) + 0.2 * Math.sin(6 * Math.PI * f * x) * Math.exp(-x * 5);
    buf[s + i] += v * env * vel;
  }
}
const chords = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]; // Am F C G
const beat = 60 / BPM;
let t = 0, bar = 0;
while (t < DUR - 4) {
  const c = chords[bar % 4];
  note(t, c[0] - 12, 3.5, 0.16); // basse
  [0, 1, 2, 3, 2, 1, 2, 3].forEach((k, j) => note(t + j * beat * 0.5, c[k] + 12, 2.2, 0.09 + (j % 2 ? 0 : 0.03)));
  if (bar % 4 === 3) note(t + beat * 2, c[3] + 24, 2.5, 0.05);
  t += beat * 4; bar++;
}
let peak = 1; for (const v of buf) peak = Math.max(peak, Math.abs(v));
const pcm = Buffer.alloc(buf.length * 2);
buf.forEach((v, i) => pcm.writeInt16LE(Math.round((v / peak) * 0.8 * 32767), i * 2));
const hdr = Buffer.alloc(44);
hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVEfmt ', 8); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22);
hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
fs.mkdirSync('assets/music', { recursive: true });
fs.writeFileSync('assets/music/.tmp_piano.wav', Buffer.concat([hdr, pcm]));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'assets/music/.tmp_piano.wav', '-af', 'aecho=0.8:0.6:60|120:0.35|0.2,lowpass=f=5000,afade=t=out:st=76:d=4', '-b:a', '160k', 'assets/music/test_piano.mp3']);
console.log('assets/music/test_piano.mp3 généré');
