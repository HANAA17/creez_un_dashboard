import React from 'react';
import {AbsoluteFill, random, spring, useCurrentFrame, interpolate} from 'remotion';
import {C, CX, FPS, W, H} from './theme';

export const sp = (frame: number, start: number, config: any = {damping: 200}, dur = 18) =>
  spring({frame: frame - start, fps: FPS, config, durationInFrames: dur});
export const SNAP = {damping: 12, stiffness: 280, mass: 0.6};
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Bg: React.FC<{kind: 'hook' | 'before' | 'after' | 'cta'}> = ({kind}) => {
  const f = useCurrentFrame();
  if (kind === 'before') {
    const pulse = 0.18 + 0.1 * Math.sin(f / 4);
    return (
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.navy} 0%, #1C3141 55%, #27353F 100%)`}}>
        <AbsoluteFill style={{background: `radial-gradient(900px 700px at 80% 100%, rgba(230,57,70,${pulse}), transparent 70%)`}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.5) 100%)'}} />
        <svg width={W} height={H} style={{position: 'absolute', opacity: 0.07}}>
          {Array.from({length: 24}).map((_, i) => (
            <line key={i} x1={0} x2={W} y1={i * 80} y2={i * 80} stroke={C.grayL} strokeWidth={2} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  const glowX = kind === 'cta' ? 50 : 30 + 20 * Math.sin(f / 40);
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <AbsoluteFill style={{background: `radial-gradient(900px 900px at ${glowX}% 25%, rgba(46,196,182,0.22), transparent 65%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', opacity: 0.06}}>
        {Array.from({length: 14}).map((_, i) => (<line key={'v' + i} y1={0} y2={H} x1={i * 80} x2={i * 80} stroke={C.teal} strokeWidth={2} />))}
        {Array.from({length: 24}).map((_, i) => (<line key={'h' + i} x1={0} x2={W} y1={i * 80} y2={i * 80} stroke={C.teal} strokeWidth={2} />))}
      </svg>
    </AbsoluteFill>
  );
};

// Léger tremblement (partie AVANT)
export const Shake: React.FC<{amp?: number; children: React.ReactNode}> = ({amp = 4, children}) => {
  const f = useCurrentFrame();
  const x = (random('sx' + f) - 0.5) * 2 * amp;
  const y = (random('sy' + f) - 0.5) * 2 * amp;
  const r = (random('sr' + f) - 0.5) * 0.25;
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg)`}}>{children}</AbsoluteFill>;
};

export const PHONE = {x: CX - 300, y: 470, w: 600, h: 1160, sw: 556, sh: 1116};

// Smartphone générique (aucune marque). Les enfants sont positionnés dans l'écran 556x1116.
export const Phone: React.FC<{children: React.ReactNode; scale?: number; float?: boolean; enterAt?: number}> = ({children, scale = 1, float = true, enterAt = 0}) => {
  const f = useCurrentFrame();
  const p = sp(f, enterAt, {damping: 16, stiffness: 120}, 24);
  const fy = float ? Math.sin(f / 18) * 8 : 0;
  return (
    <div style={{position: 'absolute', left: PHONE.x, top: PHONE.y, width: PHONE.w, height: PHONE.h, transform: `translateY(${fy + (1 - p) * 240}px) scale(${scale * (0.92 + 0.08 * p)})`, opacity: p, transformOrigin: '50% 40%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 88, background: '#05101A', border: `8px solid #3C5566`, boxShadow: `0 40px 120px rgba(0,0,0,0.55), 0 0 90px rgba(46,196,182,0.25)`}} />
      <div style={{position: 'absolute', left: 22, top: 22, width: PHONE.sw, height: PHONE.sh, borderRadius: 66, background: '#0B2233', overflow: 'hidden'}}>
        {children}
        <div style={{position: 'absolute', left: 203, top: 14, width: 150, height: 30, borderRadius: 16, background: '#05101A'}} />
      </div>
    </div>
  );
};

export const Sparkline: React.FC<{w: number; h: number; color: string; seed?: number; progress?: number; down?: boolean}> = ({w, h, color, seed = 1, progress = 1, down}) => {
  const pts = Array.from({length: 8}).map((_, i) => {
    const t = i / 7;
    const base = down ? 1 - t * 0.7 : t * 0.7 + 0.15;
    const y = clamp(base + (random('sp' + seed + i) - 0.5) * 0.35, 0.05, 0.95);
    return [t * w, h - y * h];
  });
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return (
    <svg width={w} height={h} style={{overflow: 'visible'}}>
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
    </svg>
  );
};
