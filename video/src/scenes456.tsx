import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {Background, C, Caption, FONT_LAT, FONT_MONO, SafeBox, T, clamp, usePop, BOX_W} from './common';

/* ================= Scene 4 : scale ================= */
const NAMES = ['البودجي', 'التوقعات', 'الخزينة', 'المخزون', 'المشتريات', 'المبيعات', 'الإنتاج', 'المردودية', 'تكلفة الإنتاج', 'الموارد البشرية', 'الجودة', 'اللوجستيك', 'الكليان', 'الموردين', 'الاستثمارات', 'المصاريف العامة', 'مؤشرات الإدارة', 'الطاقة', 'الصيانة', 'التوحيد'];
const PILLS: Record<number, string> = {0: '5', 2: '8', 5: '8', 6: '5', 7: '5', 9: '8', 12: '5', 16: '8', 17: '5', 19: '8'};
const KINDS = ['bars', 'line', 'coin', 'box', 'cart', 'tag', 'gear', 'pie', 'layers', 'people', 'target', 'truck', 'people', 'link', 'bolt', 'coin', 'bars', 'bolt', 'wrench', 'layers'];

const Icon: React.FC<{k: string; s: number; c: string}> = ({k, s, c}) => {
  const p = {stroke: c, strokeWidth: 3.4, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round'} as const;
  let g: React.ReactNode;
  switch (k) {
    case 'bars': g = <><rect x="8" y="26" width="8" height="14" {...p} /><rect x="20" y="16" width="8" height="24" {...p} /><rect x="32" y="8" width="8" height="32" {...p} /></>; break;
    case 'line': g = <><path d="M6 36 L16 24 L26 30 L42 10" {...p} /><path d="M32 10 H42 V20" {...p} /></>; break;
    case 'coin': g = <><circle cx="24" cy="24" r="16" {...p} /><path d="M24 14 V34 M18 19 Q24 14 30 19 Q18 26 18 29 Q24 34 30 29" {...p} /></>; break;
    case 'box': g = <><path d="M24 6 L40 14 V34 L24 42 L8 34 V14 Z M8 14 L24 22 L40 14 M24 22 V42" {...p} /></>; break;
    case 'cart': g = <><path d="M5 8 H11 L16 30 H37 L41 14 H13" {...p} /><circle cx="19" cy="38" r="3" {...p} /><circle cx="34" cy="38" r="3" {...p} /></>; break;
    case 'tag': g = <><path d="M6 6 H24 L42 24 L24 42 L6 24 Z" {...p} /><circle cx="15" cy="15" r="3" {...p} /></>; break;
    case 'gear': g = <><circle cx="24" cy="24" r="8" {...p} />{Array.from({length: 8}).map((_, i) => <line key={i} x1="24" y1="5" x2="24" y2="11" {...p} transform={`rotate(${i * 45} 24 24)`} />)}</>; break;
    case 'pie': g = <><circle cx="24" cy="24" r="16" {...p} /><path d="M24 24 V8 M24 24 L38 32" {...p} /></>; break;
    case 'layers': g = <><path d="M24 6 L42 16 L24 26 L6 16 Z M6 24 L24 34 L42 24 M6 32 L24 42 L42 32" {...p} /></>; break;
    case 'people': g = <><circle cx="24" cy="16" r="7" {...p} /><path d="M10 40 Q10 28 24 28 Q38 28 38 40" {...p} /></>; break;
    case 'target': g = <><circle cx="24" cy="24" r="17" {...p} /><circle cx="24" cy="24" r="9" {...p} /><circle cx="24" cy="24" r="2" {...p} /></>; break;
    case 'truck': g = <><path d="M4 12 H28 V32 H4 Z M28 18 H38 L44 26 V32 H28" {...p} /><circle cx="14" cy="35" r="4" {...p} /><circle cx="36" cy="35" r="4" {...p} /></>; break;
    case 'link': g = <><path d="M20 28 L28 20 M16 24 L12 28 A7 7 0 0 0 22 38 L26 34 M32 24 L36 20 A7 7 0 0 0 26 10 L22 14" {...p} /></>; break;
    case 'bolt': g = <path d="M26 4 L10 27 H23 L21 44 L38 20 H25 Z" {...p} />; break;
    default: g = <path d="M34 8 A9 9 0 0 0 26 20 L8 38 L12 42 L30 24 A9 9 0 0 0 40 14 L34 18 L30 14 Z" {...p} />;
  }
  return <svg width={s} height={s} viewBox="0 0 48 48">{g}</svg>;
};

export const Scene4: React.FC<{step?: number; base?: number}> = ({step = 4.2, base = 8}) => {
  const frame = useCurrentFrame();
  const tw = (BOX_W - 3 * 18) / 4, th = 214;
  return (
    <AbsoluteFill>
      <Background />
      <SafeBox>
        <Caption text="20 تطبيق. عشرات ديال الرابورات أوتوماتيك" size={72} style={{position: 'absolute', top: 0, left: 0, width: BOX_W}} />
        <div dir="rtl" style={{position: 'absolute', top: 275, left: 0, width: BOX_W, display: 'flex', flexWrap: 'wrap', gap: 18}}>
          {NAMES.map((n, i) => {
            const d = base + i * step;
            const lit = frame >= d;
            const p = usePop(d, 11, 160);
            const pp = usePop(d + 8, 12, 160);
            return (
              <div key={i} style={{position: 'relative', width: tw, height: th, boxSizing: 'border-box', borderRadius: 26, padding: '16px 8px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between',
                background: lit ? 'rgba(46,196,182,0.18)' : 'rgba(255,255,255,0.04)', border: `3px solid ${lit ? C.teal : 'rgba(255,255,255,0.1)'}`,
                transform: `scale(${lit ? 0.85 + 0.15 * p : 1})`, boxShadow: lit && frame - d < 6 ? `0 0 50px ${C.teal}` : 'none'}}>
                <div style={{opacity: lit ? 1 : 0.25}}><Icon k={KINDS[i]} s={64} c={lit ? C.teal : C.gray} /></div>
                <div style={{opacity: lit ? 1 : 0.3, height: 76, display: 'flex', alignItems: 'center'}}><T size={32} weight={800} lh={1.1}>{n}</T></div>
                <div style={{height: 38}}>
                  {PILLS[i] && lit && (
                    <div style={{background: C.red, borderRadius: 20, padding: '2px 14px', transform: `scale(${pp})`}}>
                      <T size={27} weight={800} lh={1.3}>{PILLS[i] + ' رابورات'}</T>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SafeBox>
    </AbsoluteFill>
  );
};

/* ================= Scene 5 : AI / DAX ================= */
const CODE: [string, string][] = [
  ['CA Cumulé', '#FFFFFF'], [' =\n', '#9FB3C8'], ['TOTALYTD', C.teal], [' (\n    ', '#9FB3C8'], ['SUM', C.teal], [' ( ', '#9FB3C8'],
  ['Ventes', '#FFFFFF'], ['[Montant]', '#8CE6DC'], [' ),\n    ', '#9FB3C8'], ['Calendrier', '#FFFFFF'], ['[Date]', '#8CE6DC'], ['\n)', '#9FB3C8'],
];
const TOTAL = CODE.reduce((a, [t]) => a + t.length, 0);

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const ep = usePop(0, 15, 120);
  const n = Math.floor(interpolate(frame, [12, 64], [0, TOTAL], clamp));
  const done = frame >= 66;
  const cp = usePop(66, 9, 150);
  let left = n;
  const parts = CODE.map(([t, col], i) => {
    const s = t.slice(0, Math.max(0, left));
    left -= t.length;
    return <span key={i} style={{color: col, fontWeight: col === C.teal ? 800 : 600}}>{s}</span>;
  });
  const lines = 5;
  return (
    <AbsoluteFill>
      <Background />
      <SafeBox>
        <Caption text="والذكاء الاصطناعي كيعاوني نكتب الفورمولات 🤖" size={64} style={{position: 'absolute', top: 0, left: 0, width: BOX_W}} />
        <div style={{position: 'absolute', top: 360, left: 0, width: BOX_W, borderRadius: 30, overflow: 'hidden', background: '#0A1620', border: '2px solid rgba(46,196,182,0.5)', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transform: `scale(${0.85 + 0.15 * ep}) translateY(${(1 - ep) * 60}px)`, opacity: ep}}>
          <div dir="ltr" style={{display: 'flex', alignItems: 'center', gap: 12, padding: '18px 24px', background: '#13293b'}}>
            {['#E63946', '#E9B949', '#2EC4B6'].map((c) => <span key={c} style={{width: 20, height: 20, borderRadius: 10, background: c}} />)}
            <span style={{fontFamily: FONT_MONO, color: C.mute, fontSize: 26, marginLeft: 20}}>Mesures.dax</span>
          </div>
          <div dir="ltr" style={{display: 'flex', padding: '34px 0 44px', minHeight: 430}}>
            <div style={{width: 80, textAlign: 'right', paddingRight: 22, fontFamily: FONT_MONO, fontSize: 46, lineHeight: 1.5, color: '#4b6479', whiteSpace: 'pre'}}>
              {Array.from({length: lines}).map((_, i) => i + 1).join('\n')}
            </div>
            <div dir="ltr" style={{unicodeBidi: 'isolate', fontFamily: FONT_MONO, fontSize: 46, lineHeight: 1.5, whiteSpace: 'pre', textAlign: 'left', paddingLeft: 10}}>
              {parts}
              {!done && <span style={{display: 'inline-block', width: 4, height: 44, background: C.teal, verticalAlign: 'middle', opacity: frame % 10 < 6 ? 1 : 0}} />}
            </div>
          </div>
        </div>
        {done && (
          <div style={{position: 'absolute', top: 1060, left: 0, width: BOX_W, display: 'flex', justifyContent: 'center', transform: `scale(${cp})`}}>
            <svg width="190" height="190" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="22" fill="#2FB872" />
              <path d="M13 25 L21 33 L36 15" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </SafeBox>
    </AbsoluteFill>
  );
};

/* ================= Scene 6 : CTA ================= */
export const Scene6: React.FC<{dAt?: number; pressAt?: number}> = ({dAt = 58, pressAt = 78}) => {
  const frame = useCurrentFrame();
  const a = usePop(2, 13, 110), b = usePop(20, 14, 110), c = usePop(38, 14, 110), d = usePop(dAt, 12, 120);
  const press = frame >= pressAt && frame < pressAt + 8;
  const pulse = 1 + (frame > pressAt + 8 ? 0.04 * Math.sin((frame - pressAt - 8) * 0.5) : 0);
  const glow = interpolate(frame, [0, 90], [0.3, 0.6], clamp);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{background: `radial-gradient(600px 600px at 50% 40%, rgba(46,196,182,${glow * 0.35}), transparent)`}} />
      <SafeBox>
        <div style={{position: 'absolute', top: 150, left: 0, width: BOX_W, textAlign: 'center', opacity: a, transform: `scale(${0.8 + 0.2 * a})`, fontFamily: FONT_LAT, fontWeight: 800, fontSize: 150, letterSpacing: -4, color: C.white, lineHeight: 1}}>
          Hana<span style={{color: C.teal}}>.DataBI</span>
        </div>
        <div style={{position: 'absolute', top: 360, left: 0, width: BOX_W, opacity: b, transform: `translateY(${(1 - b) * 40}px)`}}>
          <T size={66} weight={700} color={C.gray}>Power BI و الذكاء الاصطناعي للفينونس</T>
        </div>
        <div style={{position: 'absolute', top: 640, left: 0, width: BOX_W, opacity: c, transform: `translateY(${(1 - c) * 40}px)`}}>
          <T size={72}>{'13 عام فالكونترول دو\u00A0جيستيون. غادي نوريك كلشي هنا 👉 *تابعني*'}</T>
        </div>
        <div style={{position: 'absolute', top: 1040, left: 0, width: BOX_W, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, opacity: d, transform: `translateY(${(1 - d) * 50}px)`}}>
          <div dir="ltr" style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 84, color: C.white}}>@hana.databi</div>
          <div style={{position: 'relative', background: C.teal, borderRadius: 44, padding: '20px 110px', transform: `scale(${(press ? 0.92 : 1) * pulse})`, boxShadow: press ? 'none' : '0 12px 0 #1b8f84'}}>
            <T size={88} color={C.navy}>تابعني</T>
            {frame >= pressAt && frame < pressAt + 22 && <div style={{position: 'absolute', left: '50%', top: '50%', width: 100 + (frame - pressAt) * 24, height: 100 + (frame - pressAt) * 24, marginLeft: -(50 + (frame - pressAt) * 12), marginTop: -(50 + (frame - pressAt) * 12), borderRadius: '50%', border: `4px solid ${C.white}`, opacity: 1 - (frame - pressAt) / 22}} />}
          </div>
        </div>
      </SafeBox>
    </AbsoluteFill>
  );
};
