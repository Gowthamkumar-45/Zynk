import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/* ------------------------------------------------------------------ *
 * Detailed, realistic-looking cricket gear built procedurally with    *
 * PBR materials + canvas textures — no external assets, works offline. *
 * ------------------------------------------------------------------ */

/* ---- Procedural textures (built once, shared) ---- */
function makeWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  // base willow tone
  const grd = ctx.createLinearGradient(0, 0, c.width, 0);
  grd.addColorStop(0, "#efe2bd");
  grd.addColorStop(0.5, "#f5eccf");
  grd.addColorStop(1, "#e7d6a8");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, c.width, c.height);
  // vertical grain streaks
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * c.width;
    ctx.strokeStyle = `rgba(150,120,70,${0.05 + Math.random() * 0.12})`;
    ctx.lineWidth = 0.5 + Math.random() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(
      x + (Math.random() - 0.5) * 16, c.height * 0.33,
      x + (Math.random() - 0.5) * 16, c.height * 0.66,
      x + (Math.random() - 0.5) * 10, c.height
    );
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeGripTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#10233f";
  ctx.fillRect(0, 0, c.width, c.height);
  // diamond grip pattern
  ctx.strokeStyle = "rgba(120,170,255,0.35)";
  ctx.lineWidth = 2;
  for (let i = -8; i < 16; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, 0);
    ctx.lineTo(i * 16 + 128, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i * 16 + 128, 0);
    ctx.lineTo(i * 16, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 4);
  return tex;
}

let _wood, _grip;
const wood = () => (_wood = _wood || makeWoodTexture());
const grip = () => (_grip = _grip || makeGripTexture());

/* ---- Cricket ball ---- */
export function CricketBall({ scale = 1, detail = true, ...props }) {
  const stitches = useMemo(() => {
    if (!detail) return [];
    const arr = [];
    const N = 44;
    for (let row = 0; row < 2; row++) {
      const y = row === 0 ? 0.05 : -0.05;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        arr.push({ a, y, key: `${row}-${i}` });
      }
    }
    return arr;
  }, [detail]);

  return (
    <group scale={scale} {...props}>
      {/* leather body */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color="#7d1620"
          roughness={0.32}
          clearcoat={0.7}
          clearcoatRoughness={0.35}
          sheen={0.4}
          sheenColor="#ff6a6a"
        />
      </mesh>
      {/* raised seam */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.0, 0.05, 20, 96]} />
        <meshStandardMaterial color="#e9dcc0" roughness={0.6} />
      </mesh>
      {/* stitches */}
      {stitches.map((s) => (
        <mesh
          key={s.key}
          position={[Math.cos(s.a), s.y, Math.sin(s.a)]}
          rotation={[0, -s.a, 0]}
        >
          <boxGeometry args={[0.02, 0.05, 0.09]} />
          <meshStandardMaterial color="#fff7e6" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/* ---- Cricket bat ---- */
export function CricketBat({ scale = 1, ...props }) {
  return (
    <group scale={scale} rotation={[0, 0, 0]} {...props}>
      {/* blade (rounded willow) */}
      <RoundedBox
        args={[0.74, 2.3, 0.26]}
        radius={0.12}
        smoothness={6}
        position={[0, -0.95, 0]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          map={wood()}
          roughness={0.45}
          clearcoat={0.85}
          clearcoatRoughness={0.25}
        />
      </RoundedBox>
      {/* spine / swell on the back */}
      <mesh position={[0, -0.95, 0.17]} castShadow>
        <capsuleGeometry args={[0.13, 1.7, 8, 16]} />
        <meshPhysicalMaterial map={wood()} roughness={0.5} clearcoat={0.7} />
      </mesh>
      {/* shoulder taper */}
      <RoundedBox
        args={[0.34, 0.55, 0.24]}
        radius={0.1}
        smoothness={5}
        position={[0, 0.42, 0.02]}
        castShadow
      >
        <meshPhysicalMaterial map={wood()} roughness={0.5} clearcoat={0.7} />
      </RoundedBox>
      {/* cane handle */}
      <mesh position={[0, 0.95, 0.02]} castShadow>
        <cylinderGeometry args={[0.1, 0.11, 0.55, 24]} />
        <meshStandardMaterial color="#caa86a" roughness={0.6} />
      </mesh>
      {/* rubber grip */}
      <mesh position={[0, 1.45, 0.02]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 1.0, 24]} />
        <meshStandardMaterial map={grip()} color="#1d4ed8" roughness={0.85} />
      </mesh>
      {/* grip top cap */}
      <mesh position={[0, 1.96, 0.02]}>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color="#0f1f3a" roughness={0.7} />
      </mesh>
    </group>
  );
}

/* ---- Cricket helmet ---- */
export function CricketHelmet({ scale = 1, ...props }) {
  const bars = [0.34, 0.16, -0.02, -0.2];
  return (
    <group scale={scale} {...props}>
      {/* shell */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[1, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshPhysicalMaterial
          color="#15315f"
          roughness={0.35}
          clearcoat={0.9}
          clearcoatRoughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* peak */}
      <mesh position={[0, 0.18, 0.86]} rotation={[Math.PI / 2.6, 0, 0]} castShadow>
        <cylinderGeometry args={[0.9, 0.9, 0.06, 32, 1, false, 0, Math.PI]} />
        <meshPhysicalMaterial color="#0f2547" roughness={0.4} clearcoat={0.8} />
      </mesh>
      {/* metal grille bars */}
      {bars.map((y, i) => (
        <mesh key={i} position={[0, y, 0.92]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, 1.5, 12]} />
          <meshStandardMaterial color="#cfd6e0" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* two vertical grille supports */}
      {[-0.55, 0.55].map((x, i) => (
        <mesh key={`v${i}`} position={[x, 0.07, 0.92]}>
          <cylinderGeometry args={[0.035, 0.035, 1.1, 12]} />
          <meshStandardMaterial color="#cfd6e0" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/* ---- Stumps ---- */
export function Stumps({ scale = 1, ...props }) {
  return (
    <group scale={scale} {...props}>
      {[-0.42, 0, 0.42].map((x) => (
        <mesh key={x} position={[x, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 3, 24]} />
          <meshPhysicalMaterial map={wood()} roughness={0.5} clearcoat={0.5} />
        </mesh>
      ))}
      {[-0.21, 0.21].map((x) => (
        <mesh key={x} position={[x, 1.55, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.4, 16]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

/* ---- Hero composition: bat + ball + helmet, gently animated ---- */
export function HeroRig() {
  const group = useRef();
  const ball = useRef();
  const helmet = useRef();

  useFrame((state, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.3;
    const t = state.clock.elapsedTime;
    if (ball.current) {
      ball.current.position.y = 1.5 + Math.sin(t * 1.4) * 0.22;
      ball.current.rotation.x += delta * 0.7;
      ball.current.rotation.y += delta * 0.5;
    }
    if (helmet.current) {
      helmet.current.rotation.y = Math.sin(t * 0.6) * 0.3;
      helmet.current.position.y = -1.7 + Math.sin(t * 1.1) * 0.12;
    }
  });

  return (
    <group ref={group}>
      <CricketBat scale={1.0} position={[-0.7, 0.25, 0]} rotation={[0.15, 0.2, 0.4]} />
      <group ref={ball} position={[1.5, 1.5, 0.3]}>
        <CricketBall scale={0.55} />
      </group>
      <group ref={helmet} position={[1.4, -1.7, -0.3]}>
        <CricketHelmet scale={0.7} />
      </group>
    </group>
  );
}
