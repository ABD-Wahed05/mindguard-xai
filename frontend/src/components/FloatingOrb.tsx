import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, Sphere, Float } from "@react-three/drei";
import { useRef, Suspense } from "react";
import * as THREE from "three";

function OrbMesh() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.15;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={1.5}>
      <Sphere ref={meshRef} args={[1.8, 64, 64]}>
        <MeshDistortMaterial
          color="#6B9E8A"
          roughness={0.2}
          metalness={0.3}
          distort={0.3}
          speed={1.5}
          transparent
          opacity={0.85}
        />
      </Sphere>
      <Sphere args={[2.1, 32, 32]}>
        <meshStandardMaterial
          color="#8BB5A2"
          transparent
          opacity={0.15}
          roughness={0.8}
        />
      </Sphere>
    </Float>
  );
}

export default function FloatingOrb() {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <pointLight position={[-3, -3, 2]} intensity={0.4} color="#D4A76A" />
        <Suspense fallback={null}>
          <OrbMesh />
        </Suspense>
      </Canvas>
    </div>
  );
}
