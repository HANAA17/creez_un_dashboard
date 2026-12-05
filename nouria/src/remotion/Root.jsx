import React from 'react';
import { Composition, Still } from 'remotion';
import { Video } from './Video.jsx';
import { Cover } from './Cover.jsx';

const base = { fps: 30, width: 1080, height: 1920, scenes: [], totalFrames: 90 };

export const Root = () => (
  <>
    <Composition
      id="Video" component={Video} width={1080} height={1920} fps={30} durationInFrames={90}
      defaultProps={base}
      calculateMetadata={({ props }) => ({ durationInFrames: props.totalFrames, fps: props.fps, width: props.width, height: props.height })}
    />
    <Still id="Cover" component={Cover} width={1080} height={1920}
      defaultProps={{ image: '', hook: '', signature: '' }} />
  </>
);
