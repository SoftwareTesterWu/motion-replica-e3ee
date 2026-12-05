import React from 'react';
import { Composition } from 'remotion';
import { Replica } from './Replica';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Replica"
        component={Replica}
        durationInFrames={900}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
