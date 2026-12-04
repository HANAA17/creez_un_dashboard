import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Composition, Still, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Scene1, Scene2} from './scenes1';
import {Scene3} from './scene3';
import {Scene4, Scene5, Scene6} from './scenes456';
import {Cover} from './Cover';
import {C, SAFE} from './common';

const FACES: [string, string, FontFaceDescriptors][] = [
  ['Cairo', 'Cairo.ttf', {weight: '200 1000'}],
  ['Tajawal', 'Tajawal-Medium.ttf', {weight: '500'}],
  ['Tajawal', 'Tajawal-Bold.ttf', {weight: '700'}],
  ['Tajawal', 'Tajawal-ExtraBold.ttf', {weight: '800'}],
  ['Inter', 'Inter-Medium.otf', {weight: '500'}],
  ['Inter', 'Inter-Bold.otf', {weight: '600 700'}],
  ['Inter', 'Inter-ExtraBold.otf', {weight: '800'}],
];
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(FACES.map(([n, f, d]) => new FontFace(n, `url(${staticFile('fonts/' + f)})`, d).load())).then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
      continueRender(h);
    });
  }, [h]);
};

const BOUNDS = [120, 240, 390, 510, 600];
const BOUNDS_VOIX = [54, 105, 222, 336, 438];
const Wipe: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const p = (frame - (at - 8)) / 16;
  if (p <= 0 || p >= 1) return null;
  const x = interpolate(p, [0, 0.5, 1], [-1700, -250, 1300]);
  return (
    <>
      <div style={{position: 'absolute', top: -100, left: x - 70, width: 1600, height: 2200, background: C.white, transform: 'skewX(-10deg)', opacity: 0.9}} />
      <div style={{position: 'absolute', top: -100, left: x, width: 1600, height: 2200, background: C.teal, transform: 'skewX(-10deg)'}} />
    </>
  );
};

const Debug: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: SAFE.top, background: 'rgba(255,0,0,0.28)'}} />
    <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: SAFE.bottom, background: 'rgba(255,0,0,0.28)'}} />
    <div style={{position: 'absolute', right: 0, top: 0, width: SAFE.right, height: 1920, background: 'rgba(255,0,0,0.28)'}} />
  </AbsoluteFill>
);

export const Main: React.FC<{debug?: boolean}> = ({debug}) => {
  useFonts();
  const S = (from: number, dur: number, el: React.ReactNode) => <Sequence from={from} durationInFrames={dur} layout="none">{el}</Sequence>;
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      {S(0, 120, <Scene4 />)}
      {S(120, 120, <Scene1 />)}
      {S(240, 120, <Scene2 />)}
      {S(360, 150, <Scene3 />)}
      {S(510, 90, <Scene5 />)}
      {S(600, 90, <Scene6 />)}
      {BOUNDS.map((b) => <Wipe key={b} at={b} />)}
      {debug && <Debug />}
    </AbsoluteFill>
  );
};

export const MainVoix: React.FC<{debug?: boolean}> = ({debug}) => {
  useFonts();
  const S = (from: number, dur: number, el: React.ReactNode) => <Sequence from={from} durationInFrames={dur} layout="none">{el}</Sequence>;
  return (
    <AbsoluteFill style={{background: C.navy, overflow: 'hidden'}}>
      {S(0, 54, <Scene4 step={1.5} base={3} />)}
      {S(54, 51, <Scene1 />)}
      {S(105, 117, <Scene2 />)}
      {S(222, 114, <Sequence from={-18} layout="none"><Scene3 /></Sequence>)}
      {S(336, 102, <Scene5 />)}
      {S(438, 186, <Scene6 dAt={62} pressAt={132} />)}
      {BOUNDS_VOIX.map((b) => <Wipe key={b} at={b} />)}
      {debug && <Debug />}
    </AbsoluteFill>
  );
};

const CoverWrap: React.FC<{debug?: boolean}> = ({debug}) => {
  useFonts();
  return <AbsoluteFill><Cover />{debug && <Debug />}</AbsoluteFill>;
};

export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} durationInFrames={690} fps={30} width={1080} height={1920} defaultProps={{debug: false}} />
    <Composition id="MainVoix" component={MainVoix} durationInFrames={624} fps={30} width={1080} height={1920} defaultProps={{debug: false}} />
    <Still id="Cover" component={CoverWrap} width={1080} height={1920} defaultProps={{debug: false}} />
  </>
);
