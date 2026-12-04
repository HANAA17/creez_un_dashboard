import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, AbsoluteFill} from 'remotion';

export const C = {
  navy: '#0F2A3D', navy2: '#16384f', navyDark: '#0A1D2B', teal: '#2EC4B6', white: '#FFFFFF',
  red: '#E63946', gray: '#E8EEF2', mute: '#8FA8BA',
};
export const FONT_AR = "Cairo, Tajawal, sans-serif";
export const FONT_LAT = "Inter, sans-serif";
export const FONT_MONO = "'JetBrains Mono', 'DejaVu Sans Mono', monospace";

// Safe zones: 150 top, 250 bottom, 140 right (left margin 60)
export const SAFE = {top: 150, bottom: 250, right: 140, left: 60};
export const BOX_W = 1080 - SAFE.left - SAFE.right; // 880
export const BOX_H = 1920 - SAFE.top - SAFE.bottom; // 1520

export const SafeBox: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: SAFE.left, top: SAFE.top, width: BOX_W, height: BOX_H}} data-safe="1">
    {children}
  </div>
);

export const usePop = (delay = 0, damping = 14, stiffness = 120) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness}});
};

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ---------- Emoji replaced by drawn SVG icons (no emoji font available) ---------- */
export const EmojiIcon: React.FC<{e: string; size: number}> = ({e, size}) => {
  const s = size;
  const common = {width: s, height: s, viewBox: '0 0 48 48', style: {verticalAlign: '-0.12em', margin: '0 0.12em'} as React.CSSProperties};
  if (e === '📊')
    return (
      <svg {...common}>
        <rect x="4" y="4" width="40" height="40" rx="8" fill={C.white} />
        <rect x="11" y="24" width="7" height="14" rx="2" fill={C.teal} />
        <rect x="21" y="14" width="7" height="24" rx="2" fill={C.navy} />
        <rect x="31" y="20" width="7" height="18" rx="2" fill={C.red} />
      </svg>
    );
  if (e === '✅')
    return (
      <svg {...common}>
        <rect x="4" y="4" width="40" height="40" rx="10" fill="#2FB872" />
        <path d="M13 25 L21 33 L36 15" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (e === '🤖')
    return (
      <svg {...common}>
        <line x1="24" y1="4" x2="24" y2="11" stroke={C.teal} strokeWidth="3" />
        <circle cx="24" cy="4" r="3" fill={C.red} />
        <rect x="7" y="11" width="34" height="28" rx="9" fill={C.teal} />
        <circle cx="17" cy="24" r="4.5" fill={C.navy} />
        <circle cx="31" cy="24" r="4.5" fill={C.navy} />
        <rect x="17" y="31" width="14" height="3" rx="1.5" fill={C.navy} />
      </svg>
    );
  if (e === '👉')
    return (
      <svg {...common}>
        <path d="M6 24 H34 M24 12 L36 24 L24 36" stroke={C.teal} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(48 0) scale(-1 1)" />
      </svg>
    );
  return null;
};

const LATIN = /([A-Za-z][A-Za-z0-9+.#%-]*(?: [A-Za-z][A-Za-z0-9+.#%-]*)*)/;
const EMOJI = /(📊|✅|🤖|👉)/;

/** Renders Arabic text with isolated Latin runs, `*...*` = turquoise highlight, emoji -> SVG. */
export const T: React.FC<{
  children: string; size: number; weight?: number; color?: string; align?: 'right' | 'center' | 'left';
  style?: React.CSSProperties; lh?: number;
}> = ({children, size, weight = 800, color = C.white, align = 'center', style, lh = 1.35}) => (
  <div
    dir="rtl"
    style={{fontFamily: FONT_AR, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: lh, unicodeBidi: 'isolate', textWrap: 'balance' as any, ...style}}
  >
    {children.split('*').map((seg, i) => (
      <span key={i} style={{color: i % 2 ? C.teal : undefined}}>
        {seg.split(EMOJI).map((p, k) =>
          k % 2 ? (
            <EmojiIcon key={k} e={p} size={size * 0.95} />
          ) : (
            p.split(LATIN).map((q, j) =>
              j % 2 ? (
                <span key={j} dir="ltr" style={{unicodeBidi: 'isolate', fontFamily: FONT_LAT, fontWeight: weight >= 800 ? 800 : 700}}>
                  {q}
                </span>
              ) : (
                q
              )
            )
          )
        )}
      </span>
    ))}
  </div>
);

/** Animated caption (appears with slide + fade). */
export const Caption: React.FC<{text: string; size?: number; delay?: number; style?: React.CSSProperties}> = ({text, size = 76, delay = 6, style}) => {
  const p = usePop(delay, 16, 110);
  return (
    <div style={{opacity: interpolate(p, [0, 0.6], [0, 1], clamp), transform: `translateY(${(1 - p) * 60}px)`, ...style}}>
      <T size={size}>{text}</T>
    </div>
  );
};

export const Background: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(1200px 900px at 70% 20%, ${C.navy2} 0%, ${C.navy} 55%, ${C.navyDark} 100%)`}} />
);

export const Panel: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => (
  <div style={{background: 'rgba(255,255,255,0.06)', border: '2px solid rgba(46,196,182,0.35)', borderRadius: 32, ...style}}>{children}</div>
);
