import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {C, CX, CW, SAFE, FONT_AR, FONT_UI, FONT_LAT} from './theme';
import {T} from './texts';
import {Caption, Mixed} from './Text';
import {Bg, Phone, Sparkline, sp, ease, clamp} from './Common';

const fmt = (v: number, d: number) => v.toFixed(d).replace('.', ',');

/* Carte KPI du tableau de bord mobile (maquette 556x1116) */
type KpiProps = {label: string; num: number; dec: number; unit?: string; pct?: boolean; chip?: string; neg?: boolean; y: number; start: number; seed: number; dim?: boolean};
const Kpi: React.FC<KpiProps> = ({label, num, dec, unit, pct, chip, neg, y, start, seed, dim}) => {
  const f = useCurrentFrame();
  const p = sp(f, start, {damping: 16, stiffness: 150}, 22);
  const v = num * ease(f, start + 4, start + 36);
  const bad = !!neg;
  return (
    <div style={{position: 'absolute', left: 20, top: y, width: 516, height: 220, borderRadius: 32, background: '#123348', border: `3px solid ${bad ? 'rgba(230,57,70,0.6)' : '#1E4A66'}`, overflow: 'hidden', transform: `translateX(${(1 - p) * 420}px)`, opacity: (dim ? 0.4 : 1) * p}}>
      <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 10, background: bad ? C.red : C.teal}} />
      <div style={{position: 'absolute', right: 34, top: 20, direction: 'rtl', fontFamily: FONT_UI, fontWeight: 700, fontSize: 44, color: '#A9C1CE'}}>{label}</div>
      {chip && <div dir="ltr" style={{position: 'absolute', left: 24, top: 24, fontFamily: FONT_LAT, fontWeight: 800, fontSize: 44, padding: '2px 20px', borderRadius: 30, background: bad ? C.red : C.teal, color: bad ? '#fff' : C.navy}}>{chip}</div>}
      <div dir="ltr" style={{position: 'absolute', right: 34, top: 94, display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: FONT_LAT, fontWeight: 800, color: C.white}}>
        <span style={{fontSize: 84, lineHeight: 1}}>{(neg ? '-' : '') + fmt(v, dec) + (pct ? '%' : unit && unit !== 'MAD' ? unit : unit === 'MAD' ? 'M' : '')}</span>
        {unit === 'MAD' && <span style={{fontSize: 42, color: '#A9C1CE'}}>MAD</span>}
      </div>
      <div style={{position: 'absolute', left: 28, bottom: 26}}><Sparkline w={110} h={52} color={bad ? C.red : C.teal} seed={seed} progress={ease(f, start + 10, start + 40)} down={bad} /></div>
    </div>
  );
};
const Y = [140, 376, 612, 848];

/* ───────────── Scène 5 : tout sur le téléphone ───────────── */
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const dot = 1 + 0.35 * Math.sin(f / 4);
  return (
    <AbsoluteFill>
      <Bg kind="after" />
      <Caption text={T.s5} top={170} size={72} accentWords={['دابا:']} delay={4} stagger={3} />
      <Phone>
        <div style={{position: 'absolute', right: 30, top: 66, display: 'flex', alignItems: 'center', gap: 14, direction: 'rtl', fontFamily: FONT_UI, fontWeight: 700, fontSize: 44, color: C.teal, opacity: ease(f, 10, 22)}}>
          <div style={{width: 22, height: 22, borderRadius: 11, background: C.teal, transform: `scale(${dot})`, boxShadow: `0 0 ${12 * dot}px ${C.teal}`}} />
          <span>{T.updated}</span>
        </div>
        <Kpi label={T.kpiCA} num={12.4} dec={1} unit="MAD" chip="+8%" y={Y[0]} start={16} seed={1} />
        <Kpi label={T.kpiMarge} num={31.2} dec={1} pct y={Y[1]} start={26} seed={2} />
        <Kpi label={T.kpiTreso} num={3.8} dec={1} unit="MAD" y={Y[2]} start={36} seed={3} />
        <Kpi label={T.kpiEcart} num={2.1} dec={1} pct neg y={Y[3]} start={46} seed={4} />
      </Phone>
    </AbsoluteFill>
  );
};

/* ───────────── Scène 6 : une seule source de vérité ───────────── */
const bez = (t: number, p0: number[], p1: number[], p2: number[], p3: number[]) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]);
};
const Icon: React.FC<{kind: number}> = ({kind}) => (
  <svg width={70} height={64} viewBox="0 0 70 64">
    {kind === 0 && (<g fill="none" stroke={C.teal} strokeWidth={5}><ellipse cx={35} cy={14} rx={24} ry={9} /><path d="M11 14v18c0 5 11 9 24 9s24-4 24-9V14" /><path d="M11 32v18c0 5 11 9 24 9s24-4 24-9V32" /></g>)}
    {kind === 1 && (<g fill="none" stroke={C.teal} strokeWidth={5}><rect x={8} y={6} width={54} height={52} rx={6} /><path d="M8 24h54M8 41h54M26 6v52M44 6v52" /></g>)}
    {kind === 2 && (<g fill={C.teal}><rect x={8} y={34} width={13} height={24} rx={3} /><rect x={28} y={20} width={13} height={38} rx={3} /><rect x={48} y={6} width={13} height={52} rx={3} /></g>)}
  </svg>
);

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const labels = ['ERP', 'Excel', T.sales];
  const target = [CX, 1010];
  const dash = sp(f, 36, {damping: 14, stiffness: 120}, 22);
  return (
    <AbsoluteFill>
      <Bg kind="after" />
      <Caption text={T.s6} top={170} size={76} accentWords={['وحدة', 'واحد.']} stagger={3} delay={2} />
      {/* lignes */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {labels.map((_, i) => {
          const sx = SAFE.left + (2 - i) * 300 + 135;
          const d = `M ${sx} 735 C ${sx} 880, ${target[0]} 860, ${target[0]} ${target[1]}`;
          const draw = ease(f, 10 + i * 5, 36 + i * 5);
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="rgba(46,196,182,0.25)" strokeWidth={10} />
              <path d={d} fill="none" stroke={C.teal} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
              {draw >= 1 && [0, 1, 2].map((k) => {
                const tt = ((f * 0.022 + k / 3 + i * 0.13) % 1);
                const pt = bez(tt, [sx, 735], [sx, 880], [target[0], 860], [target[0], target[1]]);
                return <circle key={k} cx={pt[0]} cy={pt[1]} r={11} fill="#fff" />;
              })}
            </g>
          );
        })}
      </svg>
      {labels.map((l, i) => {
        const p = sp(f, 4 + i * 5, {damping: 15, stiffness: 160}, 20);
        return (
          <div key={i} style={{position: 'absolute', left: SAFE.left + (2 - i) * 300, top: 520, width: 270, height: 215, borderRadius: 30, background: C.navy2, border: `4px solid ${C.teal}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, transform: `translateY(${(1 - p) * -120}px)`, opacity: p}}>
            <Icon kind={i} />
            <div dir={i === 2 ? 'rtl' : 'ltr'} style={{fontFamily: i === 2 ? FONT_AR : FONT_LAT, fontWeight: 800, fontSize: 56, color: C.white, lineHeight: 1.3}}>{l}</div>
          </div>
        );
      })}
      {/* tableau de bord unique */}
      <div style={{position: 'absolute', left: CX - 380, top: 1010, width: 760, height: 560, borderRadius: 44, background: '#102F45', border: `5px solid ${C.teal}`, boxShadow: `0 0 ${50 + 30 * Math.sin(f / 6)}px rgba(46,196,182,0.55)`, transform: `scale(${0.7 + 0.3 * dash})`, opacity: dash, transformOrigin: '50% 0%', overflow: 'hidden'}}>
        <div style={{height: 74, background: C.navy2, display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px', direction: 'rtl'}}>
          {[C.teal, '#fff', C.grayL].map((c, k) => (<div key={k} style={{width: 22, height: 22, borderRadius: 11, background: c}} />))}
        </div>
        <div style={{display: 'flex', gap: 22, padding: '28px 28px 0', direction: 'ltr'}}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{flex: 1, height: 130, borderRadius: 22, background: '#16405C', padding: 18}}>
              <div style={{width: 70 + k * 18, height: 18, borderRadius: 9, background: '#3C6E8C'}} />
              <div style={{marginTop: 22, width: 120, height: 34, borderRadius: 12, background: k === 1 ? C.teal : '#fff', opacity: 0.9, transform: `scaleX(${ease(f, 52 + k * 4, 66 + k * 4)})`, transformOrigin: 'left'}} />
            </div>
          ))}
        </div>
        <div style={{position: 'absolute', left: 40, right: 40, bottom: 34, height: 230, display: 'flex', alignItems: 'flex-end', gap: 22}}>
          {[0.45, 0.62, 0.5, 0.78, 0.66, 0.9, 1].map((h, k) => (
            <div key={k} style={{flex: 1, height: 230 * h * ease(f, 48 + k * 3, 66 + k * 3), borderRadius: 10, background: k === 6 ? C.teal : '#2E7FA3'}} />
          ))}
        </div>
      </div>
      <svg width={150} height={150} viewBox="0 0 150 150" style={{position: 'absolute', left: CX + 380 - 110, top: 960, transform: `scale(${sp(f, 62, {damping: 10, stiffness: 200}, 16)})`}}>
        <circle cx={75} cy={75} r={66} fill={C.teal} stroke={C.navy} strokeWidth={8} />
        <polyline points="42,78 66,102 110,52" fill="none" stroke={C.navy} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

/* ───────────── Scène 7 : l'alerte automatique ───────────── */
const Cursor: React.FC<{x: number; y: number; press: number}> = ({x, y, press}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
    <div style={{position: 'absolute', left: -46, top: -46, width: 92, height: 92, borderRadius: 46, background: 'rgba(255,255,255,0.35)', border: '4px solid #fff', transform: `scale(${1 - 0.25 * press})`}} />
    <svg width={60} height={80} viewBox="0 0 60 80" style={{position: 'absolute', left: -8, top: -6, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.5))'}}>
      <path d="M6 4 L6 62 L20 50 L30 74 L41 69 L31 46 L50 46 Z" fill="#fff" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  </div>
);

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const slide = sp(f, 12, {damping: 13, stiffness: 160}, 22);
  const ring = f > 18 && f < 44 ? Math.abs(Math.sin(f * 1.6)) : 0;
  const move = ease(f, 34, 54);
  const press = f >= 54 && f < 62 ? 1 : 0;
  const ripple = ease(f, 54, 72);
  const open = sp(f, 58, {damping: 200}, 20);
  const cx = interpolate(move, [0, 1], [470, 300]), cy = interpolate(move, [0, 1], [820, 190]);
  const curVis = ease(f, 30, 36) * (1 - ease(f, 76, 84));
  const h = 210 + (700 - 210) * open;
  const detail = ease(f, 70, 82);
  const bw = (v: number) => 380 * v;
  return (
    <AbsoluteFill>
      <Bg kind="after" />
      <Caption text={T.s7} top={170} size={72} accentWords={['تنبيه']} accent={C.teal} stagger={3} delay={2} />
      <Phone>
        <div style={{opacity: 1 - open * 0.7}}>
          <Kpi label={T.kpiCA} num={12.4} dec={1} unit="MAD" chip="+8%" y={Y[0]} start={-80} seed={1} dim />
          <Kpi label={T.kpiMarge} num={31.2} dec={1} pct y={Y[1]} start={-80} seed={2} dim />
          <Kpi label={T.kpiTreso} num={3.8} dec={1} unit="MAD" y={Y[2]} start={-80} seed={3} dim />
        </div>
        {/* notification qui glisse, puis détail ouvert */}
        <div style={{position: 'absolute', left: 20, top: 86, width: 516, height: h, borderRadius: 34, background: '#F3F7F9', transform: `translateY(${(1 - slide) * -300}px)`, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 0 ${ring * 10}px rgba(230,57,70,${0.35 * ring})`, overflow: 'hidden', direction: 'rtl'}}>
          <div style={{position: 'absolute', right: 26, left: 26, top: 22, fontFamily: FONT_AR, fontWeight: 800, fontSize: 46, lineHeight: 1.3, color: C.navy, opacity: 1 - detail}}>
            <Mixed text={T.notif} />
          </div>
          <div style={{position: 'absolute', inset: 0, opacity: detail, padding: '26px 28px'}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', direction: 'rtl'}}>
              <span style={{fontFamily: FONT_AR, fontWeight: 900, fontSize: 60, color: C.navy}}>{T.purchases}</span>
              <span dir="ltr" style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 48, background: C.red, color: '#fff', borderRadius: 30, padding: '2px 22px'}}>+8%</span>
            </div>
            <div style={{marginTop: 70, direction: 'rtl', fontFamily: FONT_UI, fontWeight: 700, fontSize: 44, color: C.gray}}>{T.budget}</div>
            <div style={{height: 56, width: bw(1) * ease(f, 74, 90), borderRadius: 14, background: C.teal, marginRight: 0, marginLeft: 'auto'}} />
            <div dir="ltr" style={{textAlign: 'right', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 44, color: C.navy, marginTop: 6}}>2,0M MAD</div>
            <div style={{marginTop: 46, direction: 'rtl', fontFamily: FONT_UI, fontWeight: 700, fontSize: 44, color: C.gray}}>{T.actual}</div>
            <div style={{display: 'flex', flexDirection: 'row-reverse', width: bw(1.08), marginLeft: 'auto', height: 56}}>
              <div style={{width: bw(1) * ease(f, 78, 92), height: 56, background: C.navy, borderRadius: '0 14px 14px 0'}} />
              <div style={{width: bw(0.08) * ease(f, 90, 98), height: 56, background: C.red, borderRadius: '14px 0 0 14px'}} />
            </div>
            <div dir="ltr" style={{textAlign: 'right', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 44, color: C.red, marginTop: 6}}>2,16M MAD</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 260 - 90 * ripple, top: 190 - 90 * ripple, width: 180 * ripple, height: 180 * ripple, borderRadius: '50%', border: `6px solid ${C.teal}`, opacity: ripple > 0 && ripple < 1 ? 1 - ripple : 0}} />
        <div style={{opacity: curVis}}><Cursor x={cx} y={cy} press={press} /></div>
      </Phone>
    </AbsoluteFill>
  );
};

/* ───────────── Scène 8 : appel à l'action ───────────── */
type S8T = {a: number; fadeA: number; b: number; btn: number; pulse: number; tap: number};
export const S8: React.FC<{t?: S8T}> = ({t = {a: 20, fadeA: 44, b: 46, btn: 40, pulse: 58, tap: 72}}) => {
  const f = useCurrentFrame();
  const letters = T.brand.split('');
  const btn = sp(f, t.btn, {damping: 12, stiffness: 150}, 20);
  const pulse = f > t.pulse ? 1 + 0.05 * Math.sin(f / 3) : 1;
  const tapR = ease(f, t.tap, t.tap + 16);
  const bar = ease(f, 14, 36);
  return (
    <AbsoluteFill>
      <Bg kind="cta" />
      <div dir="ltr" style={{position: 'absolute', left: SAFE.left, width: CW, top: 300, textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 800, fontSize: 128, lineHeight: 1.1, color: C.white, whiteSpace: 'nowrap'}}>
        {letters.map((ch, i) => {
          const p = sp(f, 2 + i * 2, {damping: 14, stiffness: 170}, 16);
          return <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 60}px)`, color: i >= 4 ? C.teal : C.white}}>{ch}</span>;
        })}
      </div>
      <div style={{position: 'absolute', left: CX - 220, top: 460, width: 440 * bar, height: 10, borderRadius: 5, background: C.teal, marginLeft: 220 * (1 - bar)}} />
      <Caption text={T.sub} top={510} size={64} delay={12} stagger={3} weight={700} />
      <div dir="ltr" style={{position: 'absolute', left: SAFE.left, width: CW, top: 700, textAlign: 'center', fontFamily: FONT_LAT, fontWeight: 700, fontSize: 68, color: C.teal, opacity: ease(f, 18, 30), transform: `translateY(${(1 - ease(f, 18, 30)) * 30}px)`}}>{T.handle}</div>
      <Caption text={T.s8a} top={930} size={68} delay={t.a} stagger={3} fadeOutAt={t.fadeA} accentWords={['13']} />
      <Caption text={T.s8b} top={930} size={68} delay={t.b} stagger={3} accentWords={['تابعني']} />
      <div style={{position: 'absolute', left: CX - 280, top: 1400, width: 560, height: 160, borderRadius: 80, background: C.teal, boxShadow: `0 0 ${50 * pulse}px rgba(46,196,182,0.6)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, transform: `scale(${btn * pulse})`, opacity: btn, direction: 'rtl'}}>
        <span style={{fontFamily: FONT_AR, fontWeight: 900, fontSize: 84, color: C.navy}}>{T.follow}</span>
        <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={22} r={13} fill={C.navy} /><path d="M8 58c0-14 10-22 24-22s24 8 24 22z" fill={C.navy} /></svg>
      </div>
      <div style={{position: 'absolute', left: CX - 140 * tapR, top: 1480 - 140 * tapR, width: 280 * tapR, height: 280 * tapR, borderRadius: '50%', border: `6px solid #fff`, opacity: tapR > 0 && tapR < 1 ? 1 - tapR : 0}} />
    </AbsoluteFill>
  );
};
