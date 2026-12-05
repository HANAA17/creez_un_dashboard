import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Fonts, FONT } from './Fonts.jsx';

export const Cover = ({ image, hook, signature }) => (
  <Fonts>
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(image)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.0) 30%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.85) 100%)' }} />
      <div style={{ position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 52, color: 'rgba(255,255,255,0.75)', textShadow: '0 0 18px rgba(70,120,255,0.8)' }}>{signature}</div>
      <div dir="rtl" style={{ position: 'absolute', left: 80, right: 80, top: 1010, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 90, lineHeight: 1.35, color: '#fff', WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 6px 20px rgba(0,0,0,0.9)' }}>{hook}</div>
    </AbsoluteFill>
  </Fonts>
);
