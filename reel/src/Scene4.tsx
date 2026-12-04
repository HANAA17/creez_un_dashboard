import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BarsIcon, Glyph, GlyphName} from './icons';
import {C, Caption, FONT, NavyBg, easeOut, prog, usePop} from './theme';

const APPS: {n: string; g: GlyphName; r?: number}[] = [
  {n: 'Budget', g: 'bars', r: 5},
  {n: 'Forecast', g: 'line', r: 8},
  {n: 'Trésorerie', g: 'coin'},
  {n: 'Stocks', g: 'box', r: 4},
  {n: 'Achats', g: 'cart'},
  {n: 'Ventes', g: 'line', r: 6},
  {n: 'Production', g: 'gear', r: 7},
  {n: 'Rentabilité', g: 'star'},
  {n: 'Coûts de revient', g: 'layers', r: 9},
  {n: 'RH', g: 'people'},
  {n: 'Qualité', g: 'target', r: 5},
  {n: 'Logistique', g: 'truck'},
  {n: 'Clients', g: 'people', r: 6},
  {n: 'Fournisseurs', g: 'box'},
  {n: 'Investissements', g: 'coin', r: 8},
  {n: 'Frais généraux', g: 'layers'},
  {n: 'KPI Direction', g: 'target', r: 4},
  {n: 'Énergie', g: 'bolt', r: 6},
  {n: 'Maintenance', g: 'gear'},
  {n: 'Consolidation', g: 'bars', r: 7},
];

const Tile: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const at = 8 + i * 3;
  const p = usePop(at, 10, 220);
  const lit = prog(f, at, at + 5, easeOut);
  const a = APPS[i];
  const col = i % 4;
  const row = Math.floor(i / 4);
  const flash = Math.max(0, 1 - (f - at) / 10);
  return (
    <div
      style={{
        position: 'absolute', left: 50 + col * 223, top: 395 + row * 244, width: 205, height: 230, boxSizing: 'border-box',
        borderRadius: 28, padding: '16px 8px 12px', textAlign: 'center',
        background: `linear-gradient(160deg, rgba(46,196,182,${0.1 + lit * 0.22}), rgba(33,80,111,${0.35 + lit * 0.4}))`,
        border: `4px solid rgba(46,196,182,${0.18 + lit * 0.82})`,
        boxShadow: lit > 0.5 ? `0 0 ${30 + 40 * flash}px rgba(46,196,182,${0.35 + 0.4 * flash})` : 'none',
        transform: `scale(${lit > 0 ? 0.88 + 0.12 * p : 1})`,
        opacity: 0.35 + 0.65 * lit,
      }}
    >
      {a.r && (
        <div style={{position: 'absolute', top: -14, right: -8, background: C.red, color: '#fff', fontSize: 21, fontWeight: 800, padding: '4px 12px', borderRadius: 14, opacity: prog(f, at + 6, at + 12), transform: `scale(${prog(f, at + 6, at + 12, easeOut)})`, border: `3px solid ${C.navy}`, whiteSpace: 'nowrap'}}>
          {a.r} rapports
        </div>
      )}
      <div style={{height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Glyph name={a.g} size={78} color={lit > 0.5 ? C.teal : C.mute} />
      </div>
      <div style={{fontSize: 24, fontWeight: 800, color: C.white, lineHeight: 1.12, marginTop: 8, letterSpacing: -0.3, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{a.n}</div>
    </div>
  );
};

export const Scene4: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FONT}}>
    <NavyBg />
    {APPS.map((_, i) => (
      <Tile key={i} i={i} />
    ))}
    <Caption lines={['J’ai déployé 20', 'applications Power BI']} icon={<BarsIcon />} />
  </AbsoluteFill>
);
