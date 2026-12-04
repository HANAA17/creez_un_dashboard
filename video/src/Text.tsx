import React from 'react';
import {spring, useCurrentFrame, interpolate} from 'remotion';
import {C, CW, SAFE, FONT_AR, FONT_LAT, FPS} from './theme';

// Mots latins / chiffres : isolés (unicode-bidi: isolate), police Inter, restent à leur place
const LAT = /[+\-]?[A-Za-z0-9@](?:[A-Za-z0-9@._%,\-]*[A-Za-z0-9%])?(?: [A-Z][A-Za-z0-9%]*)*/g;
type Tok = {t: string; lat: boolean};

export const splitWords = (s: string): Tok[][] => {
  const words: Tok[][] = [];
  const push = (tok: Tok, spaceBefore: boolean) => {
    if (spaceBefore || words.length === 0) words.push([tok]);
    else words[words.length - 1].push(tok);
  };
  let last = 0;
  const arSeg = (seg: string, spaceBeforeFirst: boolean) => {
    const re = /(\s*)(\S+)/g;
    let m: RegExpExecArray | null;
    let first = true;
    while ((m = re.exec(seg))) {
      const sp = m[1].length > 0 || (first && spaceBeforeFirst);
      push({t: m[2], lat: false}, sp);
      first = false;
    }
  };
  for (const m of s.matchAll(LAT)) {
    const i = m.index!;
    if (i > last) arSeg(s.slice(last, i), false);
    const spBefore = i > 0 && /\s/.test(s[i - 1]) && (i === last ? true : true);
    push({t: m[0], lat: true}, spBefore);
    last = i + m[0].length;
  }
  if (last < s.length) arSeg(s.slice(last), false);
  return words;
};

// Rendu d'un texte mixte arabe/latin dans une ligne inline (sans animation)
export const Mixed: React.FC<{text: string; latWeight?: number; latScale?: number; style?: React.CSSProperties}> = ({text, latWeight = 800, latScale = 0.92, style}) => (
  <span style={{direction: 'rtl', ...style}}>
    {splitWords(text).map((w, i) => (
      <React.Fragment key={i}>
        {i > 0 && ' '}
        <span style={{whiteSpace: 'nowrap'}}>{w.map((tk, j) => <Tk key={j} tk={tk} latWeight={latWeight} latScale={latScale} />)}</span>
      </React.Fragment>
    ))}
  </span>
);

const isEmoji = (s: string) => /\p{Extended_Pictographic}/u.test(s);

const Tk: React.FC<{tk: Tok; latWeight: number; latScale: number}> = ({tk, latWeight, latScale}) =>
  tk.lat ? (
    <span dir="ltr" style={{unicodeBidi: 'isolate', display: 'inline-block', fontFamily: FONT_LAT, fontWeight: latWeight, fontSize: `${latScale}em`}}>{tk.t}</span>
  ) : (
    <span style={{unicodeBidi: 'isolate'}}>{tk.t}</span>
  );

type CapProps = {
  text: string; top: number; size?: number; color?: string; accent?: string; accentWords?: string[];
  delay?: number; mode?: 'before' | 'after'; stagger?: number; weight?: number; fadeOutAt?: number;
};

// Légende animée mot à mot (RTL, centrée dans la zone utile)
export const Caption: React.FC<CapProps> = ({text, top, size = 72, color = C.white, accent = C.teal, accentWords = [], delay = 0, mode = 'after', stagger = 3, weight = 800, fadeOutAt}) => {
  const frame = useCurrentFrame();
  const words = splitWords(text);
  const out = fadeOutAt === undefined ? 1 : interpolate(frame, [fadeOutAt, fadeOutAt + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: SAFE.left, width: CW, top, direction: 'rtl', textAlign: 'center', fontFamily: FONT_AR, fontWeight: weight, fontSize: size, lineHeight: 1.4, color, opacity: out, textShadow: '0 4px 24px rgba(0,0,0,0.45)'}}>
      {words.map((w, i) => {
        const p = spring({frame: frame - delay - i * stagger, fps: FPS, config: mode === 'before' ? {damping: 13, stiffness: 300, mass: 0.6} : {damping: 200}, durationInFrames: 14});
        const hit = accentWords.some((a) => w.map((t) => t.t).join('').includes(a));
        const jx = mode === 'before' && p < 0.99 ? (i % 2 ? 1 : -1) * (1 - p) * 20 : 0;
        return (
          <React.Fragment key={i}>
            {i > 0 && ' '}
            <span style={{display: 'inline-block', whiteSpace: 'nowrap', opacity: p, color: hit ? accent : undefined, transform: `translate(${jx}px, ${(1 - p) * 46}px) scale(${0.85 + 0.15 * p})`, fontFamily: w.every((t) => isEmoji(t.t)) ? "'Noto Color Emoji'" : undefined}}>
              {w.map((tk, j) => <Tk key={j} tk={tk} latWeight={800} latScale={0.92} />)}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};
