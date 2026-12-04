import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Scene1} from './Scene1';
import {Scene2} from './Scene2';
import {C, Caption, Wipe} from './theme';

/** « Avant » : tableur chaotique puis horloge / compteur, sous une seule et même légende */
export const SceneAvant: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={70}><Scene1 noCaption /></Sequence>
    <Sequence from={66} durationInFrames={60}><Scene2 noCaption /></Sequence>
    <Sequence from={58} durationInFrames={16}><Wipe color={C.navy3} edge={C.red} /></Sequence>
    <Caption lines={['Avant : des heures de', 'copier-coller chaque mois']} />
  </AbsoluteFill>
);
