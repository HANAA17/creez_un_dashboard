import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CheckCircle, SparkIcon} from './icons';
import {C, Caption, FONT, MONO, NavyBg, easeOut, fmt, prog, usePop} from './theme';

const FN = C.teal;
const REF = '#7FC4F2';
const PUN = '#8FA7B8';
const TX = '#F2F6F8';
// CA Cumulé = TOTALYTD ( SUM ( Ventes[Montant] ), Calendrier[Date] )   (présentée sur plusieurs lignes)
const TOKENS: {t: string; c: string}[] = [
  {t: 'CA Cumulé', c: '#FFD27A'}, {t: ' = ', c: PUN}, {t: '\n', c: TX},
  {t: 'TOTALYTD', c: FN}, {t: ' (', c: PUN}, {t: '\n', c: TX},
  {t: '    SUM', c: FN}, {t: ' ( ', c: PUN}, {t: 'Ventes[Montant]', c: REF}, {t: ' ),', c: PUN}, {t: '\n', c: TX},
  {t: '    Calendrier[Date]', c: REF}, {t: '\n', c: TX},
  {t: ')', c: PUN},
];
const TOTAL = TOKENS.reduce((s, k) => s + k.t.length, 0);

export const Scene5: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.min(TOTAL, Math.max(0, Math.floor((f - 10) * 1.3)));
  const done = n >= TOTAL;
  const win = usePop(4, 14, 140);
  const ok = usePop(done ? 10 + Math.ceil(TOTAL / 1.3) + 2 : 9999, 8, 220);
  const res = prog(f, 80, 92, easeOut);
  let left = n;
  const shown: React.ReactNode[] = [];
  TOKENS.forEach((k, i) => {
    if (left <= 0) return;
    const s = k.t.slice(0, left);
    left -= s.length;
    shown.push(<span key={i} style={{color: k.c}}>{s}</span>);
  });
  const cursorOn = !done || Math.floor(f / 8) % 2 === 0;
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <NavyBg />
      {/* fenêtre d'éditeur */}
      <div style={{position: 'absolute', left: 50, top: 410, width: 880, height: 590, borderRadius: 32, overflow: 'hidden', background: '#0A1822', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', border: `3px solid ${C.navy3}`, transform: `scale(${0.88 + 0.12 * win})`, opacity: Math.min(1, win * 1.4)}}>
        <div style={{height: 80, background: '#12263A', display: 'flex', alignItems: 'center', padding: '0 26px', gap: 14}}>
          {['#E63946', '#FFD27A', '#3DDC84'].map((c) => (
            <div key={c} style={{width: 22, height: 22, borderRadius: 11, background: c}} />
          ))}
          <div style={{marginLeft: 20, padding: '8px 22px', background: '#0A1822', borderRadius: 12, fontSize: 28, fontWeight: 700, color: C.grey, fontFamily: MONO}}>CA_Cumule.dax</div>
          <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10, color: C.teal, fontSize: 26, fontWeight: 800}}>
            <SparkIcon size={38} /> Assistant IA
          </div>
        </div>
        <div style={{display: 'flex', padding: '32px 0 0 0'}}>
          <div style={{width: 80, textAlign: 'right', paddingRight: 24, color: '#4E6779', fontFamily: MONO, fontSize: 38, lineHeight: 1.62}}>
            {[1, 2, 3, 4, 5].map((l) => (<div key={l}>{l}</div>))}
          </div>
          <div style={{fontFamily: MONO, fontSize: 38, lineHeight: 1.62, whiteSpace: 'pre', paddingLeft: 6, minHeight: 330}}>
            {shown}
            <span style={{display: 'inline-block', width: 20, height: 44, background: C.teal, verticalAlign: -8, marginLeft: 3, opacity: cursorOn ? 1 : 0}} />
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 76, background: '#12263A', display: 'flex', alignItems: 'center', padding: '0 28px', fontSize: 28, fontWeight: 700, color: done ? C.green : C.mute, gap: 16}}>
          {done ? (<><div style={{transform: `scale(${ok})`, display: 'flex'}}><CheckCircle size={46} /></div>Formule valide</>) : 'Saisie en cours…'}
        </div>
      </div>
      {/* résultat */}
      <div style={{position: 'absolute', left: 50, top: 1070, width: 880, height: 190, borderRadius: 30, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 40px', gap: 30, opacity: res, transform: `translateY(${(1 - res) * 40}px)`, boxShadow: '0 20px 50px rgba(0,0,0,0.4)'}}>
        <div style={{flex: 1}}>
          <div style={{fontSize: 30, fontWeight: 600, color: '#5B7083'}}>CA Cumulé</div>
          <div style={{fontSize: 74, fontWeight: 900, color: C.ink, letterSpacing: -2}}>{fmt(12.4 * res)}{' '}M{' '}MAD</div>
        </div>
        <div style={{transform: `scale(${res})`}}><CheckCircle size={110} /></div>
      </div>
      <Caption lines={['Et l’IA m’aide à écrire', 'les formules']} icon={<SparkIcon />} />
    </AbsoluteFill>
  );
};
