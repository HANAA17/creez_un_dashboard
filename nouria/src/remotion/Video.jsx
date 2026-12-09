import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Fonts, FONT } from './Fonts.jsx';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

const SceneImage = ({ scene, index, props }) => {
  const frame = useCurrentFrame();
  const { fadeFrames, fps, zoom } = props;
  const off = index > 0 ? fadeFrames : 0;
  const total = scene.durFrames + off;
  const opacity = index > 0 ? interpolate(frame, [0, fadeFrames], [0, 1], clamp) : 1;
  const t = interpolate(frame, [0, total], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const s = zoom[0] + (zoom[1] - zoom[0]) * t;
  const dir = index % 2 === 0 ? 1 : -1;
  const px = dir * interpolate(t, [0, 1], [-10, 10]);          // panoramique léger (px)
  const py = interpolate(t, [0, 1], [8, -8]);
  const pulse = 0.14 + 0.12 * Math.sin((frame / fps) * Math.PI * 1.1 + index);  // lueur qui pulse
  const src = staticFile(scene.image);
  const imgStyle = { width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${px}px, ${py}px) scale(${s})` };
  return (
    <AbsoluteFill style={{ opacity, background: '#000' }}>
      <Img src={src} style={imgStyle} />
      {/* bloom : ne garde que les zones lumineuses (lanternes, écrans, tête bleue) et les fait respirer */}
      {props.bloom && <Img src={src} style={{ ...imgStyle, position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: pulse, filter: 'blur(16px) brightness(1.5) contrast(1.9)' }} />}
    </AbsoluteFill>
  );
};

const Subtitles = ({ scene, bottom }) => {
  const frame = useCurrentFrame();
  const cue = scene.cues.find((c) => frame >= c.from && frame < c.to);
  if (!cue) return null;
  const k = frame - cue.from;
  const sc = interpolate(k, [0, 4], [0.92, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const op = interpolate(k, [0, 3], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, bottom, display: 'flex', justifyContent: 'center', opacity: op, transform: `scale(${sc})` }}>
      <div dir="rtl" style={{
        fontFamily: FONT, fontWeight: 700, fontSize: 74, lineHeight: 1.4, textAlign: 'center', color: '#fff',
        WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', textShadow: '0 4px 14px rgba(0,0,0,0.9)',
      }}>{cue.text}</div>
    </div>
  );
};

const PhenomenonName = ({ scene, name }) => {
  const frame = useCurrentFrame();
  const from = scene.nameFrom;
  if (frame < from) return null;
  const k = frame - from;
  const op = interpolate(k, [0, 8], [0, 1], clamp);
  const sc = interpolate(k, [0, 14], [0.85, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const glow = 0.55 + 0.25 * Math.sin(k / 9);
  const fs = name.length <= 20 ? Math.min(132, Math.floor(940 / (name.length * 0.58))) : 132; // nom court : une seule ligne, sans toucher Nouria
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 290, background: `linear-gradient(to bottom, rgba(0,0,0,${0.45 * op}) 0%, rgba(0,0,0,${0.45 * op}) 45%, rgba(0,0,0,0) 70%)` }}>
      <div dir="ltr" style={{
        width: 940, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: fs, lineHeight: 1.08, color: '#fff',
        opacity: op, transform: `scale(${sc})`,
        textShadow: `0 0 ${30 * glow}px rgba(255,190,90,${glow}), 0 0 70px rgba(255,190,90,0.35), 0 6px 18px #000`,
      }}>{name}</div>
    </AbsoluteFill>
  );
};

export const Video = (props) => {
  const frame = useCurrentFrame();
  const { scenes, fadeFrames, totalFrames, music, musicVolume, signature, phenomenon, subtitleBottom, fps } = props;
  const endFade = interpolate(frame, [totalFrames - 18, totalFrames], [0, 1], clamp);
  const mv = (f) => musicVolume * interpolate(f, [0, fps], [0, 1], clamp) * interpolate(f, [totalFrames - 2 * fps, totalFrames], [1, 0], clamp);
  return (
    <Fonts>
      <AbsoluteFill style={{ background: '#000' }}>
        {scenes.map((s, i) => {
          const off = i > 0 ? fadeFrames : 0;
          return (
            <Sequence key={'v' + i} from={s.startFrame - off} durationInFrames={s.durFrames + off}>
              <SceneImage scene={s} index={i} props={props} />
            </Sequence>
          );
        })}
        {scenes.map((s, i) => s.nameFrom != null && (
          <Sequence key={'n' + i} from={s.startFrame} durationInFrames={s.durFrames}><PhenomenonName scene={s} name={phenomenon} /></Sequence>
        ))}
        {scenes.map((s, i) => (
          <Sequence key={'s' + i} from={s.startFrame} durationInFrames={s.durFrames}><Subtitles scene={s} bottom={subtitleBottom} /></Sequence>
        ))}
        {scenes.map((s, i) => (
          <Sequence key={'a' + i} from={s.startFrame + s.leadFrames} durationInFrames={s.durFrames}><Audio src={staticFile(s.audio)} /></Sequence>
        ))}
        {music && <Audio src={staticFile(music)} loop volume={mv} />}
        <div style={{ position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 46, color: 'rgba(255,255,255,0.6)', textShadow: '0 0 18px rgba(70,120,255,0.8)' }}>{signature}</div>
        <AbsoluteFill style={{ background: '#000', opacity: endFade }} />
      </AbsoluteFill>
    </Fonts>
  );
};
