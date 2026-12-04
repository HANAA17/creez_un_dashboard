import React from 'react';
import {AbsoluteFill, Composition, Sequence, Still} from 'remotion';
import {FontGate} from './Fonts';
import {W, H, FPS, SC, TOTAL} from './theme';
import {S1, S2, S3, S4, Wipe} from './ScenesBefore';
import {S5, S6, S7, S8} from './ScenesAfter';
import {Cover} from './Cover';

const Seg: React.FC<{r: readonly [number, number]; children: React.ReactNode}> = ({r, children}) => (
  <Sequence from={r[0]} durationInFrames={r[1] - r[0]} layout="none">
    <Sequence from={0} durationInFrames={r[1] - r[0]}><AbsoluteFill>{children}</AbsoluteFill></Sequence>
  </Sequence>
);

const Main: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{background: '#0F2A3D'}}>
      <Seg r={SC.s1}><S1 /></Seg>
      <Seg r={SC.s2}><S2 /></Seg>
      <Seg r={SC.s3}><S3 /></Seg>
      <Seg r={SC.s4}><S4 /></Seg>
      <Seg r={SC.s5}><S5 /></Seg>
      <Seg r={SC.s6}><S6 /></Seg>
      <Seg r={SC.s7}><S7 /></Seg>
      <Seg r={SC.s8}><S8 /></Seg>
      <Wipe />
    </AbsoluteFill>
  </FontGate>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Still id="Cover" component={() => <FontGate><Cover /></FontGate>} width={W} height={H} />
  </>
);
