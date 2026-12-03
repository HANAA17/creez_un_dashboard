import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BarsIcon, Glyph, GlyphName} from './icons';
import {C, FONT, Guides, NavyBg} from './theme';

const G: GlyphName[] = ['bars', 'line', 'coin', 'box', 'cart', 'line', 'gear', 'star', 'layers', 'people', 'target', 'truck', 'people', 'box', 'coin', 'layers', 'target', 'bolt', 'gear', 'bars'];

export const Cover: React.FC<{guides?: boolean}> = ({guides}) => (
  <AbsoluteFill style={{fontFamily: FONT}}>
    <NavyBg />
    {/* mosaïque d'applications en arrière-plan */}
    {G.map((g, i) => (
      <div key={i} style={{position: 'absolute', left: 50 + (i % 4) * 223, top: 330 + Math.floor(i / 4) * 244, width: 205, height: 200, borderRadius: 28, border: '4px solid rgba(46,196,182,0.28)', background: 'rgba(33,80,111,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.55}}>
        <Glyph name={g} size={84} color={C.teal} />
      </div>
    ))}
    <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 48%, rgba(15,42,61,0.96) 0%, rgba(15,42,61,0.9) 38%, rgba(15,42,61,0.45) 80%)'}} />
    <div style={{position: 'absolute', left: 30, width: 910, top: 400, display: 'flex', justifyContent: 'center'}}>
      <div style={{padding: '14px 36px', borderRadius: 50, background: 'rgba(46,196,182,0.16)', border: `4px solid ${C.teal}`, color: C.teal, fontSize: 48, fontWeight: 800}}>IA &amp; Power BI pour la finance</div>
    </div>
    <div style={{position: 'absolute', left: 30, width: 910, top: 500, textAlign: 'center', fontSize: 400, fontWeight: 900, color: C.teal, letterSpacing: -14, lineHeight: 1}}>20</div>
    <div style={{position: 'absolute', left: 30, width: 910, top: 920, textAlign: 'center', fontSize: 118, fontWeight: 900, color: C.white, letterSpacing: -3, lineHeight: 1}}>applications</div>
    <div style={{position: 'absolute', left: 30, width: 910, top: 1050, textAlign: 'center', fontSize: 150, fontWeight: 900, color: C.white, letterSpacing: -4, lineHeight: 1}}>Power BI</div>
    <div style={{position: 'absolute', left: 30, width: 910, top: 1290, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24}}>
      <BarsIcon size={96} />
      <div style={{fontSize: 80, fontWeight: 900, color: C.teal, letterSpacing: -2}}>@hana.databi</div>
    </div>
    {guides && <Guides />}
  </AbsoluteFill>
);
