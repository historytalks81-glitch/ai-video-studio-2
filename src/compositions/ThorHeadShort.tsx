import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { ThorHeadScene } from "../scenes/ThorHeadScene";
import { OverlayHUD } from "../components/OverlayHUD";

export const ThorHeadShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: "#140e10" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        camera={{ fov: 46, near: 0.1, far: 120, position: [0, 1.42, 7.2] }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          preserveDrawingBuffer: true,
        }}
      >
        <ThorHeadScene t={t} />
      </ThreeCanvas>

      <OverlayHUD t={t} />

      {/* Pre-bundled VO + beat-locked cinematic score & SFX bed — zero post-editing needed */}
      <Audio src={staticFile("audio/vo.mp3")} volume={1.0} />
      <Audio src={staticFile("audio/sfx_bed.wav")} volume={0.85} />
    </AbsoluteFill>
  );
};
