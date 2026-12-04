import React from 'react';
import {AbsoluteFill, Composition, Sequence} from 'remotion';
import {Scene1} from './Scene1';
import {Scene2} from './Scene2';
import {Scene3} from './Scene3';
import {Scene4} from './Scene4';
import {Scene5} from './Scene5';
import {Scene6} from './Scene6';
import {Cover} from './Cover';
import {C, FONT, Guides, Wipe} from './theme';

// Découpage (30 fps) : 0-4 s | 4-8 s | 8-13 s | 13-17 s | 17-20 s | 20-24 s
// Ordre calé sur la voix (30 fps) : chaos | temps perdu | transformation | IA | 20 applications | appel à l'action
export const BOUNDS = [0, 108, 234, 342, 432, 504, 612];

export const Reel: React.FC<{guides?: boolean}> = ({guides = false}) => (
  <AbsoluteFill style={{background: C.navy, fontFamily: FONT}}>
    <Sequence from={BOUNDS[0]} durationInFrames={BOUNDS[1] - BOUNDS[0]}><Scene1 /></Sequence>
    <Sequence from={BOUNDS[1]} durationInFrames={BOUNDS[2] - BOUNDS[1]}><Scene2 /></Sequence>
    <Sequence from={BOUNDS[2]} durationInFrames={BOUNDS[3] - BOUNDS[2]}><Scene3 /></Sequence>
    <Sequence from={BOUNDS[3]} durationInFrames={BOUNDS[4] - BOUNDS[3]}><Scene5 /></Sequence>
    <Sequence from={BOUNDS[4]} durationInFrames={BOUNDS[5] - BOUNDS[4]}><Scene4 /></Sequence>
    <Sequence from={BOUNDS[5]} durationInFrames={BOUNDS[6] - BOUNDS[5]}><Scene6 /></Sequence>
    {/* transitions : balayage turquoise net avant le tableau de bord, balayages bleus ailleurs */}
    <Sequence from={BOUNDS[1] - 8} durationInFrames={16}><Wipe color={C.navy3} /></Sequence>
    <Sequence from={BOUNDS[2] - 8} durationInFrames={16}><Wipe color={C.teal} /></Sequence>
    <Sequence from={BOUNDS[3] - 8} durationInFrames={16}><Wipe color={C.navy3} edge={C.teal} /></Sequence>
    <Sequence from={BOUNDS[4] - 8} durationInFrames={16}><Wipe color={C.navy3} edge={C.teal} /></Sequence>
    <Sequence from={BOUNDS[5] - 8} durationInFrames={16}><Wipe color={C.teal} /></Sequence>
    {guides && <Guides />}
  </AbsoluteFill>
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={612} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{guides: false}} />
  </>
);
