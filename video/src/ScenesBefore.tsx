import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {C, CX, CW, SAFE, FONT_AR, FONT_LAT} from './theme';
import {T} from './texts';
import {Caption, Mixed} from './Text';
import {Bg, Shake, sp, SNAP, ease, clamp} from './Common';

/* ───────────── Scène 1 : accroche ───────────── */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const p = sp(f, 0, {damping: 12, stiffness: 140}, 26);
  const ring = ease(f, 4, 34);
  const sway = Math.sin(f / 7) * 2.5;
  const chip = sp(f, 30, {damping: 14}, 16);
  return (
    <AbsoluteFill>
      <Bg kind="hook" />
      <div style={{position: 'absolute', left: CX - 250, top: 430, width: 500, height: 500, transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -14}deg)`, opacity: p}}>
        <svg width={500} height={500} viewBox="-250 -250 500 500">
          <defs><clipPath id="badge"><circle r={236} /></clipPath></defs>
          <circle r={246} fill="none" stroke={C.teal} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90)" strokeLinecap="round" />
          <g clipPath="url(#badge)">
            <rect x={-250} y={-250} width={500} height={500} fill={C.navy2} />
            {/* costume : revers */}
            <polygon points="-250,-250 -66,-250 0,200 -70,270 -250,270" fill={C.navy3} />
            <polygon points="250,-250 66,-250 0,200 70,270 250,270" fill={C.navy3} />
            <polyline points="-66,-250 0,200" stroke="#2C6A8F" strokeWidth={5} fill="none" />
            <polyline points="66,-250 0,200" stroke="#2C6A8F" strokeWidth={5} fill="none" />
            {/* chemise */}
            <polygon points="-66,-250 66,-250 0,200" fill="#F4F7F8" />
            {/* cols */}
            <polygon points="-70,-250 -4,-125 -96,-92 -118,-190" fill="#DCE5E9" stroke="#B3C2CA" strokeWidth={4} strokeLinejoin="round" />
            <polygon points="70,-250 4,-125 96,-92 118,-190" fill="#DCE5E9" stroke="#B3C2CA" strokeWidth={4} strokeLinejoin="round" />
            {/* cravate */}
            <g transform={`rotate(${sway} 0 -110)`}>
              <polygon points="-38,-135 38,-135 28,-62 -28,-62" fill="#1FA095" stroke="#17796F" strokeWidth={4} strokeLinejoin="round" />
              <polygon points="-28,-62 28,-62 58,150 0,196 -58,150" fill={C.teal} stroke="#17796F" strokeWidth={4} strokeLinejoin="round" />
              <polygon points="-6,-50 14,-50 30,140 6,164" fill="rgba(255,255,255,0.28)" />
            </g>
          </g>
        </svg>
      </div>
      <div style={{position: 'absolute', left: SAFE.left, width: CW, top: 170, textAlign: 'center', opacity: chip, transform: `translateY(${(1 - chip) * -30}px)`}}>
        <span dir="ltr" style={{display: 'inline-block', fontFamily: FONT_LAT, fontWeight: 700, fontSize: 48, color: C.teal, border: `3px solid ${C.teal}`, borderRadius: 60, padding: '8px 34px'}}>{T.handle}</span>
      </div>
      <Caption text={T.s1} top={1030} size={92} accentWords={['DG']} delay={14} mode="after" stagger={4} />
    </AbsoluteFill>
  );
};

/* ───────────── Scène 2 : l'attente ───────────── */
const Cross: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) => (
  <svg width={s} height={s} style={{position: 'absolute', left: x, top: y}} viewBox="0 0 100 100">
    <line x1={14} y1={14} x2={86} y2={86} stroke={C.red} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p * 2, 0, 1)} />
    <line x1={86} y1={14} x2={14} y2={86} stroke={C.red} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p * 2 - 1, 0, 1)} />
  </svg>
);

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const day = Math.min(10, 1 + Math.floor(Math.max(0, f - 8) / 7));
  const cal = sp(f, 4, SNAP, 14);
  const mail = sp(f, 12, SNAP, 14);
  const arrive = sp(f, 76, {damping: 10, stiffness: 220, mass: 0.7}, 16);
  const shakeMail = f > 80 && f < 100 ? Math.sin(f * 2.2) * 6 * (1 - (f - 80) / 20) : 0;
  const lastPulse = day === 10 ? 1 + 0.06 * Math.sin(f * 1.4) : 1;
  return (
    <AbsoluteFill>
      <Bg kind="before" />
      <Shake amp={3}>
        <Caption text={T.s2} top={170} size={70} mode="before" accentWords={['قبل:', '10']} accent={C.red} stagger={2} />
        {/* Calendrier */}
        <div style={{position: 'absolute', left: SAFE.left, top: 560, width: CW, height: 500, borderRadius: 40, background: C.paper, overflow: 'hidden', transform: `translateY(${(1 - cal) * 120}px)`, opacity: cal, boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
          <div style={{height: 100, background: C.red}} />
          {[170, 700].map((x) => (<div key={x} style={{position: 'absolute', top: 22, left: x, width: 26, height: 60, borderRadius: 14, background: C.navy}} />))}
          <div style={{position: 'absolute', left: 30, top: 130, width: 320, textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 250, lineHeight: 1.2, color: day === 10 ? C.red : C.navy, transform: `scale(${lastPulse})`}}>{day}</div>
          {Array.from({length: 10}).map((_, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const x = 380 + col * 94, y = 160 + row * 114;
            const n = i + 1;
            const state = n < day ? 'past' : n === day ? 'cur' : 'fut';
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: 18, background: state === 'cur' ? C.red : '#C9D1D6', color: state === 'cur' ? '#fff' : C.gray, fontFamily: FONT_LAT, fontWeight: 800, fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
                {state === 'past' && <Cross x={x} y={y} s={84} p={clamp((f - (8 + n * 7)) / 7, 0, 1) + 0.0} />}
              </React.Fragment>
            );
          })}
        </div>
        {/* Boîte mail */}
        <div style={{position: 'absolute', left: SAFE.left, top: 1160, width: CW, height: 440, borderRadius: 40, background: '#33414B', border: `4px solid ${C.gray}`, transform: `translateY(${(1 - mail) * 160}px)`, opacity: mail, overflow: 'hidden'}}>
          <svg width={110} height={90} viewBox="0 0 110 90" style={{position: 'absolute', right: 34, top: 28}}>
            <rect x={5} y={8} width={100} height={74} rx={12} fill="none" stroke={C.grayXL} strokeWidth={7} />
            <polyline points="10,16 55,52 100,16" fill="none" stroke={C.grayXL} strokeWidth={7} strokeLinejoin="round" />
          </svg>
          {arrive > 0.2 && (
            <div style={{position: 'absolute', right: 20, top: 16, width: 54, height: 54, borderRadius: 27, background: C.red, color: '#fff', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${arrive})`}}>1</div>
          )}
          {[0, 1].map((i) => (<div key={i} style={{position: 'absolute', left: 36, right: 36, top: 290 + i * 70, height: 28, borderRadius: 14, background: 'rgba(255,255,255,0.10)'}} />))}
          <div style={{position: 'absolute', left: 24, top: 130, width: CW - 48 - 8, height: 130, borderRadius: 24, background: C.paper, transform: `translateX(${(1 - arrive) * 1000 + shakeMail}px)`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 22, padding: '0 28px', direction: 'rtl', boxShadow: `0 0 0 6px ${C.red}`}}>
            <svg width={62} height={62} viewBox="0 0 62 62" style={{flexShrink: 0}}>
              <rect x={4} y={4} width={54} height={54} rx={8} fill="#6B8F71" />
              {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (<rect key={r + '_' + c} x={11 + c * 15} y={11 + r * 15} width={11} height={11} fill="#E8ECEE" />)))}
            </svg>
            <span dir="ltr" style={{fontFamily: FONT_LAT, fontWeight: 700, fontSize: 38, color: C.navy, whiteSpace: 'nowrap', direction: 'ltr', unicodeBidi: 'isolate'}}>{T.email}</span>
          </div>
        </div>
      </Shake>
    </AbsoluteFill>
  );
};

/* ───────────── Scène 3 : chiffres contradictoires ───────────── */
const AMOUNTS = ['12,1M', '12,6M', '11,9M'];
const TILTS = [-2.5, 1.8, -1.2];
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const eq = sp(f, 78, SNAP, 14);
  return (
    <AbsoluteFill>
      <Bg kind="before" />
      <Shake amp={3.5}>
        <Caption text={T.s3} top={170} size={70} mode="before" accentWords={['مختلف']} accent={C.red} stagger={2} />
        {AMOUNTS.map((a, i) => {
          const start = 8 + i * 9;
          const p = sp(f, start, SNAP, 14);
          const circ = ease(f, start + 26, start + 44);
          const x = SAFE.left + (2 - i) * 300; // 1er fichier à droite (lecture RTL)
          const bob = Math.sin(f / 5 + i * 2) * 8;
          const jit = (random('c' + i + f) - 0.5) * 3;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: 570, width: 270, height: 680, transform: `translateY(${(1 - p) * 220}px) rotate(${TILTS[i] + jit * 0.2}deg)`, opacity: p}}>
              <div style={{position: 'absolute', inset: 0, borderRadius: 28, background: C.paper, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.5)'}}>
                <div style={{height: 70, background: '#6B8F71', display: 'flex', gap: 10, padding: '0 20px', alignItems: 'center'}}>
                  {[0, 1, 2].map((k) => (<div key={k} style={{width: 36, height: 22, borderRadius: 5, background: 'rgba(255,255,255,0.75)'}} />))}
                </div>
                <div style={{position: 'absolute', top: 92, right: 22, left: 22, textAlign: 'center', direction: 'rtl', fontFamily: FONT_AR, fontWeight: 800, fontSize: 46, lineHeight: 1.25, color: C.navy}}>{T.kpiCA}</div>
                <div dir="ltr" style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 72, color: C.navy}}>{a}</div>
                <div dir="ltr" style={{position: 'absolute', top: 340, width: '100%', textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 700, fontSize: 42, color: C.gray}}>MAD</div>
                {Array.from({length: 6}).map((_, r) => (
                  <div key={r} style={{position: 'absolute', left: 22, top: 440 + r * 38, width: 60 + random('w' + i + r) * 150, height: 16, borderRadius: 8, background: '#C3CBD0'}} />
                ))}
              </div>
              <svg width={330} height={170} viewBox="-165 -85 330 170" style={{position: 'absolute', left: -30, top: 190, overflow: 'visible'}}>
                <ellipse rx={142} ry={64} fill="none" stroke={C.red} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform="rotate(-5)" />
              </svg>
              <div style={{position: 'absolute', right: -14, top: -78 + bob, fontFamily: FONT_LAT, fontWeight: 800, fontSize: 130, color: C.red, transform: `rotate(${12 + i * 6}deg) scale(${ease(f, start + 20, start + 28)})`, textShadow: '0 6px 20px rgba(0,0,0,0.5)'}}>?</div>
            </div>
          );
        })}
        <div dir="ltr" style={{position: 'absolute', left: SAFE.left, width: CW, top: 1330, textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 210, lineHeight: 1, color: C.red, opacity: eq, transform: `scale(${0.5 + 0.5 * eq}) rotate(${Math.sin(f / 3) * 2}deg)`}}>≠</div>
      </Shake>
    </AbsoluteFill>
  );
};

/* ───────────── Scène 4 : la décision en retard ───────────── */
const PTS: [number, number][] = [[110, 1130], [240, 1190], [320, 1160], [470, 1300], [560, 1270], [700, 1410], [780, 1380], [900, 1520]];
const partial = (t: number) => {
  const segs = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let target = total * t;
  const out: [number, number][] = [PTS[0]];
  for (let i = 0; i < segs.length; i++) {
    if (target >= segs[i]) { out.push(PTS[i + 1]); target -= segs[i]; }
    else { const r = target / segs[i]; out.push([PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * r, PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * r]); break; }
  }
  return out;
};

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const clock = sp(f, 2, SNAP, 14);
  const t = ease(f, 14, 72, 0, 1);
  const pts = partial(t);
  const last = pts[pts.length - 1], prev = pts[pts.length - 2] ?? pts[0];
  const ang = (Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180) / Math.PI;
  const tag = sp(f, 8, SNAP, 14);
  const fade = ease(f, 38, 78);
  const minuteA = f * 26, hourA = f * 2.2;
  const R = 210;
  return (
    <AbsoluteFill>
      <Bg kind="before" />
      <Shake amp={4.5}>
        <Caption text={T.s4} top={170} size={80} mode="before" accentWords={['كيتأخر…', 'كتمشي']} accent={C.red} stagger={3} />
        <div style={{position: 'absolute', left: CX - R - 20, top: 560, width: 2 * R + 40, height: 2 * R + 40, transform: `scale(${clock})`, opacity: clock}}>
          <svg width={2 * R + 40} height={2 * R + 40} viewBox={`${-R - 20} ${-R - 20} ${2 * R + 40} ${2 * R + 40}`}>
            <circle r={R} fill={C.navy} stroke={C.grayL} strokeWidth={16} />
            {Array.from({length: 12}).map((_, i) => (<line key={i} x1={0} y1={-R + 20} x2={0} y2={-R + (i % 3 === 0 ? 62 : 44)} stroke={C.grayXL} strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />))}
            <path d={`M 0 0 L 0 ${-R + 40} A ${R - 40} ${R - 40} 0 0 1 ${(R - 40) * Math.sin(0.9)} ${-(R - 40) * Math.cos(0.9)} Z`} fill="rgba(230,57,70,0.18)" transform={`rotate(${minuteA})`} />
            <line x1={0} y1={0} x2={0} y2={-R + 100} stroke={C.white} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hourA})`} />
            <line x1={0} y1={0} x2={0} y2={-R + 46} stroke={C.red} strokeWidth={9} strokeLinecap="round" transform={`rotate(${minuteA})`} />
            <circle r={18} fill={C.red} />
          </svg>
        </div>
        {/* flèche rouge qui descend */}
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <line x1={SAFE.left} x2={940} y1={1560} y2={1560} stroke={C.gray} strokeWidth={4} strokeDasharray="14 12" />
          <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.red} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
          {t > 0.02 && <polygon points="0,-44 52,0 0,44" fill={C.red} transform={`translate(${last[0]} ${last[1]}) rotate(${ang})`} />}
        </svg>
        {/* étiquette « فرصة » qui s'efface */}
        <div style={{position: 'absolute', left: 120, top: 1005, transform: `translate(${-fade * 50}px, ${-fade * 70}px) rotate(${-6 - fade * 12}deg) scale(${tag * (1 - fade * 0.25)})`, opacity: (1 - fade) * tag, filter: `blur(${fade * 14}px)`}}>
          <div style={{background: C.paper, color: C.navy, borderRadius: 24, padding: '4px 54px 8px', fontFamily: FONT_AR, fontWeight: 900, fontSize: 72, border: `6px solid ${C.teal}`, direction: 'rtl', boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>{T.opp}</div>
        </div>
      </Shake>
    </AbsoluteFill>
  );
};

/* ───────────── Transition : balayage turquoise ───────────── */
export const Wipe: React.FC<{at?: number}> = ({at = 420}) => {
  const f = useCurrentFrame();
  if (f < at - 15 || f > at + 16) return null;
  const e = Easing.inOut(Easing.cubic);
  const cover = e(clamp((f - (at - 14)) / 14, 0, 1));
  const uncover = e(clamp((f - at) / 14, 0, 1));
  const sk = 170, run = 1260 + 340;
  const xb = 1260 - cover * run, xa = 1260 - uncover * run;
  const poly = (a: number, b: number) => `polygon(${b + sk}px 0, ${a + sk}px 0, ${a}px 100%, ${b}px 100%)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: C.teal, clipPath: poly(xa, xb)}} />
      <AbsoluteFill style={{background: C.white, clipPath: poly(xb + 34, xb)}} />
      <AbsoluteFill style={{background: '#1FA095', clipPath: poly(xa + 40, xa)}} />
    </AbsoluteFill>
  );
};
