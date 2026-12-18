import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function HangingHoodie() {
  const hoodieRef = useRef<THREE.Group>(null);
  const fabricRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (hoodieRef.current) {
      // Subtle swaying motion
      hoodieRef.current.rotation.z =
        Math.sin(clock.getElapsedTime() * 0.3) * 0.08;
      hoodieRef.current.position.x =
        Math.cos(clock.getElapsedTime() * 0.25) * 0.05;
    }

    if (fabricRef.current) {
      // Wave ripple effect
      const geometry = fabricRef.current.geometry as THREE.BufferGeometry;
      if (geometry.attributes.position) {
        const positions = geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < positions.length; i += 3) {
          const x = positions[i];
          const y = positions[i + 1];
          positions[i + 2] =
            Math.sin(x * 2 + clock.getElapsedTime() * 1.5) * 0.02 +
            Math.cos(y * 1.5 + clock.getElapsedTime()) * 0.02;
        }
        geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  return (
    <group position={[3, 2.5, 0.8]} ref={hoodieRef}>
      {/* Hanger rod */}
      <mesh rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.5, 16]} />
        <meshStandardMaterial color="#333" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Hood structure */}
      <mesh position={[0, -0.15, 0]}>
        <sphereGeometry args={[0.12, 16, 12]} />
        <meshStandardMaterial
          color="#1a0a2e"
          side={THREE.BackSide}
          wireframe={false}
        />
      </mesh>

      {/* Main hoodie body - simplified */}
      <mesh ref={fabricRef} position={[0, -0.35, 0]}>
        <boxGeometry args={[0.35, 0.4, 0.2]} />
        <meshStandardMaterial
          color="#0b0b12"
          side={THREE.DoubleSide}
          wireframe={false}
        />
      </mesh>

      {/* Sleeve left */}
      <mesh position={[-0.25, -0.25, 0]}>
        <boxGeometry args={[0.15, 0.35, 0.15]} />
        <meshStandardMaterial color="#0a0a10" />
      </mesh>

      {/* Sleeve right */}
      <mesh position={[0.25, -0.25, 0]}>
        <boxGeometry args={[0.15, 0.35, 0.15]} />
        <meshStandardMaterial color="#0a0a10" />
      </mesh>

      {/* Fabric details - subtle neon accent on edge */}
      <mesh position={[0, -0.1, 0.105]}>
        <boxGeometry args={[0.35, 0.15, 0.02]} />
        <meshStandardMaterial
          color="#ff00ff"
          emissive="#ff00ff"
          emissiveIntensity={0.3}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* String detail */}
      <mesh position={[0, -0.15, -0.1]}>
        <boxGeometry args={[0.2, 0.05, 0.02]} />
        <meshStandardMaterial color="#666" />
      </mesh>

      {/* Soft lighting for realism */}
      <pointLight
        position={[0, -0.3, 0.2]}
        intensity={0.4}
        color="#ff00ff"
        distance={0.8}
      />
    </group>
  );
}
