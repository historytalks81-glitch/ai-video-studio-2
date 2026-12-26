import React, { useMemo } from "react";
import * as THREE from "three";

interface ExtrudedSlabProps {
  texture: THREE.Texture;
  width: number;
  height: number;
  depth?: number;
  edgeColor?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  emissive?: string;
  emissiveIntensity?: number;
}

export const ExtrudedSlab: React.FC<ExtrudedSlabProps> = ({
  texture,
  width,
  height,
  depth = 0.085,
  edgeColor = "#241e2e",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  emissive = "#000000",
  emissiveIntensity = 0,
}) => {
  const layers = useMemo(() => [1, 2, 3, 4, 5], []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Stepped beveled backing layers produce real 2.5D acrylic slab thickness & rim catch */}
      {layers.map((i) => (
        <mesh
          key={i}
          position={[0, 0, -(i / layers.length) * depth]}
          castShadow={i === layers.length}
        >
          <planeGeometry args={[width, height]} />
          <meshStandardMaterial
            map={texture}
            color={edgeColor}
            alphaTest={0.45}
            roughness={0.78}
            metalness={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Front lit artwork plane receiving scene key/rim/lightning illumination */}
      <mesh castShadow receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          alphaTest={0.45}
          roughness={0.68}
          metalness={0.08}
          emissive={emissive}
          emissiveMap={emissiveIntensity > 0 ? texture : undefined}
          emissiveIntensity={emissiveIntensity}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
