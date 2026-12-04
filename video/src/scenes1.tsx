import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Background, C, Caption, FONT_AR, FONT_LAT, FONT_MONO, SafeBox, T, clamp, usePop, BOX_W} from './common';

/* ================= Scene 1 : chaos ================= */
const hash = (a: number, b: number) => {
  let h = (a * 374761393 + b * 668265263) ^ 0x5bd1e995;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const cellText = (r: number, c: number) => {
  const x = hash(r, c);
  if (x < 0.07) return '#REF!';
  if (x < 0.1) return '#N/A';
  if (x < 0.14) return '=SOMME(' + String.fromCharCode(65 + c) + (r % 40) + ')';
  if (x < 0.2) return '0';
  const v = Math.floor(hash(c, r) * 99999);
  return (v / (x < 0.5 ? 1 : 10)).toFixed(x < 0.5 ? 0 : 1).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const cols = 8, rows = 90, cw = 135, ch = 64;
  const scroll = frame * 44;
  const r0 = Math.floor(scroll / ch);
  const cells: React.ReactNode[] = [];
  for (let r = r0; r < Math.min(rows, r0 + 32); r++)
    for (let c = 0; c < cols; c++) {
      const t = cellText(r, c);
      const bad = t.startsWith('#');
      const x = hash(r + 7, c + 3);
      cells.push(
        <div
          key={r * 10 + c}
          style={{
            position: 'absolute', left: c * cw, top: r * ch - scroll, width: cw, height: ch,
            border: '1px solid rgba(15,42,61,0.25)', boxSizing: 'border-box', padding: '0 10px',
            display: 'flex', alignItems: 'center', justifyContent: x < 0.5 ? 'flex-end' : 'flex-start',
            fontFamily: FONT_MONO, fontSize: 24, fontWeight: bad ? 800 : 500, whiteSpace: 'nowrap', overflow: 'hidden',
            background: bad ? C.red : x < 0.12 ? 'rgba(46,196,182,0.35)' : x < 0.22 ? '#cfd9e0' : '#f3f6f8',
            color: bad ? '#fff' : '#243b4d',
          }}
        >
          {t}
        </div>
      );
    }
  const p = usePop(8, 13, 120);
  return (
    <AbsoluteFill>
      <Background />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'hidden', opacity: 0.85}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: cols * cw}}>{cells}</div>
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(700px 700px at 50% 50%, rgba(15,42,61,0.78), rgba(15,42,61,0.25))'}} />
      <SafeBox>
        <div style={{position: 'absolute', left: 0, top: 480, width: BOX_W, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              background: 'rgba(15,42,61,0.93)', border: `4px solid ${C.teal}`, borderRadius: 44, padding: '56px 44px', width: BOX_W - 20,
              transform: `scale(${0.7 + 0.3 * p}) translateY(${(1 - p) * 50}px)`, opacity: interpolate(p, [0, 0.5], [0, 1], clamp),
              boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
            }}
          >
            <T size={96}>{'صاوبت *20 تطبيق* ديال *Power BI* 📊'}</T>
          </div>
        </div>
      </SafeBox>
    </AbsoluteFill>
  );
};

/* ================= Scene 2 : lost time ================= */
const DocIcon: React.FC<{s: number; color: string}> = ({s, color}) => (
  <svg width={s} height={s} viewBox="0 0 48 48">
    <rect x="14" y="10" width="26" height="32" rx="4" fill="none" stroke={color} strokeWidth="3.5" />
    <rect x="7" y="4" width="26" height="32" rx="4" fill={C.navy} stroke={color} strokeWidth="3.5" />
    <path d="M13 14 H27 M13 21 H27 M13 28 H22" stroke={color} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
const ClipIcon: React.FC<{s: number; color: string}> = ({s, color}) => (
  <svg width={s} height={s} viewBox="0 0 48 48">
    <rect x="8" y="8" width="32" height="36" rx="5" fill="none" stroke={color} strokeWidth="3.5" />
    <rect x="17" y="3" width="14" height="9" rx="3" fill={color} />
    <path d="M15 22 H33 M15 29 H33 M15 36 H27" stroke={color} strokeWidth="3" strokeLinecap="round" />
  </svg>
);
const Clock: React.FC<{size: number; frame: number}> = ({size, frame}) => {
  const m = frame * 46, h = frame * 3.8;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="92" fill="rgba(255,255,255,0.06)" stroke={C.white} strokeWidth="7" />
      {Array.from({length: 12}).map((_, i) => (
        <line key={i} x1="100" y1="14" x2="100" y2={i % 3 === 0 ? 28 : 22} stroke={C.gray} strokeWidth={i % 3 === 0 ? 6 : 3.5} transform={`rotate(${i * 30} 100 100)`} strokeLinecap="round" />
      ))}
      <line x1="100" y1="100" x2="100" y2="48" stroke={C.red} strokeWidth="8" strokeLinecap="round" transform={`rotate(${m} 100 100)`} />
      <line x1="100" y1="100" x2="100" y2="68" stroke={C.white} strokeWidth="9" strokeLinecap="round" transform={`rotate(${h} 100 100)`} />
      <circle cx="100" cy="100" r="9" fill={C.teal} />
    </svg>
  );
};

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [10, 100], [0, 6.99], clamp));
  const prog = interpolate(frame, [10, 100], [0, 1], clamp);
  const cp = usePop(14, 12, 110);
  const shake = n >= 5 ? Math.sin(frame * 2.2) * 5 : 0;
  return (
    <AbsoluteFill>
      <Background />
      <SafeBox>
        <Caption text="قبل: كنضيع ساعات فالكوبي كولي كل شهر" style={{position: 'absolute', top: 0, left: 0, width: BOX_W}} />
        {/* clock */}
        <div style={{position: 'absolute', left: 0, top: 330, width: BOX_W, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * cp})`, opacity: cp}}>
          <Clock size={400} frame={frame} />
        </div>
        {/* copy / paste stream */}
        <div style={{position: 'absolute', left: 0, top: 780, width: BOX_W, display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr'}}>
          {Array.from({length: 4}).map((_, i) => {
            const ph = (frame + i * 4) % 12;
            const s = 1 + 0.18 * (ph < 4 ? Math.sin((ph / 4) * Math.PI) : 0);
            return (
              <React.Fragment key={i}>
                <div style={{transform: `scale(${i % 2 === 0 ? s : 1})`}}>{i % 2 === 0 ? <DocIcon s={128} color={C.teal} /> : <ClipIcon s={128} color={C.white} />}</div>
                {i < 3 && <div style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 52, color: i % 2 ? C.teal : C.red}}>{i % 2 ? '⟶' : '⟶'}</div>}
              </React.Fragment>
            );
          })}
        </div>
        {/* key caps */}
        <div style={{position: 'absolute', left: 0, top: 950, width: BOX_W, display: 'flex', justifyContent: 'center', gap: 30, direction: 'ltr'}}>
          {['Ctrl + C', 'Ctrl + V'].map((k, i) => (
            <div key={k} style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 48, color: C.navy, background: (frame + i * 6) % 12 < 6 ? C.teal : C.gray, borderRadius: 18, padding: '10px 30px', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
              {k}
            </div>
          ))}
        </div>
        {/* counter */}
        <div style={{position: 'absolute', left: 0, top: 1110, width: BOX_W}}>
          <div style={{background: 'rgba(230,57,70,0.14)', border: `4px solid ${C.red}`, borderRadius: 40, padding: '34px 30px 40px', transform: `translateX(${shake}px)`}}>
            <div dir="rtl" style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 24, unicodeBidi: 'isolate'}}>
              <span dir="ltr" style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 200, color: C.red, lineHeight: 1}}>{n}h</span>
              <span style={{fontFamily: FONT_AR, fontWeight: 800, fontSize: 80, color: C.white}}>/ الشهر</span>
            </div>
            <div style={{height: 22, borderRadius: 11, background: 'rgba(255,255,255,0.15)', marginTop: 28, overflow: 'hidden'}}>
              <div style={{width: `${prog * 100}%`, height: '100%', background: C.red, borderRadius: 11}} />
            </div>
          </div>
        </div>
      </SafeBox>
    </AbsoluteFill>
  );
};
