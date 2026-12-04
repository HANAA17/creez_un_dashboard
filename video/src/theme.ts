export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const C = {
  navy: '#0F2A3D', navy2: '#16384F', navy3: '#1F5272', ink: '#0A1E2C',
  gray: '#5B6770', grayL: '#8A959C', grayXL: '#D5DBDF', paper: '#E8ECEE',
  red: '#E63946', teal: '#2EC4B6', white: '#FFFFFF',
};
// Zones de sécurité (px) : haut 150, bas 250, droite 140
export const SAFE = { top: 150, bottom: 250, right: 140, left: 70 };
export const CW = W - SAFE.right - SAFE.left; // 870 de large utile
export const CX = SAFE.left + CW / 2; // 505 : centre de la zone utile
export const FONT_AR = "'CairoAr','CairoLat','Noto Color Emoji',sans-serif";
export const FONT_UI = "'TajawalAr','CairoAr','CairoLat','Noto Color Emoji',sans-serif";
export const FONT_LAT = "'Inter','Noto Color Emoji',sans-serif";
// Scènes (en images, 30 fps) — total 810 = 27 s
export const SC = {
  s1: [0, 90], s2: [90, 210], s3: [210, 330], s4: [330, 420],
  s5: [420, 540], s6: [540, 630], s7: [630, 720], s8: [720, 810],
} as const;
export const TOTAL = 810;
// Version calée sur la voix off (durées de scènes ajustées à la parole) — total 837 images = 27,9 s
const D = [78, 114, 108, 81, 93, 75, 102, 186];
const st: number[] = []; D.reduce((a, d) => { st.push(a); return a + d; }, 0);
export const SCV = Object.fromEntries(D.map((d, i) => ['s' + (i + 1), [st[i], st[i] + d]])) as Record<string, readonly [number, number]>;
export const TOTAL_V = D.reduce((a, b) => a + b, 0);
export const WIPE_V = SCV.s5[0];
// Minutage du texte de la scène 8 (images locales) — version voix
export const S8_V = {a: 6, fadeA: 60, b: 68, btn: 105, pulse: 118, tap: 152};
