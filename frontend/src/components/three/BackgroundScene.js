import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Float, Environment, Lightformer } from "@react-three/drei";
import { CricketBat, CricketBall, CricketHelmet, Stumps } from "./CricketModels";
import Safe3D from "./Safe3D";
import scroll from "./scroll";

/* ------------------------------------------------------------------ *
 * Ambient backdrop: realistic cricket gear (bats, helmet, ball,        *
 * stumps) slowly floating & rotating with studio lighting. Spread to   *
 * the edges so it frames the content rather than crowding it.          *
 * ------------------------------------------------------------------ */

function Spinner({ children, speed = 0.3 }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * speed;
  });
  return <group ref={ref}>{children}</group>;
}

const ITEMS = [
  { pos: [-6.2, 1.8, -1], float: 1.1, spin: 0.25, node: <CricketBat scale={0.95} /> },
  { pos: [6.4, 2.2, -2], float: 1.3, spin: 0.3, node: <CricketHelmet scale={1.15} /> },
  { pos: [5.6, -2.6, -1.5], float: 1.6, spin: 0.5, node: <CricketBall scale={0.7} /> },
  { pos: [-6.4, -2.4, -3], float: 1.0, spin: 0.2, node: <Stumps scale={0.7} /> },
  { pos: [-3.2, 3.6, -5], float: 1.4, spin: 0.45, node: <CricketBall scale={0.5} /> },
  { pos: [3.4, 3.4, -5.5], float: 1.2, spin: 0.3, node: <CricketBat scale={0.6} /> },
];

function Scene() {
  const root = useRef();
  useFrame(() => {
    const r = root.current;
    if (!r) return;
    // mouse parallax + gentle scroll drift
    r.position.x = THREE.MathUtils.lerp(r.position.x, -scroll.px * 1.4, 0.05);
    r.position.y = THREE.MathUtils.lerp(
      r.position.y,
      scroll.progress * 2.4 - scroll.py * 0.8,
      0.05
    );
    r.rotation.y = THREE.MathUtils.lerp(r.rotation.y, scroll.px * 0.18 + scroll.progress * 0.3, 0.05);
  });

  return (
    <group ref={root}>
      {ITEMS.map((it, i) => (
        <Float key={i} speed={it.float} rotationIntensity={0.5} floatIntensity={0.9} position={it.pos}>
          <Spinner speed={it.spin}>{it.node}</Spinner>
        </Float>
      ))}
    </group>
  );
}

/**
 * Fixed, full-viewport, non-interactive 3D backdrop.
 */
export default function BackgroundScene() {
  return (
    <div className="bg3d" aria-hidden="true">
      <Safe3D>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 10], fov: 48 }}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 6, 4]} intensity={1.6} />
          <spotLight position={[-6, 4, 2]} angle={0.5} penumbra={1} intensity={26} color="#bcd4ff" />

          <Suspense fallback={null}>
            <Scene />
            {/* in-scene studio lighting → realistic reflections, no HDRI files */}
            <Environment resolution={256}>
              <Lightformer intensity={2} position={[0, 4, -6]} scale={[10, 10, 1]} color="#ffffff" />
              <Lightformer intensity={1.3} position={[6, 1, 1]} scale={[3, 8, 1]} color="#cfe0ff" />
              <Lightformer intensity={1.1} position={[-6, -1, 2]} scale={[3, 8, 1]} color="#9ec1ff" />
            </Environment>
          </Suspense>
        </Canvas>
      </Safe3D>
    </div>
  );
}
