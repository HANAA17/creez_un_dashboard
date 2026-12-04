import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Arrow, BarsIcon, BellIcon, CheckCircle, Cursor} from './icons';
import {C, FONT, NavyBg, ease, easeOut, lerp, prog, usePop} from './theme';

const SlotLine: React.FC<{children: React.ReactNode; a: number; b: number; delay?: number}> = ({children, a, b, delay = 0}) => {
  const f = useCurrentFrame();
  const inn = prog(f, a + delay, a + delay + 12, easeOut);
  const out = prog(f, b, b + 8, ease);
  return (
    <div style={{fontSize: 64, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.16, whiteSpace: 'nowrap', color: C.white, opacity: inn * (1 - out), transform: `translateY(${(1 - inn) * 40 - out * 30}px)`}}>{children}</div>
  );
};

export const Scene6: React.FC = () => {
  const f = useCurrentFrame();
  const logo = usePop(2, 10, 160);
  const brand = prog(f, 8, 22, easeOut);
  const sub = prog(f, 18, 32, easeOut);
  const handle = usePop(28, 12, 170);
  const btnIn = usePop(36, 11, 170);
  const clickAt = 126;
  const clicked = f >= clickAt;
  const pulse = clicked ? 1 : 1 + 0.035 * Math.sin(f * 0.45);
  const mv = prog(f, 100, 124, ease);
  const BTN = {x: 270, y: 1385, w: 540, h: 140};
  const cx = lerp(900, BTN.x + 330, mv);
  const cy = lerp(1650 - 170, BTN.y + 90, mv);
  const burst = prog(f, clickAt, clickAt + 22, easeOut);
  const press = f >= clickAt && f < clickAt + 6 ? 0.93 : 1;
  const shift = 90; // centrage vertical dans la zone sûre
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <NavyBg />
      <div style={{position: 'absolute', left: 30, width: 910, top: 300 + shift - 90, display: 'flex', justifyContent: 'center', transform: `scale(${logo})`}}>
        <BarsIcon size={150} />
      </div>
      <div style={{position: 'absolute', left: 30, width: 910, top: 480 + shift - 90, textAlign: 'center', fontSize: 132, fontWeight: 900, letterSpacing: -4, color: C.white, opacity: brand, transform: `translateY(${(1 - brand) * 50}px)`}}>
        Hana<span style={{color: C.teal}}>.DataBI</span>
      </div>
      <div style={{position: 'absolute', left: 30, width: 910, top: 655 + shift - 90, textAlign: 'center', fontSize: 64, fontWeight: 700, letterSpacing: -1.5, color: C.grey, opacity: sub, transform: `translateY(${(1 - sub) * 30}px)`, whiteSpace: 'nowrap'}}>
        IA &amp; Power BI pour la finance
      </div>
      {/* zone de légende : deux messages successifs */}
      <div style={{position: 'absolute', left: 30, width: 910, top: 800 + shift - 90, height: 160, textAlign: 'center'}}>
        <div style={{position: 'absolute', inset: 0}}>
          <SlotLine a={18} b={60}><span style={{color: C.teal}}>13 ans</span> de contrôle de gestion.</SlotLine>
        </div>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <SlotLine a={68} b={999}>Je te montre tout ici</SlotLine>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <SlotLine a={68} b={999} delay={5}><span style={{color: C.teal}}>Abonne-toi</span></SlotLine>
            <div style={{opacity: prog(f, 92, 102), transform: `translateX(${Math.sin(f * 0.4) * 8}px)`}}><Arrow size={58} /></div>
          </div>
        </div>
      </div>
      {/* identifiant */}
      <div style={{position: 'absolute', left: 30, width: 910, top: 1075 + shift - 90, textAlign: 'center', fontSize: 84, fontWeight: 900, letterSpacing: -2, color: C.teal, transform: `scale(${handle})`}}>
        @hana.databi
      </div>
      {/* bouton S'abonner */}
      <div style={{position: 'absolute', left: BTN.x, top: BTN.y + shift - 90 - 0, width: BTN.w, height: BTN.h, transform: `scale(${btnIn * pulse * press})`}}>
        {clicked && <div style={{position: 'absolute', inset: -6, borderRadius: 80, border: `6px solid ${C.white}`, transform: `scale(${1 + burst * 0.5})`, opacity: 1 - burst}} />}
        <div style={{width: '100%', height: '100%', borderRadius: 74, background: clicked ? C.white : C.teal, color: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 60, fontWeight: 900, boxShadow: `0 14px 50px rgba(46,196,182,0.5)`}}>
          {clicked ? (<><CheckCircle size={64} color={C.teal} />Abonné</>) : (<><BellIcon size={58} />S’abonner</>)}
        </div>
        {clicked && Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const d = 150 + (i % 3) * 40;
          return <div key={i} style={{position: 'absolute', left: BTN.w / 2 + Math.cos(a) * d * burst - 9, top: BTN.h / 2 + Math.sin(a) * d * burst * 0.8 - 9, width: 18, height: 18, borderRadius: 9, background: i % 2 ? C.teal : C.red, opacity: 1 - burst}} />;
        })}
      </div>
      {f >= 100 && <Cursor x={cx} y={cy + shift - 90} scale={f >= clickAt && f < clickAt + 6 ? 0.88 : 1} />}
    </AbsoluteFill>
  );
};
