import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  ContactShadows,
  Environment,
  Lightformer,
  Sparkles,
} from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { HeroRig } from "./CricketModels";
import Safe3D from "./Safe3D";
import scroll from "./scroll";

const Fallback = () => (
  <div
    style={{
      height: "100%",
      display: "grid",
      placeItems: "center",
      fontSize: "8rem",
      filter: "drop-shadow(0 18px 40px rgba(37,99,235,0.35))",
    }}
  >
    🏏
  </div>
);

/* The gear cluster: auto-rotates, tilts toward the cursor, and drifts as you
   scroll the hero away. */
function ShowcaseRig() {
  const outer = useRef();
  useFrame(() => {
    const o = outer.current;
    if (!o) return;
    o.rotation.y = THREE.MathUtils.lerp(o.rotation.y, scroll.px * 0.55, 0.06);
    o.rotation.x = THREE.MathUtils.lerp(o.rotation.x, scroll.py * 0.3, 0.06);
    const s = 1 - scroll.progress * 0.18;
    o.scale.setScalar(s);
    o.position.y = scroll.progress * -1.4;
  });
  return (
    <group ref={outer}>
      <HeroRig />
    </group>
  );
}

/* Glowing accent ring behind the gear — picked up by the bloom pass. */
function GlowRing() {
  const ref = useRef();
  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.z += d * 0.25;
  });
  return (
    <mesh ref={ref} position={[0, 0, -2.4]}>
      <torusGeometry args={[3.1, 0.05, 16, 120]} />
      <meshStandardMaterial
        color="#2563eb"
        emissive="#3b82f6"
        emissiveIntensity={3.2}
        toneMapped={false}
      />
    </mesh>
  );
}

/**
 * Mouse-reactive 3D hero showcase: a premium cluster of realistic cricket gear
 * with cinematic studio lighting, a glowing accent ring, drifting sparkles and
 * a bloom pass for the "futuristic WebGL" glow. Reacts to mouse + scroll.
 */
export default function HeroScene() {
  return (
    <Safe3D fallback={<Fallback />}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.4, 7.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 5]} intensity={2} castShadow shadow-mapSize={[2048, 2048]} />
        <spotLight position={[-6, 4, 2]} angle={0.4} penumbra={1} intensity={34} color="#bcd4ff" />

        <Suspense fallback={null}>
          <GlowRing />
          <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.5}>
            <ShowcaseRig />
          </Float>
          <Sparkles count={70} scale={[11, 7, 7]} size={3.5} speed={0.4} color="#3b82f6" opacity={0.8} />

          <Environment resolution={256}>
            <Lightformer intensity={2.2} position={[0, 4, -6]} scale={[10, 10, 1]} color="#ffffff" />
            <Lightformer intensity={1.4} position={[6, 1, 1]} scale={[3, 8, 1]} color="#cfe0ff" />
            <Lightformer intensity={1.2} position={[-6, -1, 2]} scale={[3, 8, 1]} color="#9ec1ff" />
          </Environment>

          <ContactShadows position={[0, -2.7, 0]} opacity={0.5} scale={15} blur={2.8} far={5} color="#1a2540" />
        </Suspense>

        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.55} intensity={0.7} mipmapBlur radius={0.7} />
        </EffectComposer>
      </Canvas>
    </Safe3D>
  );
}
