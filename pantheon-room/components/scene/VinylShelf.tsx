import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function VinylShelf() {
  return null;
  const selectedRef = useRef(0);

  useFrame(({ clock }) => {
    if (recordsRef.current) {
      recordsRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        mesh.rotation.z =
          Math.sin(clock.getElapsedTime() * 0.5 + idx * 0.3) * 0.1;
        mesh.position.y = Math.cos(clock.getElapsedTime() * 0.3 + idx) * 0.05;
      });
    }
  });

  return (
    <group position={[-3.2, 2.2, 1]}>
      {/* Shelf structure */}
      <mesh>
        <boxGeometry args={[1.2, 0.08, 0.35]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Back wall support */}
      <mesh position={[0, 0, -0.15]}>
        <boxGeometry args={[1.2, 2, 0.08]} />
        <meshStandardMaterial color="#0a0a12" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* Shelf edge accent */}
      <mesh position={[0, 0.06, 0.2]}>
        <boxGeometry args={[1.2, 0.02, 0.05]} />
        <meshStandardMaterial
          color="#ff6600"
          emissive="#ff6600"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Vinyl records */}
      <group ref={recordsRef}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const colors = [
            "#ff00ff",
            "#00ffff",
            "#ff6600",
            "#00ff88",
            "#6600ff",
            "#ffff00",
          ];
          return (
            <group key={i} position={[-0.5 + (i * 1.2) / 5, 0, 0]}>
              {/* Record sleeve */}
              <mesh>
                <boxGeometry args={[0.155, 0.155, 0.01]} />
                <meshStandardMaterial color="#0a0a0a" />
              </mesh>

              {/* Record label glow */}
              <mesh position={[0, 0, 0.01]}>
                <cylinderGeometry args={[0.065, 0.065, 0.005, 32]} />
                <meshStandardMaterial
                  color={colors[i]}
                  emissive={colors[i]}
                  emissiveIntensity={0.8}
                />
              </mesh>

              {/* Spine detail */}
              <mesh position={[0.08, 0, 0.008]}>
                <boxGeometry args={[0.02, 0.155, 0.005]} />
                <meshStandardMaterial
                  color={colors[i]}
                  emissive={colors[i]}
                  emissiveIntensity={0.5}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Shelf lighting */}
      <pointLight
        position={[0, 0.1, 0]}
        intensity={0.8}
        color="#ff6600"
        distance={1.5}
      />
    </group>
  );
}
