import { Suspense } from "react";
import { OrbitControls, Environment } from "@react-three/drei";
import { RubiksCube } from "./RubiksCube";

export function Scene() {
  return (
    <>
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={15}
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
      />
      
      <Environment preset="studio" />
      
      <Suspense fallback={null}>
        <RubiksCube />
      </Suspense>
      
      {/* Ground plane for shadow */}
      <mesh receiveShadow position={[0, -3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <shadowMaterial transparent opacity={0.2} />
      </mesh>
    </>
  );
}
