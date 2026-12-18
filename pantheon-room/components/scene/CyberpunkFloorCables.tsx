import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function CyberpunkFloorCables() {
  const cableGroup1Ref = useRef<THREE.Group>(null);
  const cableGroup2Ref = useRef<THREE.Group>(null);

  useFrame(() => {
    // Subtle animation of cables - small vibrations
    if (cableGroup1Ref.current) {
      cableGroup1Ref.current.position.y +=
        Math.sin(Date.now() * 0.002) * 0.0005;
    }
    if (cableGroup2Ref.current) {
      cableGroup2Ref.current.position.y +=
        Math.cos(Date.now() * 0.0025) * 0.0005;
    }
  });

  return (
    <group>
      {/* Cable bundle from desk to server rack */}
      <group ref={cableGroup1Ref} position={[-0.5, -0.02, 0]}>
        {/* Main bundle 1 - cyan */}
        <mesh position={[-1.5, 0.05, 0.5]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.015, 0.015, 2.5, 8]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Individual strand 1 - magenta */}
        <mesh position={[-1.2, 0.08, 0.3]} rotation={[0, 0, 0.2]}>
          <cylinderGeometry args={[0.008, 0.008, 2.2, 6]} />
          <meshStandardMaterial
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Individual strand 2 - orange */}
        <mesh position={[-1.8, 0.06, 0.7]} rotation={[0, 0, 0.4]}>
          <cylinderGeometry args={[0.008, 0.008, 2.4, 6]} />
          <meshStandardMaterial
            color="#ff6600"
            emissive="#ff6600"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Individual strand 3 - green */}
        <mesh position={[-1.3, 0.04, 0.1]} rotation={[0, 0, 0.15]}>
          <cylinderGeometry args={[0.008, 0.008, 2.3, 6]} />
          <meshStandardMaterial
            color="#00ff88"
            emissive="#00ff88"
            emissiveIntensity={0.4}
          />
        </mesh>
      </group>

      {/* Cable bundle from desk area floor - scattered */}
      <group ref={cableGroup2Ref}>
        {/* Spiral cable 1 */}
        <mesh position={[-0.8, 0.04, 1]} rotation={[0, 0, 0.25]}>
          <cylinderGeometry args={[0.012, 0.012, 1.8, 8]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Spiral cable 2 */}
        <mesh position={[0.2, 0.05, 1.3]} rotation={[0, 0, -0.2]}>
          <cylinderGeometry args={[0.012, 0.012, 1.6, 8]} />
          <meshStandardMaterial
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Audio cable - flat */}
        <mesh position={[-1.5, 0.03, 1.5]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.04, 0.008, 2]} />
          <meshStandardMaterial
            color="#ff6600"
            emissive="#ff6600"
            emissiveIntensity={0.4}
          />
        </mesh>

        {/* Power cable - thicker */}
        <mesh position={[0.8, 0.04, -1]} rotation={[0, 0, 0.35]}>
          <cylinderGeometry args={[0.018, 0.018, 2.2, 12]} />
          <meshStandardMaterial
            color="#ff0000"
            emissive="#ff0000"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>

      {/* Ground anchor points for cables */}
      {[
        { pos: [-2, 0, 0], color: "#00ffff" },
        { pos: [1, 0, 1.5], color: "#ff00ff" },
        { pos: [-1.5, 0, 2], color: "#ff6600" },
      ].map((anchor, i) => (
        <mesh key={i} position={anchor.pos as [number, number, number]}>
          <boxGeometry args={[0.08, 0.02, 0.08]} />
          <meshStandardMaterial
            color={anchor.color}
            emissive={anchor.color}
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
