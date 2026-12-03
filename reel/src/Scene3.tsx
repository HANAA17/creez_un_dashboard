import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CheckCircle, Cursor, RefreshIcon} from './icons';
import {C, Caption, FONT, NavyBg, easeOut, ease, fmt, lerp, prog, usePop} from './theme';

const NB = ' ';
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const BUDGET = [52, 55, 58, 60, 62, 64, 63, 66, 68, 70, 72, 76];
const REEL0 = [49, 56, 55, 63, 60, 67, 61, 69, 66, 73, 70, 79];
const REEL1 = [53, 58, 61, 66, 65, 70, 66, 73, 71, 77, 76, 84];
const TREND = [30, 36, 34, 42, 46, 44, 52, 58, 56, 66, 72, 80];

const Card: React.FC<{start: number; style: React.CSSProperties; children: React.ReactNode}> = ({start, style, children}) => {
  const p = usePop(start, 13, 170);
  return (
    <div style={{background: '#fff', borderRadius: 26, boxShadow: '0 6px 18px rgba(15,42,61,0.12)', transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5), boxSizing: 'border-box', ...style}}>
      {children}
    </div>
  );
};

const Kpi: React.FC<{label: string; value: string; sub?: string; subColor?: string; accent: string; start: number}> = ({label, value, sub, subColor, accent, start}) => (
  <Card start={start} style={{width: 424, height: 180, padding: '20px 26px', position: 'relative', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, background: accent}} />
    <div style={{fontSize: 28, fontWeight: 600, color: '#5B7083'}}>{label}</div>
    <div style={{fontSize: 56, fontWeight: 900, color: C.ink, letterSpacing: -1.5, marginTop: 6, whiteSpace: 'nowrap'}}>{value}</div>
    {sub && <div style={{fontSize: 30, fontWeight: 800, color: subColor, marginTop: 2}}>{sub}</div>}
  </Card>
);

export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  // mise à jour des chiffres après le clic (image 126 → 146)
  const u = prog(f, 126, 146, easeOut);
  const ca = lerp(12.4, 13.1, u);
  const marge = lerp(31.2, 32.0, u);
  const ecart = lerp(-2.1, -1.4, u);
  const treso = lerp(3.8, 4.2, u);
  const delta = Math.round(lerp(8, 9, u));

  // curseur et clic
  const BX = 485;
  const BY = 1564;
  const mv = prog(f, 96, 122, ease);
  const cx = lerp(820, BX + 70, mv);
  const cy = lerp(1180, BY + 14, mv);
  const click = f >= 124 && f < 132;
  const press = click ? 0.94 : 1;
  const ripple = prog(f, 124, 142, easeOut);
  const spin = prog(f, 126, 148, ease) * 360;
  const btnIn = usePop(86, 12, 190);

  // histogramme
  const chartW = 800;
  const chartH = 270;
  const gw = chartW / 12;

  // courbe
  const pts = TREND.map((v, i) => [i * (800 / 11) + 20, 190 - (v / 100) * 170] as const);
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const drawn = prog(f, 66, 96, ease);
  const len = 1000;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <NavyBg />
      {/* panneau tableau de bord */}
      <div style={{position: 'absolute', left: 30, top: 385, width: 910, height: 1256, background: C.grey, borderRadius: 40, padding: 22, boxSizing: 'border-box', boxShadow: '0 30px 80px rgba(0,0,0,0.45)'}}>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 18, width: 866}}>
          <Kpi label="Chiffre d’affaires" value={`${fmt(ca)}${NB}M${NB}MAD`} sub={`+${delta}${NB}%`} subColor={C.teal} accent={C.teal} start={14} />
          <Kpi label="Marge brute" value={`${fmt(marge)}${NB}%`} accent={C.navy3} start={20} />
          <Kpi label="Écart budget" value={`${fmt(ecart).replace('-', '−')}${NB}%`} sub={u > 0.5 ? 'En amélioration' : 'Sous le budget'} subColor={u > 0.5 ? C.teal : C.red} accent={C.red} start={26} />
          <Kpi label="Trésorerie" value={`${fmt(treso)}${NB}M${NB}MAD`} accent={C.navy3} start={32} />
        </div>

        {/* histogramme Budget vs Réel */}
        <Card start={40} style={{marginTop: 18, width: 866, height: 430, padding: '20px 22px'}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{fontSize: 30, fontWeight: 800, color: C.ink}}>Budget vs Réel</div>
            <div style={{display: 'flex', gap: 22, fontSize: 24, fontWeight: 700, color: '#5B7083', alignItems: 'center'}}>
              <span><span style={{display: 'inline-block', width: 20, height: 20, background: '#B6C3CE', borderRadius: 5, marginRight: 8, verticalAlign: -2}} />Budget</span>
              <span><span style={{display: 'inline-block', width: 20, height: 20, background: C.teal, borderRadius: 5, marginRight: 8, verticalAlign: -2}} />Réel</span>
            </div>
          </div>
          <svg width={chartW + 20} height={chartH + 60} style={{marginTop: 8}}>
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1="0" x2={chartW} y1={chartH - i * 80 + 0.5} y2={chartH - i * 80 + 0.5} stroke="#E3EAEF" strokeWidth="2" />
            ))}
            {MONTHS.map((m, i) => {
              const gp = prog(f, 50 + i * 2, 70 + i * 2, easeOut);
              const real = lerp(REEL0[i], REEL1[i], u);
              const h1 = (BUDGET[i] / 90) * chartH * gp;
              const h2 = (real / 90) * chartH * gp;
              return (
                <g key={i} transform={`translate(${i * gw + 6},0)`}>
                  <rect x="0" y={chartH - h1} width={gw / 2 - 5} height={h1} rx="5" fill="#B6C3CE" />
                  <rect x={gw / 2 - 2} y={chartH - h2} width={gw / 2 - 5} height={h2} rx="5" fill={C.teal} />
                  <text x={gw / 2 - 4} y={chartH + 38} fontSize="26" fontWeight="700" fill="#5B7083" textAnchor="middle" fontFamily={FONT}>{m}</text>
                </g>
              );
            })}
          </svg>
        </Card>

        {/* courbe de tendance */}
        <Card start={58} style={{marginTop: 18, width: 866, height: 240, padding: '14px 22px'}}>
          <div style={{fontSize: 30, fontWeight: 800, color: C.ink}}>Tendance du chiffre d’affaires</div>
          <svg width={840} height={190} style={{marginTop: 0}}>
            <defs>
              <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.teal} stopOpacity="0.35" />
                <stop offset="100%" stopColor={C.teal} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${path} L820 190 L20 190 Z`} fill="url(#ar)" opacity={drawn} />
            <path d={path} fill="none" stroke={C.teal} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - drawn)} />
            {drawn > 0.98 && <circle cx={pts[11][0]} cy={pts[11][1]} r="11" fill="#fff" stroke={C.teal} strokeWidth="6" />}
          </svg>
        </Card>

        {/* bouton Actualiser */}
        <div style={{position: 'absolute', left: 22 + (866 - 440) / 2, top: 1124, width: 440, height: 110, transform: `scale(${btnIn * press})`}}>
          {f >= 124 && (
            <div style={{position: 'absolute', inset: -4, borderRadius: 40, border: `6px solid ${C.teal}`, transform: `scale(${1 + ripple * 0.35})`, opacity: 1 - ripple}} />
          )}
          <div style={{width: '100%', height: '100%', background: C.navy, borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, color: '#fff', fontSize: 44, fontWeight: 800, boxShadow: '0 10px 24px rgba(15,42,61,0.35)'}}>
            <RefreshIcon size={50} style={{transform: `rotate(${spin}deg)`}} />
            Actualiser
          </div>
        </div>
      </div>

      {f >= 90 && <Cursor x={cx} y={cy} scale={click ? 0.88 : 1} />}
      <Caption lines={['Maintenant : tout se met', 'à jour en un clic']} icon={f >= 124 ? <CheckCircle /> : <div style={{width: 90}} />} iconStart={126} />
    </AbsoluteFill>
  );
};
