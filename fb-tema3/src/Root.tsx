import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
import { sceneStarts } from './timings';

export const Root: React.FC = () => {
  const { total } = sceneStarts();
  return (
    <Composition
      id="Tema3"
      component={Video}
      durationInFrames={total}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
