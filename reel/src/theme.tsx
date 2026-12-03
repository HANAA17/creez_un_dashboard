import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  navy: '#0F2A3D',
  navy2: '#16384F',
  navy3: '#21506F',
  teal: '#2EC4B6',
  white: '#FFFFFF',
  red: '#E63946',
  grey: '#E8EEF2',
  green: '#3DDC84',
  mute: '#8FA7B8',
  ink: '#10283A',
};

export const FONT = "Inter, Montserrat, 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'DejaVu Sans Mono', 'Liberation Mono', Menlo, monospace";

export const ease = Easing.bezier(0.65, 0, 0.35, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** progression 0→1 entre les images a et b */
export const prog = (f: number, a: number, b: number, e: (t: number) => number = ease) =>
  interpolate(f, [a, b], [0, 1], {...CL, easing: e});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** nombre au format français (virgule) */
export const fmt = (n: number, d = 1) => n.toFixed(d).replace('.', ',');

export const usePop = (start: number, damping = 12, stiffness = 180) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - start, fps, config: {damping, stiffness, mass: 0.7}});
};

/** Légende principale : 64 px minimum, 1 à 2 lignes, apparition animée (pop + glissement) */
export const Caption: React.FC<{
  lines: React.ReactNode[];
  icon?: React.ReactNode;
  start?: number;
  top?: number;
  iconStart?: number;
}> = ({lines, icon, start = 4, top = 168, iconStart}) => {
  const f = useCurrentFrame();
  const pop = usePop(start, 13, 160);
  const ip = usePop(iconStart ?? start + 8, 9, 200);
  return (
    <div
      style={{
        position: 'absolute',
        left: 30,
        top,
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        boxSizing: 'border-box',
        maxWidth: 910,
        padding: '24px 34px 24px 32px',
        background: 'rgba(15,42,61,0.95)',
        borderLeft: `12px solid ${C.teal}`,
        borderRadius: 30,
        boxShadow: '0 18px 50px rgba(0,0,0,0.35)',
        transform: `scale(${0.85 + 0.15 * pop})`,
        transformOrigin: 'left center',
        opacity: Math.min(1, pop * 1.4),
        fontFamily: FONT,
      }}
    >
      <div>
        {lines.map((l, i) => {
          const p = prog(f, start + 2 + i * 5, start + 14 + i * 5, easeOut);
          return (
            <div
              key={i}
              style={{
                fontSize: 64,
                fontWeight: 800,
                lineHeight: 1.14,
                letterSpacing: -1,
                color: C.white,
                whiteSpace: 'nowrap',
                opacity: p,
                transform: `translateY(${(1 - p) * 36}px)`,
              }}
            >
              {l}
            </div>
          );
        })}
      </div>
      {icon && (
        <div style={{transform: `scale(${ip})`, flexShrink: 0, display: 'flex'}}>{icon}</div>
      )}
    </div>
  );
};

export const T: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span style={{color: C.teal}}>{children}</span>
);

/** fond bleu nuit avec grille discrète */
export const NavyBg: React.FC<{glow?: boolean}> = ({glow = true}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: C.navy,
      backgroundImage: [
        glow ? 'radial-gradient(circle at 80% 18%, rgba(46,196,182,0.22), transparent 55%)' : '',
        'linear-gradient(rgba(255,255,255,0.035) 2px, transparent 2px)',
        'linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px)',
      ]
        .filter(Boolean)
        .join(','),
      backgroundSize: `${glow ? '100% 100%,' : ''} 90px 90px, 90px 90px`,
    }}
  />
);

/** balayage de transition : le raccord (changement de scène) a lieu à mi-course */
export const Wipe: React.FC<{color: string; edge?: string}> = ({color, edge = C.white}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 16], [-1500, 1200], {...CL, easing: ease});
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          top: -100,
          height: 2120,
          width: 1400,
          left: x,
          background: color,
          transform: 'skewX(-10deg)',
          borderRight: `14px solid ${edge}`,
          boxShadow: '0 0 80px rgba(0,0,0,0.35)',
        }}
      />
    </div>
  );
};

/** repères de zones de sécurité (mode contrôle uniquement) */
export const Guides: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 150, background: 'rgba(255,0,0,0.28)'}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 250, background: 'rgba(255,0,0,0.28)'}} />
    <div style={{position: 'absolute', right: 0, top: 150, width: 140, height: 1520, background: 'rgba(255,0,0,0.28)'}} />
  </>
);
