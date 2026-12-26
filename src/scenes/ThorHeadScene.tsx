import React from "react";
import { useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
  BrightnessContrast,
  HueSaturation,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import syncData from "../data/sync.json";
import { WakandaSet } from "../components/WakandaSet";
import { ThorRig, ThanosRig, HeroGauntletProp, WakandaAllies } from "../components/CharacterRigs";
import {
  VolumetricSmokePlumes,
  StormbreakerLightning,
  ImpactBurstVFX,
  FloatingEmbers,
} from "../components/CinematicVFX";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);

export const ThorHeadScene: React.FC<{ t: number }> = ({ t }) => {
  const { camera, scene } = useThree();
  const beats = syncData.beats;

  const idleBob = Math.sin(t * 4.6) * 0.035;

  // Determine active shot state deterministically from Whisper-synced beats
  let shot: 1 | 2 | 3 | 4 = 1;
  if (t >= beats.aftermathCut) shot = 4;
  else if (t >= beats.gauntletCut) shot = 3;
  else if (t >= beats.actionCut) shot = 2;

  // Defaults
  let thorPos: [number, number, number] = [-0.9, idleBob, 0];
  let thorRot: [number, number, number] = [0, 0.14, 0];
  let thorAxeAngle = -0.35;
  let thorExpr: "determined" | "fierce" | "solemn" = "determined";

  let thanosPos: [number, number, number] = [0.95, -idleBob * 0.6, -0.15];
  let thanosRot: [number, number, number] = [0, -0.16, 0];
  let thanosGauntletAngle = -0.15;
  let thanosExpr: "smug" | "shocked" | "defeated" = "smug";
  let thanosShowGauntlet = true;

  let boltIntensity = 0.85;
  let boltOrigin: [number, number, number] = [-0.25, 1.8, 0.25];
  let lightningLightIntensity = 2.0;
  let lightningLightPos: [number, number, number] = [-0.3, 2.0, 1.0];

  let gauntletPos: [number, number, number] = [0, 0.38, 2.15];
  let gauntletRot: [number, number, number] = [-0.28, 0.15, -0.25];
  let showHeroGauntlet = false;
  let stoneGlowIntensity = 0;

  let impactElapsed = -1;
  let mudSplashElapsed = -1;
  let fogColor = "#553424";
  let keyColor = "#ff9d56";
  let keyIntensity = 2.65;

  let camPos: [number, number, number] = [0, 1.42, 7.2];
  let camLook: [number, number, number] = [0, 1.24, 0];

  if (shot === 1) {
    // SHOT 1: Dramatic Hook Standoff ("What if Thor went for the head?")
    const p = clamp01(t / Math.max(0.1, beats.actionCut));
    thorPos = [-0.92, idleBob, 0.05];
    thorAxeAngle = -0.32 + Math.sin(t * 7.5) * 0.05;
    thorExpr = "determined";

    thanosPos = [0.98, -idleBob * 0.65, -0.18];
    thanosGauntletAngle = -0.14 + Math.sin(t * 3.8) * 0.07;
    thanosExpr = "smug";

    boltOrigin = [-0.15, 1.72, 0.35];
    boltIntensity = 0.95 + Math.sin(t * 28) * 0.2;
    lightningLightIntensity = 2.4 + Math.sin(t * 32) * 0.9;
    lightningLightPos = [-0.2, 1.9, 1.1];

    camPos = [0, 1.42, 7.35 - p * 0.72];
    camLook = [0, 1.26, 0];
  } else if (shot === 2) {
    // SHOT 2: Minute One — Thor leaps & Stormbreaker buries into Thanos's neck
    const lt = t - beats.actionCut;
    const preImpactDur = Math.max(0.35, beats.impactTime - beats.actionCut);
    const lungeP = clamp01((lt - preImpactDur * 0.38) / (preImpactDur * 0.62));
    const lungeEase = easeOutCubic(lungeP);
    impactElapsed = t - beats.impactTime;
    const hitEase = easeOutCubic(impactElapsed / 0.36);

    thorPos = [
      -0.95 + lungeEase * 1.12,
      Math.sin(lungeP * Math.PI) * 0.68 + (impactElapsed > 0 ? 0.05 : 0),
      0.16,
    ];
    thorRot = [0, 0.2, -lungeEase * 0.16];
    thorAxeAngle = 1.05 - lungeEase * 2.18;
    thorExpr = "fierce";

    thanosPos = [0.98 + hitEase * 0.38, hitEase * 0.08, -0.15];
    thanosRot = [0, -0.14, -hitEase * 0.56];
    thanosGauntletAngle = -0.15 - hitEase * 1.05;
    thanosExpr = impactElapsed >= 0 ? "shocked" : "smug";

    boltOrigin = [0.48, 2.02, 0.35];
    boltIntensity = impactElapsed >= 0 && impactElapsed < 0.85 ? 1.85 : 1.2;
    lightningLightPos = [0.55, 2.15, 1.2];
    lightningLightIntensity =
      impactElapsed >= 0 && impactElapsed < 0.55
        ? 14.0 * Math.pow(1 - impactElapsed / 0.55, 1.4) + 2.5
        : 3.4;

    // Sharp trauma camera shake right on cleave impact!
    const shakeAmp =
      impactElapsed >= 0 && impactElapsed < 0.48 ? (1 - impactElapsed / 0.48) * 0.19 : 0;
    const sx = Math.sin(t * 112) * shakeAmp;
    const sy = Math.cos(t * 97) * shakeAmp;

    camPos = [0.16 + sx, 1.56 + sy, 6.15 - clamp01(lt / 2.2) * 0.85];
    camLook = [0.34, 1.55, 0];
    fogColor = impactElapsed >= 0 && impactElapsed < 0.22 ? "#426378" : "#533122";
  } else if (shot === 3) {
    // SHOT 3: Low-angle Hero Macro — Infinity Gauntlet drops & bounces in mud crater
    const lt = t - beats.gauntletCut;
    const dropDur = Math.max(0.28, beats.gauntletBounce - beats.gauntletCut);
    const dropP = clamp01(lt / dropDur);
    mudSplashElapsed = t - beats.gauntletBounce;

    const bounceY =
      dropP < 1
        ? 1.72 * (1 - dropP * dropP)
        : Math.abs(Math.sin(mudSplashElapsed * 9.2)) * Math.exp(-mudSplashElapsed * 4.4) * 0.25;

    showHeroGauntlet = true;
    gauntletPos = [0.02, 0.36 + bounceY, 2.12];
    gauntletRot = [-0.34, 0.16, -0.22 + (1 - dropP) * 1.15];
    stoneGlowIntensity = 3.2 + Math.sin(t * 9) * 0.4;

    // Background silhouettes of Thor & fallen Thanos
    thorPos = [-0.78, 0, -1.55];
    thorRot = [0, 0.16, 0];
    thorAxeAngle = -1.28;
    thorExpr = "solemn";
    boltIntensity = 0.28;
    boltOrigin = [-0.45, 0.95, -1.35];

    thanosPos = [1.32, 0.32, -1.75];
    thanosRot = [0, 0, -1.48];
    thanosShowGauntlet = false;
    thanosExpr = "defeated";

    const shakeAmp =
      mudSplashElapsed >= 0 && mudSplashElapsed < 0.28
        ? (1 - mudSplashElapsed / 0.28) * 0.08
        : 0;

    camPos = [
      0.12 + Math.sin(t * 95) * shakeAmp,
      0.72 + Math.cos(t * 80) * shakeAmp,
      4.55 - lt * 0.24,
    ];
    camLook = [0.02, 0.36, 2.1];
    fogColor = "#4e3022";
    keyColor = "#ffaa63";
  } else {
    // SHOT 4: Dramatic Calm Aftermath ("and nobody turns to dust.")
    const lt = t - beats.aftermathCut;
    thorPos = [-0.05, idleBob * 0.5, 0.12];
    thorRot = [0, 0.08, 0];
    thorAxeAngle = -1.38 + Math.sin(t * 2.2) * 0.03;
    thorExpr = "solemn";
    boltIntensity = 0.22;
    boltOrigin = [0.35, 0.88, 0.25];
    lightningLightIntensity = 1.1;

    thanosPos = [1.55, 0.3, -1.1];
    thanosRot = [0, 0, -1.5];
    thanosShowGauntlet = false;
    thanosExpr = "defeated";

    // Slow dignified pull-back revealing Wakanda allies standing solid & intact!
    camPos = [0, 1.44 + lt * 0.06, 5.15 + lt * 0.72];
    camLook = [-0.02, 1.32, -0.4];
    fogColor = "#48353f";
    keyColor = "#ffbc7c";
    keyIntensity = 2.45;
  }

  // Apply deterministic camera & fog synchronously BEFORE frame draw (zero 1-frame cut lag)
  camera.position.set(camPos[0], camPos[1], camPos[2]);
  camera.lookAt(camLook[0], camLook[1], camLook[2]);
  camera.updateMatrixWorld();
  if (scene.fog && scene.fog instanceof THREE.FogExp2) {
    scene.fog.color.set(fogColor);
  }

  return (
    <>
      <color attach="background" args={["#231718"]} />
      <fogExp2 attach="fog" args={[fogColor, 0.044]} />

      {/* PROPER 3-POINT + VOLUMETRIC BATTLE LIGHTING */}
      <hemisphereLight args={["#b4d2ff", "#2c1b29", 0.92]} />
      <directionalLight
        position={[-7, 12, 8]}
        intensity={keyIntensity}
        color={keyColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0008}
      />
      {/* Cyan rim backlight separating 2.5D character acrylic edges from hazy background */}
      <directionalLight position={[6, 5.5, -8]} intensity={1.65} color="#5cd6ff" />
      {/* Warm ground bounce */}
      <directionalLight position={[0, -4, 4]} intensity={0.45} color="#d67f45" />

      {/* Dynamic Stormbreaker Lightning PointLight */}
      <pointLight
        position={lightningLightPos}
        intensity={lightningLightIntensity}
        distance={14}
        decay={1.6}
        color="#82f5ff"
      />
      {/* Warm Infinity Stone Glow on fallen Gauntlet */}
      {stoneGlowIntensity > 0 && (
        <pointLight
          position={[0.05, 0.85, 2.45]}
          intensity={stoneGlowIntensity}
          distance={6}
          decay={1.8}
          color="#ffd76a"
        />
      )}

      {/* DETAILED LOW-POLY WAKANDA ENVIRONMENT */}
      <WakandaSet showMudCrater={shot === 3} />

      {/* CHARACTERS */}
      <ThorRig
        position={thorPos}
        rotation={thorRot}
        headTilt={shot === 2 ? -0.08 : Math.sin(t * 2.5) * 0.03}
        axeAngle={thorAxeAngle}
        expr={thorExpr}
        lightningGlow={boltIntensity}
      />
      <ThanosRig
        position={thanosPos}
        rotation={thanosRot}
        headTilt={shot === 2 && impactElapsed >= 0 ? -0.22 : Math.sin(t * 2.1) * 0.025}
        gauntletAngle={thanosGauntletAngle}
        showGauntlet={thanosShowGauntlet}
        expr={thanosExpr}
      />
      <HeroGauntletProp position={gauntletPos} rotation={gauntletRot} visible={showHeroGauntlet} />
      <WakandaAllies visible={shot === 4} bob={idleBob} />

      {/* CINEMATIC VFX */}
      <VolumetricSmokePlumes t={t} />
      <StormbreakerLightning origin={boltOrigin} t={t} intensity={boltIntensity} />
      <ImpactBurstVFX origin={[0.52, 1.98, 0.35]} elapsed={impactElapsed} mode="lightning" />
      <ImpactBurstVFX origin={[0.02, 0.14, 2.12]} elapsed={mudSplashElapsed} mode="mud" />
      <FloatingEmbers t={t} />

      {/* CINEMATIC COLOR GRADING & POST-PROCESSING (SwiftShader-safe multisampling=0) */}
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={0.78} intensity={0.72} radius={0.62} />
        <BrightnessContrast brightness={0.015} contrast={0.11} />
        <HueSaturation saturation={0.14} />
        <Vignette eskil={false} offset={0.24} darkness={0.54} />
        <Noise opacity={0.026} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
};
