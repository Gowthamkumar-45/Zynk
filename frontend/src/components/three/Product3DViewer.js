import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Float,
  OrbitControls,
  ContactShadows,
  Environment,
  Lightformer,
} from "@react-three/drei";
import { CricketBall, CricketBat, Stumps, CricketHelmet } from "./CricketModels";
import Safe3D from "./Safe3D";

/* Picks a representative 3D model based on the product category slug. */
function ModelForCategory({ slug = "" }) {
  if (slug.includes("ball")) return <CricketBall scale={1.5} />;
  if (slug.includes("protective") || slug.includes("helmet"))
    return <CricketHelmet scale={1.5} position={[0, -0.4, 0]} />;
  if (slug.includes("accessor")) return <Stumps scale={0.95} />;
  return <CricketBat scale={1.15} />;
}

const Fallback = () => (
  <div style={{ height: "100%", display: "grid", placeItems: "center", fontSize: "6rem" }}>
    🏏
  </div>
);

/**
 * Interactive 3D viewer on the product detail page. Studio environment for
 * realistic material reflections; auto-rotates and drag-to-orbit.
 */
export default function Product3DViewer({ categorySlug }) {
  return (
    <Safe3D fallback={<Fallback />}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 6, 4]} intensity={2} castShadow shadow-mapSize={[2048, 2048]} />
        <spotLight position={[-5, 3, 2]} angle={0.4} penumbra={1} intensity={24} color="#bcd4ff" />

        <Suspense fallback={null}>
          <Float speed={1.3} rotationIntensity={0.5} floatIntensity={0.5}>
            <ModelForCategory slug={categorySlug} />
          </Float>

          <Environment resolution={256}>
            <Lightformer intensity={2.2} position={[0, 4, -6]} scale={[8, 8, 1]} color="#ffffff" />
            <Lightformer intensity={1.4} position={[5, 1, 1]} scale={[3, 6, 1]} color="#cfe0ff" />
            <Lightformer intensity={1.2} position={[-5, -1, 2]} scale={[3, 6, 1]} color="#9ec1ff" />
          </Environment>

          <ContactShadows position={[0, -2.3, 0]} opacity={0.45} scale={10} blur={2.6} far={4} color="#1a2540" />
        </Suspense>

        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.3} />
      </Canvas>
    </Safe3D>
  );
}
