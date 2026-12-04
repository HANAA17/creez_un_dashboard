import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Arrow, ClockFace, DocIcon} from './icons';
import {C, Caption, FONT, NavyBg, fmt, prog, ease, usePop} from './theme';

const Row: React.FC<{y: number; dir: 1 | -1; speed: number; f: number; opacity: number}> = ({y, dir, speed, f, opacity}) => {
  const unit = 330;
  const off = ((f * speed * dir) % unit + unit) % unit;
  return (
    <div style={{position: 'absolute', left: 0, top: y, width: 1080, height: 120, overflow: 'hidden', opacity}}>
      <div style={{position: 'absolute', left: -unit + off, top: 0, display: 'flex', alignItems: 'center'}}>
        {Array.from({length: 6}).map((_, i) => (
          <div key={i} style={{width: unit, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
            <DocIcon size={96} />
            <Arrow size={54} color={C.teal} />
            <DocIcon size={96} color={C.teal} />
          </div>
        ))}
      </div>
    </div>
  );
};

const KeyChip: React.FC<{label: string; active: boolean}> = ({label, active}) => (
  <div style={{padding: '8px 26px', borderRadius: 16, fontSize: 40, fontWeight: 800, fontFamily: FONT, background: active ? C.teal : C.navy2, color: active ? C.navy : C.grey, border: `4px solid ${active ? C.teal : C.navy3}`, transform: `translateY(${active ? 6 : 0}px)`}}>{label}</div>
);

export const Scene2: React.FC<{noCaption?: boolean}> = ({noCaption}) => {
  const f = useCurrentFrame();
  const clockIn = usePop(2, 11, 150);
  const counter = prog(f, 4, 52, ease);
  const hours = counter * 6;
  const label = counter >= 1 ? '6' : fmt(hours, 1);
  const cnt = usePop(4, 10, 180);
  const pulse = counter >= 1 ? 1 + 0.04 * Math.sin((f - 52) * 0.5) : 1;
  const chipPhase = Math.floor(f / 6) % 2 === 0;
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <NavyBg />
      {/* horloge */}
      <div style={{position: 'absolute', left: 285, top: 410, transform: `scale(${clockIn})`}}>
        <ClockFace size={400} min={f * 31} hour={f * 31 / 12} />
      </div>
      {/* compteur */}
      <div style={{position: 'absolute', left: 30, width: 910, top: 840, textAlign: 'center', transform: `scale(${cnt * pulse})`}}>
        <span style={{fontSize: 190, fontWeight: 900, color: C.red, letterSpacing: -4, fontVariantNumeric: 'tabular-nums'}}>{label}</span>
        <span style={{fontSize: 100, fontWeight: 800, color: C.white, marginLeft: 18}}> h / mois</span>
      </div>
      {/* touches */}
      <div style={{position: 'absolute', left: 30, width: 910, top: 1110, display: 'flex', gap: 28, justifyContent: 'center', alignItems: 'center'}}>
        <KeyChip label="Ctrl + C" active={chipPhase} />
        <KeyChip label="Ctrl + V" active={!chipPhase} />
      </div>
      {/* icônes copier-coller qui se répètent */}
      <Row y={1250} dir={1} speed={9} f={f} opacity={prog(f, 0, 10)} />
      <Row y={1390} dir={-1} speed={12} f={f} opacity={prog(f, 4, 14)} />
      <Row y={1530} dir={1} speed={15} f={f} opacity={prog(f, 8, 18) * 0.9} />
      {!noCaption && <Caption lines={['Avant : des heures de', 'copier-coller chaque mois']} />}
    </AbsoluteFill>
  );
};
