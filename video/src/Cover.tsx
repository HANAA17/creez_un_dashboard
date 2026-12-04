import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background, C, FONT_LAT, SafeBox, T, BOX_W} from './common';

const Bars: React.FC = () => (
  <div dir="ltr" style={{display: 'flex', alignItems: 'flex-end', gap: 16, height: 220}}>
    {[40, 62, 50, 78, 66, 96, 84, 120, 104, 140, 126, 170].map((h, i) => <div key={i} style={{width: 36, height: h * 1.25, borderRadius: 8, background: i % 3 === 2 ? C.white : C.teal, opacity: 0.9}} />)}
  </div>
);

export const Cover: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <AbsoluteFill style={{background: 'radial-gradient(700px 700px at 40% 45%, rgba(46,196,182,0.22), transparent)'}} />
    <SafeBox>
      <div style={{position: 'absolute', top: 40, left: 0, width: BOX_W, textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 64, color: C.white}}>
        Hana<span style={{color: C.teal}}>.DataBI</span>
      </div>
      <div style={{position: 'absolute', top: 250, left: 0, width: BOX_W}}>
        <T size={128} lh={1.35}>{'صاوبت *20 تطبيق* ديال *Power BI*'}</T>
      </div>
      <div style={{position: 'absolute', top: 800, left: 0, width: BOX_W, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(46,196,182,0.4)', borderRadius: 36, padding: '40px 50px 34px'}}>
          <Bars />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1250, left: 0, width: BOX_W, display: 'flex', justifyContent: 'center'}}>
        <div dir="ltr" style={{background: C.teal, color: C.navy, borderRadius: 50, padding: '18px 60px', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 80}}>@hana.databi</div>
      </div>
    </SafeBox>
  </AbsoluteFill>
);
