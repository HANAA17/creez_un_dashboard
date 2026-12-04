import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, Easing} from 'remotion';
import {Background, C, Caption, FONT_LAT, SafeBox, T, clamp, usePop, BOX_W} from './common';

const fmt = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
const BUD = [8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14];
const ACT0 = [7, 9, 10, 9, 11, 10, 12, 12, 11, 14, 12, 13];
const ACT1 = [8, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15];

const Kpi: React.FC<{label: string; v0: number; v1: number; unit: string; d0: string; d1: string; red?: boolean; delay: number; upd: number; digits?: number; prefix?: string; w: number}> = ({label, v0, v1, unit, d0, d1, red, delay, upd, digits = 1, prefix = '', w}) => {
  const p = usePop(delay, 14, 120);
  const v = v0 + (v1 - v0) * upd;
  const flash = upd > 0 && upd < 1 ? 1 : 0;
  return (
    <div style={{width: w, height: 205, background: 'rgba(255,255,255,0.08)', border: `2px solid ${flash ? C.teal : 'rgba(46,196,182,0.35)'}`, borderRadius: 28, padding: '20px 28px', boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${0.9 + 0.1 * p})`}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'rtl'}}>
        <T size={38} weight={700} align="right" color={C.gray} lh={1.2} style={{whiteSpace: 'nowrap'}}>{label}</T>
        {d0 && <span dir="ltr" style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 34, color: C.teal}}>{upd > 0.5 ? d1 : d0}</span>}
      </div>
      <div dir="ltr" style={{unicodeBidi: 'isolate', display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14, justifyContent: 'flex-end', whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: FONT_LAT, fontWeight: 800, fontSize: 70, color: red ? '#ff6b76' : C.white, lineHeight: 1.1}}>{prefix}{fmt(v, digits)}{unit.startsWith('M') ? 'M' : unit}</span>
        {unit.startsWith('M') && <span style={{fontFamily: FONT_LAT, fontWeight: 700, fontSize: 40, color: C.gray}}>MAD</span>}
      </div>
    </div>
  );
};

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const upd = interpolate(frame, [110, 135], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const click = frame >= 106 && frame <= 116;
  const cardW = (BOX_W - 20) / 2;
  const chartP = interpolate(frame, [32, 72], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const lineP = interpolate(frame, [58, 90], [0, 1], clamp);
  const panelP = usePop(26, 16, 110);
  const btnP = usePop(70, 12, 140);
  // chart geometry
  const CW = BOX_W - 60, CH = 270, bw = 24, gap = (CW - 12 * bw * 2) / 12;
  const act = ACT0.map((a, i) => a + (ACT1[i] - a) * upd);
  const sc = (v: number) => (v / 16) * CH;
  const pts = act.map((a, i) => [i * (CW / 12) + CW / 24 + 0, CH - sc(a) - 8] as const);
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  // cursor
  const bx = BOX_W / 2, by = 1405;
  const cx = interpolate(frame, [80, 106], [BOX_W - 60, bx + 70], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cy = interpolate(frame, [80, 106], [1160, by + 20], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const cop = interpolate(frame, [78, 86], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Background />
      <SafeBox>
        <Caption text="دابا: كلشي كيتحدّث بكليك وحدة ✅" size={72} style={{position: 'absolute', top: 0, left: 0, width: BOX_W}} />
        {/* KPI */}
        <div dir="rtl" style={{position: 'absolute', top: 250, left: 0, width: BOX_W, display: 'flex', flexWrap: 'wrap', gap: 20}}>
          <Kpi w={cardW} label="رقم المعاملات" v0={12.4} v1={12.9} unit="M MAD" d0="+8%" d1="+11%" delay={6} upd={upd} />
          <Kpi w={cardW} label="الهامش" v0={31.2} v1={32.0} unit="%" d0="" d1="" delay={12} upd={upd} />
          <Kpi w={cardW} label="الفرق مع البودجي" v0={-2.1} v1={-1.4} unit="%" d0="" d1="" red delay={18} upd={upd} />
          <Kpi w={cardW} label="الخزينة" v0={3.8} v1={4.1} unit="M MAD" d0="" d1="" delay={24} upd={upd} />
        </div>
        {/* chart */}
        <div style={{position: 'absolute', top: 725, left: 0, width: BOX_W, height: 560, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(46,196,182,0.35)', borderRadius: 32, padding: '26px 30px', boxSizing: 'border-box', opacity: panelP, transform: `translateY(${(1 - panelP) * 40}px)`}}>
          <T size={46} weight={700} align="right" color={C.white} lh={1.2}>البودجي مقابل الواقع</T>
          <div dir="ltr" style={{position: 'relative', marginTop: 24, height: CH}}>
            <svg width={CW} height={CH + 4} style={{overflow: 'visible'}}>
              {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={CW} y1={CH - g * CH} y2={CH - g * CH} stroke="rgba(255,255,255,0.1)" />)}
              {BUD.map((b, i) => {
                const x0 = i * (CW / 12) + (CW / 12 - bw * 2 - 4) / 2;
                return (
                  <g key={i}>
                    <rect x={x0} y={CH - sc(b) * chartP} width={bw} height={sc(b) * chartP} rx="5" fill="#5f7f95" />
                    <rect x={x0 + bw + 4} y={CH - sc(act[i]) * chartP} width={bw} height={sc(act[i]) * chartP} rx="5" fill={C.teal} />
                  </g>
                );
              })}
              <path d={path} fill="none" stroke={C.white} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineP} />
              {lineP > 0.98 && pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="5" fill={C.navy} stroke={C.white} strokeWidth="3" />)}
            </svg>
          </div>
          <div dir="ltr" style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: FONT_LAT, fontWeight: 600, fontSize: 22, color: C.mute}}>
            {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map((m, i) => <span key={i} style={{width: CW / 12, textAlign: 'center'}}>{m}</span>)}
          </div>
          <div dir="rtl" style={{display: 'flex', gap: 30, marginTop: 18, justifyContent: 'flex-end', alignItems: 'center'}}>
            <span style={{display: 'flex', alignItems: 'center', gap: 10}}><i style={{width: 22, height: 22, borderRadius: 6, background: '#5f7f95', display: 'inline-block'}} /><T size={30} weight={600} color={C.gray} lh={1}>البودجي</T></span>
            <span style={{display: 'flex', alignItems: 'center', gap: 10}}><i style={{width: 22, height: 22, borderRadius: 6, background: C.teal, display: 'inline-block'}} /><T size={30} weight={600} color={C.gray} lh={1}>الواقع</T></span>
          </div>
        </div>
        {/* button */}
        <div style={{position: 'absolute', top: 1325, left: 0, width: BOX_W, display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative', background: C.teal, borderRadius: 36, padding: '18px 80px', transform: `scale(${(0.8 + 0.2 * btnP) * (click ? 0.93 : 1)})`, opacity: btnP, boxShadow: click ? 'none' : '0 10px 0 #1b8f84'}}>
            <T size={78} color={C.navy}>تحديث</T>
            {frame >= 108 && frame < 128 && (
              <div style={{position: 'absolute', left: '50%', top: '50%', width: 90 + (frame - 108) * 26, height: 90 + (frame - 108) * 26, marginLeft: -(45 + (frame - 108) * 13), marginTop: -(45 + (frame - 108) * 13), borderRadius: '50%', border: `4px solid ${C.white}`, opacity: 1 - (frame - 108) / 20}} />
            )}
          </div>
        </div>
        {/* cursor */}
        <svg width="90" height="90" viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, opacity: cop, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.5))'}}>
          <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14.5 20.7 L11.6 14 L17.5 14 Z" fill={C.white} stroke={C.navy} strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      </SafeBox>
    </AbsoluteFill>
  );
};
