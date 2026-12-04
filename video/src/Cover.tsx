import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CX, CW, SAFE, FONT_AR, FONT_LAT, W, H} from './theme';
import {T} from './texts';
import {Mixed} from './Text';

export const Cover: React.FC = () => (
  <AbsoluteFill style={{background: C.navy}}>
    {/* moitié AVANT (froide) / APRÈS (turquoise) séparées par une diagonale nette */}
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.navy} 0%, #26363F 100%)`, clipPath: 'polygon(0 0, 100% 0, 100% 40%, 0 56%)'}} />
    <AbsoluteFill style={{background: `radial-gradient(800px 700px at 20% 85%, rgba(46,196,182,0.35), transparent 70%), ${C.navy}`, clipPath: 'polygon(0 56%, 100% 40%, 100% 100%, 0 100%)'}} />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <polyline points="0,1075 1080,770" stroke={C.teal} strokeWidth={14} />
      {/* AVANT : chiffres contradictoires */}
      <g fontFamily={FONT_LAT} fontWeight={800} fill={C.red} opacity={0.9}>
        <text x={110} y={340} fontSize={150} transform="rotate(-12 110 340)">?</text>
        <text x={780} y={420} fontSize={200} transform="rotate(10 780 420)">?</text>
        <text x={560} y={300} fontSize={110} fill={C.grayL} transform="rotate(-6 560 300)">12,1M</text>
        <text x={120} y={500} fontSize={90} fill={C.grayL} transform="rotate(5 120 500)">11,9M</text>
      </g>
      {/* APRÈS : coche */}
      <circle cx={CX + 250} cy={1250} r={85} fill={C.teal} />
      <polyline points={`${CX + 212},1252 ${CX + 240},1282 ${CX + 292},1220`} fill="none" stroke={C.navy} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{position: 'absolute', left: SAFE.left, width: CW, top: 560, textAlign: 'center', direction: 'rtl', fontFamily: FONT_AR, fontWeight: 900, fontSize: 136, lineHeight: 1.3, color: C.white, textShadow: '0 8px 40px rgba(0,0,0,0.6)'}}>
      <Mixed text={T.cover} latWeight={800} />
    </div>
    <div dir="ltr" style={{position: 'absolute', left: SAFE.left, width: CW, top: 1420, textAlign: 'center'}}>
      <span style={{display: 'inline-block', fontFamily: FONT_LAT, fontWeight: 700, fontSize: 64, color: C.navy, background: C.teal, borderRadius: 70, padding: '12px 56px'}}>{T.handle}</span>
    </div>
  </AbsoluteFill>
);
