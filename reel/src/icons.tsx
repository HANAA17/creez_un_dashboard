import React from 'react';
import {C} from './theme';

type P = {size?: number; color?: string; style?: React.CSSProperties};

export const BarsIcon: React.FC<P> = ({size = 90, color = C.teal}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x="8" y="8" width="84" height="84" rx="22" fill={color} />
    <rect x="24" y="50" width="12" height="26" rx="4" fill={C.navy} />
    <rect x="44" y="34" width="12" height="42" rx="4" fill={C.navy} />
    <rect x="64" y="22" width="12" height="54" rx="4" fill={C.navy} />
  </svg>
);

export const CheckCircle: React.FC<P> = ({size = 90, color = C.green}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="44" fill={color} />
    <path d="M28 52 L44 68 L73 34" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const SparkIcon: React.FC<P> = ({size = 90, color = C.teal}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x="8" y="8" width="84" height="84" rx="22" fill={color} />
    <path d="M50 20 L58 42 L80 50 L58 58 L50 80 L42 58 L20 50 L42 42 Z" fill={C.navy} />
    <circle cx="76" cy="24" r="6" fill={C.navy} />
  </svg>
);

export const DocIcon: React.FC<P> = ({size = 100, color = C.white}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <rect x="28" y="24" width="52" height="64" rx="8" fill={color} opacity="0.45" />
    <rect x="16" y="10" width="52" height="64" rx="8" fill={color} />
    <rect x="26" y="26" width="32" height="6" rx="3" fill={C.navy} />
    <rect x="26" y="40" width="32" height="6" rx="3" fill={C.navy} />
    <rect x="26" y="54" width="20" height="6" rx="3" fill={C.navy} />
  </svg>
);

export const Arrow: React.FC<P> = ({size = 60, color = C.teal}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M12 50 H78 M54 24 L80 50 L54 76" stroke={color} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const RefreshIcon: React.FC<P> = ({size = 48, color = C.white, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M80 50 A30 30 0 1 1 68 26" stroke={color} strokeWidth="11" strokeLinecap="round" fill="none" />
    <path d="M60 14 L74 28 L56 36 Z" fill={color} stroke={color} strokeWidth="4" strokeLinejoin="round" />
  </svg>
);

export const BellIcon: React.FC<P> = ({size = 56, color = C.navy}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M50 12 C32 12 26 28 26 42 V58 L16 72 H84 L74 58 V42 C74 28 68 12 50 12 Z" fill={color} />
    <circle cx="50" cy="82" r="9" fill={color} />
  </svg>
);

/** pointeur de souris générique : la pointe est en (x, y) */
export const Cursor: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <svg
    width="84"
    height="84"
    viewBox="0 0 84 84"
    style={{position: 'absolute', left: x - 6, top: y - 4, transform: `scale(${scale})`, transformOrigin: '6px 4px', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.45))'}}
  >
    <path d="M6 4 L6 62 L22 48 L34 76 L47 70 L35 43 L58 43 Z" fill="#fff" stroke={C.navy} strokeWidth="5" strokeLinejoin="round" />
  </svg>
);

export const ClockFace: React.FC<{size: number; min: number; hour: number}> = ({size, min, hour}) => (
  <svg width={size} height={size} viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="94" fill={C.navy2} stroke={C.teal} strokeWidth="8" />
    {Array.from({length: 12}).map((_, i) => (
      <line key={i} x1="100" y1="16" x2="100" y2={i % 3 === 0 ? 34 : 26} stroke={C.white} strokeWidth={i % 3 === 0 ? 6 : 3} strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
    ))}
    <line x1="100" y1="100" x2="100" y2="54" stroke={C.white} strokeWidth="9" strokeLinecap="round" transform={`rotate(${hour} 100 100)`} />
    <line x1="100" y1="106" x2="100" y2="28" stroke={C.red} strokeWidth="6" strokeLinecap="round" transform={`rotate(${min} 100 100)`} />
    <circle cx="100" cy="100" r="9" fill={C.teal} />
  </svg>
);

/** petits pictogrammes génériques pour les tuiles d'applications */
const G = {
  bars: (c: string) => (<g fill={c}><rect x="14" y="44" width="14" height="30" rx="4" /><rect x="36" y="28" width="14" height="46" rx="4" /><rect x="58" y="14" width="14" height="60" rx="4" /></g>),
  line: (c: string) => (<g fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"><path d="M10 66 L30 42 L48 54 L76 18" /></g>),
  coin: (c: string) => (<g><circle cx="44" cy="44" r="32" fill="none" stroke={c} strokeWidth="9" /><rect x="40" y="26" width="8" height="36" rx="4" fill={c} /></g>),
  box: (c: string) => (<g fill="none" stroke={c} strokeWidth="8" strokeLinejoin="round"><path d="M44 10 L78 28 V62 L44 80 L10 62 V28 Z" /><path d="M10 28 L44 46 L78 28 M44 46 V80" /></g>),
  cart: (c: string) => (<g fill={c}><path d="M8 14 H22 L30 52 H70 L78 26 H26" fill="none" stroke={c} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="36" cy="68" r="6" /><circle cx="64" cy="68" r="6" /></g>),
  gear: (c: string) => (<g><circle cx="44" cy="44" r="14" fill="none" stroke={c} strokeWidth="9" />{[0, 45, 90, 135].map((a) => (<rect key={a} x="38" y="6" width="12" height="76" rx="5" fill={c} transform={`rotate(${a} 44 44)`} opacity="0.9" />))}<circle cx="44" cy="44" r="14" fill="none" stroke={c} strokeWidth="9" /></g>),
  people: (c: string) => (<g fill={c}><circle cx="44" cy="26" r="14" /><path d="M16 74 C16 52 72 52 72 74 Z" /></g>),
  star: (c: string) => (<path d="M44 8 L54 32 L80 34 L60 51 L66 77 L44 63 L22 77 L28 51 L8 34 L34 32 Z" fill={c} />),
  truck: (c: string) => (<g fill={c}><rect x="6" y="22" width="44" height="32" rx="5" /><path d="M54 32 H70 L80 44 V54 H54 Z" /><circle cx="24" cy="62" r="8" stroke="#0F2A3D" strokeWidth="3" /><circle cx="64" cy="62" r="8" stroke="#0F2A3D" strokeWidth="3" /></g>),
  bolt: (c: string) => (<path d="M50 6 L18 50 H40 L34 82 L70 36 H48 Z" fill={c} />),
  layers: (c: string) => (<g fill="none" stroke={c} strokeWidth="8" strokeLinejoin="round"><path d="M44 12 L80 30 L44 48 L8 30 Z" /><path d="M8 46 L44 64 L80 46" /><path d="M8 62 L44 80 L80 62" /></g>),
  target: (c: string) => (<g fill="none" stroke={c} strokeWidth="8"><circle cx="44" cy="44" r="32" /><circle cx="44" cy="44" r="16" /><circle cx="44" cy="44" r="3" fill={c} /></g>),
};
export type GlyphName = keyof typeof G;
export const Glyph: React.FC<{name: GlyphName; size?: number; color?: string}> = ({name, size = 70, color = C.teal}) => (
  <svg width={size} height={size} viewBox="0 0 88 88">{G[name](color)}</svg>
);
