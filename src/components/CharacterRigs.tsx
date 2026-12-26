import React, { useMemo } from "react";
import { ExtrudedSlab } from "./ExtrudedSlab";
import {
  getThorBodyTex,
  getThorHeadTex,
  getThorArmTex,
  getStormbreakerTex,
  getThanosBodyTex,
  getThanosHeadTex,
  getThanosArmTex,
  getInfinityGauntletTex,
  getBlackPantherTex,
  getCaptainTex,
} from "../art/characterTextures";

interface ThorRigProps {
  position: [number, number, number];
  rotation: [number, number, number];
  headTilt?: number;
  axeAngle: number;
  expr: "determined" | "fierce" | "solemn";
  lightningGlow?: number;
}

export const ThorRig: React.FC<ThorRigProps> = ({
  position,
  rotation,
  headTilt = 0,
  axeAngle,
  expr,
  lightningGlow = 0,
}) => {
  const bodyTex = useMemo(() => getThorBodyTex(), []);
  const headTex = useMemo(() => getThorHeadTex(expr), [expr]);
  const armTex = useMemo(() => getThorArmTex(), []);
  const axeTex = useMemo(() => getStormbreakerTex(), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Torso + Cape + Stick Legs */}
      <ExtrudedSlab
        texture={bodyTex}
        width={1.48}
        height={1.58}
        depth={0.09}
        edgeColor="#2b2135"
        position={[0, 0.78, 0]}
      />

      {/* Articulated Left Balance Arm */}
      <group position={[-0.36, 1.08, 0.08]} rotation={[0, 0, -0.35]}>
        <ExtrudedSlab
          texture={armTex}
          width={0.62}
          height={0.62}
          depth={0.045}
          position={[-0.2, -0.1, 0]}
          scale={[-1, 1, 1]}
        />
      </group>

      {/* Head with subtle tilt & lighting catch */}
      <group position={[0, 1.72, 0.05]} rotation={[0, 0, headTilt]}>
        <ExtrudedSlab
          texture={headTex}
          width={1.36}
          height={1.36}
          depth={0.1}
          edgeColor="#4a3925"
          emissive="#58ecff"
          emissiveIntensity={expr === "fierce" ? 0.14 + lightningGlow * 0.12 : 0}
        />
      </group>

      {/* Weapon Arm + Stormbreaker */}
      <group position={[0.34, 1.06, 0.14]} rotation={[0, 0, axeAngle]}>
        <ExtrudedSlab
          texture={armTex}
          width={0.66}
          height={0.66}
          depth={0.045}
          position={[0.16, 0.04, -0.02]}
        />
        <ExtrudedSlab
          texture={axeTex}
          width={1.48}
          height={1.48}
          depth={0.06}
          edgeColor="#475569"
          position={[0.42, 0.44, 0.04]}
          emissive="#64f0ff"
          emissiveIntensity={lightningGlow * 0.22}
        />
      </group>
    </group>
  );
};

interface ThanosRigProps {
  position: [number, number, number];
  rotation: [number, number, number];
  headTilt?: number;
  gauntletAngle: number;
  showGauntlet?: boolean;
  expr: "smug" | "shocked" | "defeated";
}

export const ThanosRig: React.FC<ThanosRigProps> = ({
  position,
  rotation,
  headTilt = 0,
  gauntletAngle,
  showGauntlet = true,
  expr,
}) => {
  const bodyTex = useMemo(() => getThanosBodyTex(), []);
  const headTex = useMemo(() => getThanosHeadTex(expr), [expr]);
  const armTex = useMemo(() => getThanosArmTex(), []);
  const gauntletTex = useMemo(() => getInfinityGauntletTex(), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Massive Armored Torso + Legs */}
      <ExtrudedSlab
        texture={bodyTex}
        width={1.86}
        height={1.96}
        depth={0.12}
        edgeColor="#523f1e"
        position={[0, 0.96, 0]}
      />

      {/* Right Armored Arm */}
      <group position={[0.56, 1.32, 0.08]} rotation={[0, 0, -0.45]}>
        <ExtrudedSlab
          texture={armTex}
          width={0.78}
          height={0.78}
          depth={0.06}
          position={[0.24, -0.1, 0]}
        />
      </group>

      {/* Head with Gold Helmet + Chin Grooves */}
      <group position={[0, 2.16, 0.06]} rotation={[0, 0, headTilt]}>
        <ExtrudedSlab
          texture={headTex}
          width={1.74}
          height={1.74}
          depth={0.13}
          edgeColor="#634b21"
        />
      </group>

      {/* Left Arm + Infinity Gauntlet */}
      {showGauntlet && (
        <group position={[-0.58, 1.32, 0.14]} rotation={[0, 0, gauntletAngle]}>
          <ExtrudedSlab
            texture={armTex}
            width={0.78}
            height={0.78}
            depth={0.06}
            position={[-0.22, -0.08, -0.02]}
            scale={[-1, 1, 1]}
          />
          <ExtrudedSlab
            texture={gauntletTex}
            width={0.86}
            height={0.86}
            depth={0.08}
            edgeColor="#825f1c"
            position={[-0.52, 0.06, 0.04]}
            scale={[-1, 1, 1]}
            emissive="#ffd466"
            emissiveIntensity={0.22}
          />
        </group>
      )}
    </group>
  );
};

export const HeroGauntletProp: React.FC<{
  position: [number, number, number];
  rotation: [number, number, number];
  visible: boolean;
}> = ({ position, rotation, visible }) => {
  const gauntletTex = useMemo(() => getInfinityGauntletTex(), []);
  if (!visible) return null;
  return (
    <group position={position} rotation={rotation}>
      <ExtrudedSlab
        texture={gauntletTex}
        width={1.24}
        height={1.24}
        depth={0.11}
        edgeColor="#8a6216"
        emissive="#ffd66b"
        emissiveIntensity={0.32}
      />
    </group>
  );
};

export const WakandaAllies: React.FC<{ visible: boolean; bob: number }> = ({ visible, bob }) => {
  const pantherTex = useMemo(() => getBlackPantherTex(), []);
  const capTex = useMemo(() => getCaptainTex(), []);
  if (!visible) return null;

  return (
    <group>
      <ExtrudedSlab
        texture={pantherTex}
        width={1.45}
        height={2.15}
        depth={0.08}
        edgeColor="#1d1830"
        position={[-1.48, 1.06 + bob * 0.6, -2.05]}
        rotation={[0, 0.14, 0]}
      />
      <ExtrudedSlab
        texture={capTex}
        width={1.48}
        height={2.18}
        depth={0.08}
        edgeColor="#1c273b"
        position={[1.42, 1.07 - bob * 0.5, -2.25]}
        rotation={[0, -0.12, 0]}
      />
    </group>
  );
};
