import React from "react";
import { Composition } from "remotion";
import syncData from "./data/sync.json";
import { ThorHeadShort } from "./compositions/ThorHeadShort";

export const RemotionRoot: React.FC = () => {
  const fps = syncData.fps || 60;
  const durationInFrames = Math.max(120, Math.round((syncData.durationSeconds || 9.4) * fps));

  return (
    <>
      <Composition
        id="ThorHeadShort"
        component={ThorHeadShort}
        durationInFrames={durationInFrames}
        fps={fps}
        width={1080}
        height={1920}
      />
    </>
  );
};
