import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BarsIcon} from './icons';
import {C, Caption, FONT, prog, easeOut, usePop} from './theme';

// générateur pseudo-aléatoire fixe (rendu reproductible)
const mulberry = (a: number) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const COLS = 7;
const ROWS = 120;
const LABELS = ['Site A', 'Site B', 'Ligne 3', 'Atelier', 'Dépôt', 'Siège', 'Agence', 'Zone N', 'Zone S', 'Projet'];
const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const rnd = mulberry(11);
type Cell = {t: string; err: boolean; bg: string; right: boolean};
const CELLS: Cell[] = Array.from({length: ROWS * COLS}, (_, i) => {
  const col = i % COLS;
  const r = rnd();
  const q = rnd();
  const bg = q < 0.07 ? '#FFF1B8' : q < 0.13 ? '#CFE8F5' : q < 0.17 ? '#F9D4D6' : '#FFFFFF';
  if (col > 0 && r < 0.085) return {t: r < 0.05 ? '#REF!' : '#DIV/0!', err: true, bg: C.red, right: false};
  if (col === 0) return {t: LABELS[Math.floor(rnd() * LABELS.length)], err: false, bg, right: false};
  if (r < 0.14) return {t: '', err: false, bg, right: true};
  const k = rnd();
  const t =
    k < 0.3 ? group(Math.floor(rnd() * 90000)) + ',' + String(Math.floor(rnd() * 99)).padStart(2, '0')
    : k < 0.55 ? String(Math.floor(rnd() * 99999))
    : k < 0.75 ? (rnd() * 40 - 12).toFixed(1).replace('.', ',') + ' %'
    : k < 0.9 ? (rnd() * 9).toFixed(3).replace('.', ',')
    : String(Math.floor(rnd() * 28) + 1).padStart(2, '0') + '/' + String(Math.floor(rnd() * 12) + 1).padStart(2, '0');
  return {t, err: false, bg, right: true};
});

const CW = 146;
const GUT = 58;
const RH = 56;

export const Scene1: React.FC<{noCaption?: boolean}> = ({noCaption}) => {
  const f = useCurrentFrame();
  const scroll = f * 38;
  const dx = Math.sin(f * 1.9) * 8 + Math.sin(f * 4.3) * 4;
  const dy = Math.cos(f * 2.3) * 7 + Math.sin(f * 5.1) * 3;
  const rot = Math.sin(f * 1.3) * 0.7;
  const blink = (Math.sin(f * 0.7) + 1) / 2;
  const badges = [
    {x: 90, y: 760, at: 10, rot: -7},
    {x: 520, y: 1040, at: 30, rot: 5},
    {x: 150, y: 1330, at: 44, rot: -4},
    {x: 560, y: 560, at: 20, rot: 6},
  ];
  return (
    <AbsoluteFill style={{background: '#fff', fontFamily: FONT, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080 + 60, transform: `translate(${dx - 30}px, ${dy - scroll}px) rotate(${rot}deg) scale(1.06)`, transformOrigin: '540px 960px'}}>
        {Array.from({length: ROWS}).map((_, r) => (
          <div key={r} style={{display: 'flex', height: RH}}>
            <div style={{width: GUT, background: C.grey, borderRight: '2px solid #B9C5CE', borderBottom: '2px solid #CBD5DC', color: '#5B7083', fontSize: 24, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{r + 1}</div>
            {Array.from({length: COLS}).map((__, c) => {
              const cell = CELLS[r * COLS + c];
              return (
                <div
                  key={c}
                  style={{
                    width: CW, background: cell.err ? `rgba(230,57,70,${0.82 + 0.18 * blink})` : cell.bg,
                    borderRight: '2px solid #D5DEE4', borderBottom: '2px solid #D5DEE4', boxSizing: 'border-box',
                    color: cell.err ? '#fff' : '#223645', fontWeight: cell.err ? 800 : 500, fontSize: 25,
                    display: 'flex', alignItems: 'center', justifyContent: cell.right ? 'flex-end' : 'flex-start',
                    padding: '0 10px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {cell.t}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {/* en-tête de colonnes fixe */}
      <div style={{position: 'absolute', left: 0, top: 0, display: 'flex', height: 60, background: C.grey, borderBottom: '3px solid #9FB0BC', width: '100%'}}>
        <div style={{width: GUT}} />
        {'ABCDEFG'.split('').map((l) => (
          <div key={l} style={{width: CW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 28, color: '#5B7083', borderRight: '2px solid #B9C5CE'}}>{l}</div>
        ))}
      </div>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(15,42,61,0.78) 0%, rgba(15,42,61,0.25) 35%, rgba(15,42,61,0.35) 70%, rgba(15,42,61,0.85) 100%)'}} />
      <AbsoluteFill style={{boxShadow: `inset 0 0 ${160 + 60 * blink}px rgba(230,57,70,${0.25 + 0.2 * blink})`}} />
      {badges.map((b, i) => (
        <Badge key={i} {...b} />
      ))}
      {!noCaption && <Caption lines={['J’ai déployé 20', 'applications Power BI']} icon={<BarsIcon />} />}
    </AbsoluteFill>
  );
};

const Badge: React.FC<{x: number; y: number; at: number; rot: number}> = ({x, y, at, rot}) => {
  const p = usePop(at, 8, 220);
  const f = useCurrentFrame();
  const out = 1 - prog(f, at + 30, at + 40, easeOut);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${p * (0.6 + 0.4 * out)})`, opacity: out, background: C.red, color: '#fff', fontWeight: 900, fontSize: 70, padding: '10px 34px', borderRadius: 20, boxShadow: '0 16px 40px rgba(0,0,0,0.4)', border: '5px solid #fff', letterSpacing: -1}}>
      #REF!
    </div>
  );
};
