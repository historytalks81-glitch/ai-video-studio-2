import React, { useMemo } from "react";
import * as THREE from "three";

// Seeded deterministic pseudo-random helper so every frame renders identically
function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Detailed multi-forked low-poly African Acacia tree (matching reference Wakanda set)
const AcaciaTree: React.FC<{ pos: [number, number, number]; scale?: number; rotY?: number }> = ({
  pos,
  scale = 1,
  rotY = 0,
}) => {
  return (
    <group position={pos} scale={scale} rotation={[0, rotY, 0]}>
      {/* Main faceted bark trunk (5-sided angular) */}
      <mesh position={[0, 1.15, 0]} rotation={[0.04, 0, 0.06]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.28, 2.35, 5]} />
        <meshStandardMaterial color="#583c28" flatShading roughness={0.94} />
      </mesh>
      {/* Forked angular left & right limbs */}
      <mesh position={[-0.55, 2.45, 0.15]} rotation={[0.12, 0, 0.58]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 1.65, 5]} />
        <meshStandardMaterial color="#543824" flatShading roughness={0.94} />
      </mesh>
      <mesh position={[0.62, 2.55, -0.12]} rotation={[-0.1, 0, -0.52]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 1.75, 5]} />
        <meshStandardMaterial color="#543824" flatShading roughness={0.94} />
      </mesh>
      <mesh position={[0.05, 2.68, 0.32]} rotation={[0.42, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 1.35, 5]} />
        <meshStandardMaterial color="#5c3f29" flatShading roughness={0.94} />
      </mesh>

      {/* Wide flat-faceted layered savanna canopies (crisp icosahedron slabs, never smooth) */}
      <mesh position={[0, 3.25, 0]} scale={[2.45, 0.52, 2.1]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial color="#4e5c2c" flatShading roughness={0.88} />
      </mesh>
      <mesh position={[-1.15, 3.05, 0.25]} scale={[1.45, 0.42, 1.35]} rotation={[0, 0.7, 0]} castShadow>
        <icosahedronGeometry args={[0.82, 0]} />
        <meshStandardMaterial color="#616f33" flatShading roughness={0.88} />
      </mesh>
      <mesh position={[1.25, 3.15, -0.22]} scale={[1.5, 0.44, 1.4]} rotation={[0, 1.3, 0]} castShadow>
        <icosahedronGeometry args={[0.84, 0]} />
        <meshStandardMaterial color="#3f4d24" flatShading roughness={0.88} />
      </mesh>
      <mesh position={[0.15, 3.52, 0.15]} scale={[1.55, 0.36, 1.35]} rotation={[0, 2.1, 0]} castShadow>
        <icosahedronGeometry args={[0.78, 0]} />
        <meshStandardMaterial color="#6f7c38" flatShading roughness={0.86} />
      </mesh>
    </group>
  );
};

// Detailed Wakandan beveled stone & Vibranium barrier block (reference 00:12)
const WakandaBarrierBlock: React.FC<{ pos: [number, number, number]; rotY?: number }> = ({
  pos,
  rotY = 0,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.48, 0.72, 0.58]} />
      <meshStandardMaterial color="#764d36" flatShading roughness={0.86} />
    </mesh>
    {/* Top beveled stone cap */}
    <mesh position={[0, 0.76, 0]} castShadow>
      <boxGeometry args={[1.56, 0.14, 0.64]} />
      <meshStandardMaterial color="#8c5f44" flatShading roughness={0.82} />
    </mesh>
    {/* Metallic gold end brackets */}
    <mesh position={[-0.68, 0.36, 0]}>
      <boxGeometry args={[0.16, 0.68, 0.62]} />
      <meshStandardMaterial color="#b38938" flatShading metalness={0.55} roughness={0.42} />
    </mesh>
    <mesh position={[0.68, 0.36, 0]}>
      <boxGeometry args={[0.16, 0.68, 0.62]} />
      <meshStandardMaterial color="#b38938" flatShading metalness={0.55} roughness={0.42} />
    </mesh>
    {/* Glowing recessed Vibranium tech rune bar */}
    <mesh position={[0, 0.42, 0.3]}>
      <boxGeometry args={[0.72, 0.08, 0.03]} />
      <meshBasicMaterial color="#5ef2ff" />
    </mesh>
  </group>
);

// Crashed Outrider Drop-Pod Spire on distant ridge (exact reference silhouette)
const OutriderSpire: React.FC<{ pos: [number, number, number]; scale?: number; tilt?: number }> = ({
  pos,
  scale = 1,
  tilt = 0.24,
}) => (
  <group position={pos} scale={scale} rotation={[0.12, 0.4, tilt]}>
    {/* Obsidian faceted core hull */}
    <mesh position={[0, 2.4, 0]} castShadow>
      <cylinderGeometry args={[0.62, 1.35, 5.2, 6]} />
      <meshStandardMaterial color="#1c1926" flatShading metalness={0.45} roughness={0.62} />
    </mesh>
    {/* 4 jagged angular armor fins with molten orange vents */}
    {[0, 1, 2, 3].map((i) => {
      const a = (i * Math.PI) / 2 + 0.4;
      return (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0.92, 2.6, 0]} rotation={[0, 0, -0.18]} castShadow>
            <boxGeometry args={[0.38, 4.4, 0.62]} />
            <meshStandardMaterial color="#272236" flatShading metalness={0.4} roughness={0.58} />
          </mesh>
          {/* Glowing orange thruster/heat seam */}
          <mesh position={[0.85, 1.4, 0]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.42, 1.8, 0.16]} />
            <meshBasicMaterial color="#ff6a26" />
          </mesh>
        </group>
      );
    })}
  </group>
);

export const WakandaSet: React.FC<{ showMudCrater: boolean }> = ({ showMudCrater }) => {
  // Sculpted faceted terrain with muddy clearing + grassy undulating banks
  const groundGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(54, 64, 42, 42);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors: number[] = [];
    const mudA = new THREE.Color("#6b492e");
    const mudB = new THREE.Color("#49311e");
    const dirt = new THREE.Color("#8b5a34");
    const grassA = new THREE.Color("#565c2c");
    const grassB = new THREE.Color("#3b4723");

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const pathDist = Math.abs(x + Math.sin(z * 0.16) * 1.15);
      const n = seeded(i * 1.37);
      let y = 0;
      let col: THREE.Color;
      if (pathDist < 2.6) {
        y = (Math.sin(x * 2.1) * Math.cos(z * 1.9) * 0.045) + (n - 0.5) * 0.04;
        col = mudA.clone().lerp(mudB, n * 0.65);
      } else if (pathDist < 4.2) {
        y = (pathDist - 2.6) * 0.14 + (n - 0.5) * 0.09;
        col = dirt.clone().lerp(grassA, (pathDist - 2.6) / 1.6);
      } else {
        y = Math.min(2.6, (pathDist - 2.6) * 0.2) + Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.28 + (n - 0.5) * 0.16;
        col = grassA.clone().lerp(grassB, n);
      }
      // Keep foreground battle clearing crisp & flat for contact shadows
      if (Math.hypot(x, z - 0.5) < 2.5) y *= 0.25;
      pos.setY(i, y);
      colors.push(col.r, col.g, col.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Sky backdrop with golden-hour battle gradient + translucent Wakanda hexagonal force-field dome
  const skyTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0.0, "#141628");
    grad.addColorStop(0.32, "#3a2736");
    grad.addColorStop(0.62, "#8f4b32");
    grad.addColorStop(0.84, "#e68e4d");
    grad.addColorStop(1.0, "#ffcf8c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle burning sun glow near horizon
    const sun = ctx.createRadialGradient(512, 820, 20, 512, 820, 440);
    sun.addColorStop(0.0, "rgba(255, 224, 150, 0.52)");
    sun.addColorStop(0.5, "rgba(255, 146, 74, 0.22)");
    sun.addColorStop(1.0, "rgba(255, 120, 50, 0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle Wakanda Hexagonal Energy Dome lattice
    ctx.strokeStyle = "rgba(130, 225, 255, 0.16)";
    ctx.lineWidth = 3;
    const r = 46;
    const dx = r * 1.5;
    const dy = r * Math.sqrt(3);
    for (let gx = -r; gx < 1100; gx += dx) {
      for (let gy = -r; gy < 740; gy += dy) {
        const oy = (Math.round(gx / dx) % 2) * (dy / 2);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const px = gx + Math.cos(a) * r;
          const py = gy + oy + Math.sin(a) * r;
          k === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  // Deterministic scattered faceted rocks & grass tuft arrays
  const rocks = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (1.75 + seeded(i * 3.1) * 4.8);
        const z = 4.2 - i * 0.95 + (seeded(i * 7.3) - 0.5) * 1.8;
        const r = 0.2 + seeded(i * 5.7) * 0.55;
        return {
          pos: [x, r * 0.35, z] as [number, number, number],
          rot: [seeded(i) * 3, seeded(i + 9) * 3, seeded(i + 17) * 3] as [number, number, number],
          scale: [r * 1.25, r * 0.78, r] as [number, number, number],
          color: i % 3 === 0 ? "#5a463a" : i % 3 === 1 ? "#4a3d38" : "#6c5344",
        };
      }),
    []
  );

  const grassTufts = useMemo(
    () =>
      Array.from({ length: 65 }, (_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (1.35 + seeded(i * 9.2) * 5.2);
        const z = 4.5 - seeded(i * 4.1) * 20;
        const h = 0.24 + seeded(i * 6.4) * 0.32;
        return {
          pos: [x, h * 0.4, z] as [number, number, number],
          rotY: seeded(i * 2.8) * Math.PI * 2,
          tilt: (seeded(i * 8.1) - 0.5) * 0.35,
          h,
          color: i % 2 === 0 ? "#687032" : "#4b5928",
        };
      }),
    []
  );

  return (
    <group>
      {/* Faceted battlefield ground */}
      <mesh geometry={groundGeo} receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.93} />
      </mesh>

      {/* Atmospheric Sky + Hex Forcefield Backdrop */}
      <mesh position={[0, 12.5, -34]}>
        <planeGeometry args={[56, 44]} />
        <meshBasicMaterial map={skyTex} fog={false} />
      </mesh>

      {/* Distant Jagged Basalt Cliff Monoliths framing silhouette */}
      {[
        [-11.5, 4.2, -23, 3.8, 10.5, 3.2, 0.12],
        [-5.2, 3.4, -26, 3.1, 8.2, 2.8, -0.08],
        [5.8, 3.8, -25, 3.4, 9.2, 3.0, 0.09],
        [12.2, 4.8, -22, 4.2, 11.4, 3.4, -0.14],
      ].map(([x, y, z, sx, sy, sz, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0, idx * 0.6, rz]} scale={[sx, sy, sz]}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#3c2824" flatShading roughness={0.95} />
        </mesh>
      ))}

      {/* Crashed Outrider Drop-Pod Spires in distance */}
      <OutriderSpire pos={[-5.4, 0, -17.5]} scale={1.15} tilt={0.22} />
      <OutriderSpire pos={[6.2, 0, -20.5]} scale={0.95} tilt={-0.19} />

      {/* Detailed Wakanda Acacia Savanna Trees */}
      <AcaciaTree pos={[-4.2, 0, -4.5]} scale={1.12} rotY={0.3} />
      <AcaciaTree pos={[4.4, 0, -5.2]} scale={1.18} rotY={1.7} />
      <AcaciaTree pos={[-5.8, 0, -11.5]} scale={1.38} rotY={2.4} />
      <AcaciaTree pos={[5.6, 0, -12.4]} scale={1.32} rotY={0.9} />
      <AcaciaTree pos={[-2.9, 0, -14.2]} scale={1.08} rotY={3.1} />
      <AcaciaTree pos={[2.7, 0, -15.6]} scale={1.05} rotY={4.2} />

      {/* Detailed Wakandan Stone & Vibranium Tech Barrier Blocks */}
      <WakandaBarrierBlock pos={[-2.65, 0, -3.2]} rotY={0.28} />
      <WakandaBarrierBlock pos={[2.75, 0, -3.6]} rotY={-0.32} />
      <WakandaBarrierBlock pos={[-3.3, 0, -8.2]} rotY={0.12} />
      <WakandaBarrierBlock pos={[3.4, 0, -8.8]} rotY={-0.16} />

      {/* Scattered Angular Faceted Rocks */}
      {rocks.map((rk, i) => (
        <mesh
          key={i}
          position={rk.pos}
          rotation={rk.rot}
          scale={rk.scale}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={rk.color} flatShading roughness={0.92} />
        </mesh>
      ))}

      {/* Spiky Faceted Savanna Grass Blades */}
      {grassTufts.map((g, i) => (
        <mesh key={i} position={g.pos} rotation={[g.tilt, g.rotY, 0]}>
          <coneGeometry args={[0.08, g.h, 3]} />
          <meshStandardMaterial color={g.color} flatShading roughness={0.9} />
        </mesh>
      ))}

      {/* Detailed Sculpted Cracked Mud Crater & Wet Puddle for Shot 3 (Gauntlet Hits Mud) */}
      {showMudCrater && (
        <group position={[0, 0.02, 2.1]}>
          {/* Glossy wet mud puddle patch */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
            <circleGeometry args={[1.15, 9]} />
            <meshStandardMaterial color="#2c1c12" roughness={0.18} metalness={0.22} />
          </mesh>
          {/* Ring of 12 angular mud clods forming crater lip */}
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            const r = 0.72 + seeded(k * 11) * 0.25;
            return (
              <mesh
                key={k}
                position={[Math.cos(a) * r, 0.07, Math.sin(a) * r]}
                rotation={[k, k * 1.4, 0.3]}
                scale={[0.22, 0.11, 0.18]}
                castShadow
                receiveShadow
              >
                <dodecahedronGeometry args={[1, 0]} />
                <meshStandardMaterial color="#4b321f" flatShading roughness={0.82} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
