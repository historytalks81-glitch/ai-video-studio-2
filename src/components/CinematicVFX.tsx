import React, { useMemo } from "react";
import * as THREE from "three";

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Custom GLSL Volumetric Battle Smoke / Mist Plume (matching smoky reference atmosphere)
const SMOKE_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SMOKE_FRAG = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p *= 2.04;
      amp *= 0.5;
    }
    return v;
  }
  void main() {
    vec2 centered = vUv - 0.5;
    float radial = smoothstep(0.5, 0.08, length(centered));
    vec2 flow = vUv * 3.2 + vec2(uTime * 0.14, -uTime * 0.24);
    float n = fbm(flow);
    float alpha = radial * smoothstep(0.28, 0.78, n) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export const VolumetricSmokePlumes: React.FC<{ t: number }> = ({ t }) => {
  const mat1 = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SMOKE_VERT,
        fragmentShader: SMOKE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color("#d9a97c") },
          uOpacity: { value: 0.34 },
        },
      }),
    []
  );

  const mat2 = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SMOKE_VERT,
        fragmentShader: SMOKE_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 3.5 },
          uColor: { value: new THREE.Color("#b87c5a") },
          uOpacity: { value: 0.28 },
        },
      }),
    []
  );

  mat1.uniforms.uTime.value = t;
  mat2.uniforms.uTime.value = t * 0.8 + 4.1;

  return (
    <group>
      <mesh position={[-1.5, 1.8, -2.4]} material={mat1}>
        <planeGeometry args={[5.5, 4.6]} />
      </mesh>
      <mesh position={[1.8, 2.1, -3.6]} material={mat2}>
        <planeGeometry args={[6.4, 5.2]} />
      </mesh>
      <mesh position={[0, 1.4, -7.2]} material={mat1}>
        <planeGeometry args={[11.0, 6.2]} />
      </mesh>
    </group>
  );
};

// Multi-branch glowing cyan-white Stormbreaker Lightning Bolts (stepped 24fps animation!)
export const StormbreakerLightning: React.FC<{
  origin: [number, number, number];
  t: number;
  intensity: number;
}> = ({ origin, t, intensity }) => {
  const step = Math.floor(t * 24);

  const boltSegments = useMemo(() => {
    if (intensity <= 0.05) return [];
    const segs: Array<{ pos: [number, number, number]; rotZ: number; len: number; thick: number }> = [];
    const boltCount = intensity > 1.0 ? 7 : 4;
    for (let b = 0; b < boltCount; b++) {
      let cx = 0;
      let cy = 0;
      const baseAngle = (b / boltCount) * Math.PI * 2 + seeded(step * 17 + b) * 0.9;
      for (let s = 0; s < 4; s++) {
        const len = (0.22 + seeded(step * 31 + b * 7 + s) * 0.26) * Math.min(1.6, intensity);
        const angle = baseAngle + (seeded(step * 13 + b * 11 + s) - 0.5) * 1.45;
        const nx = cx + Math.cos(angle) * len;
        const ny = cy + Math.sin(angle) * len;
        segs.push({
          pos: [(cx + nx) / 2, (cy + ny) / 2, 0.06 + (b % 2) * 0.03],
          rotZ: angle,
          len,
          thick: s === 0 ? 0.038 : 0.024,
        });
        cx = nx;
        cy = ny;
      }
    }
    return segs;
  }, [step, intensity]);

  if (intensity <= 0.05) return null;

  return (
    <group position={origin}>
      {boltSegments.map((seg, i) => (
        <mesh key={i} position={seg.pos} rotation={[0, 0, seg.rotZ]}>
          <boxGeometry args={[seg.len, seg.thick, 0.02]} />
          <meshBasicMaterial color={i % 2 === 0 ? "#ffffff" : "#67f3ff"} />
        </mesh>
      ))}
    </group>
  );
};

// Impact Shockwave Ring + Faceted Angular Debris / Mud Clod Burst
export const ImpactBurstVFX: React.FC<{
  origin: [number, number, number];
  elapsed: number;
  mode: "lightning" | "mud";
}> = ({ origin, elapsed, mode }) => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        vx: (seeded(i * 4.3) - 0.5) * (mode === "lightning" ? 5.2 : 2.6),
        vy: (mode === "lightning" ? 1.8 : 1.4) + seeded(i * 7.1) * (mode === "lightning" ? 3.4 : 2.1),
        vz: (seeded(i * 9.7) - 0.5) * 3.2,
        rx: seeded(i * 2.1) * 10,
        ry: seeded(i * 5.9) * 10,
        size: 0.06 + seeded(i * 3.7) * 0.1,
        isSpark: mode === "lightning" && i % 3 === 0,
      })),
    [mode]
  );

  if (elapsed <= 0 || elapsed > 1.35) return null;

  const ringScale = 0.25 + elapsed * (mode === "lightning" ? 6.5 : 3.1);
  const ringOpacity = Math.max(0, 1 - elapsed / 0.42);

  return (
    <group position={origin}>
      {/* Expanding luminous shockwave ring */}
      {ringOpacity > 0.01 && (
        <mesh
          scale={[ringScale, ringScale, 1]}
          rotation={mode === "mud" ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
        >
          <ringGeometry args={[0.72, 0.96, 18]} />
          <meshBasicMaterial
            color={mode === "lightning" ? "#9ff8ff" : "#ffd578"}
            transparent
            opacity={ringOpacity * 0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Faceted flying debris / sparks / mud clods */}
      {pieces.map((p, i) => {
        const y = Math.max(-origin[1] + 0.05, p.vy * elapsed - 4.9 * elapsed * elapsed);
        const fade = Math.max(0.01, 1 - elapsed / 1.35);
        return (
          <mesh
            key={i}
            position={[p.vx * elapsed, y, p.vz * elapsed]}
            rotation={[p.rx * elapsed, p.ry * elapsed, i]}
            scale={p.size * fade}
            castShadow={!p.isSpark}
          >
            <dodecahedronGeometry args={[1, 0]} />
            {p.isSpark ? (
              <meshBasicMaterial color="#aaf9ff" />
            ) : (
              <meshStandardMaterial
                color={mode === "mud" ? "#4a301e" : "#70533c"}
                flatShading
                roughness={0.85}
              />
            )}
          </mesh>
        );
      })}
    </group>
  );
};

// Rising Golden Battlefield Embers (adds richness + proves nobody turns to dust!)
export const FloatingEmbers: React.FC<{ t: number }> = ({ t }) => {
  const embers = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        x: (seeded(i * 11.3) - 0.5) * 9.5,
        y0: seeded(i * 5.1) * 4.2,
        z: -5.5 + seeded(i * 8.9) * 9.0,
        speed: 0.25 + seeded(i * 2.7) * 0.45,
        size: 0.024 + seeded(i * 6.3) * 0.028,
        hot: i % 3 === 0,
      })),
    []
  );

  return (
    <group>
      {embers.map((e, i) => {
        const y = ((e.y0 + t * e.speed) % 4.4) + 0.1;
        const x = e.x + Math.sin(t * 1.4 + i) * 0.18;
        return (
          <mesh key={i} position={[x, y, e.z]} rotation={[t + i, t * 0.7, 0]}>
            <octahedronGeometry args={[e.size, 0]} />
            <meshBasicMaterial color={e.hot ? "#ffe49e" : "#ff9b47"} />
          </mesh>
        );
      })}
    </group>
  );
};
