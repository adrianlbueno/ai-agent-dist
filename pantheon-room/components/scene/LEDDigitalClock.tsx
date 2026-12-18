import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function LEDDigitalClock() {
  const clockRef = useRef<THREE.Group>(null);
  const digitsRef = useRef<THREE.InstancedMesh>(null);

  useFrame(({ clock }) => {
    if (clockRef.current) {
      // Subtle floating animation
      clockRef.current.position.y +=
        Math.sin(clock.getElapsedTime() * 0.5) * 0.001;
    }

    // Animate digit segments
    if (digitsRef.current) {
      const dummy = new THREE.Object3D();
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const timeString = `${hours}:${minutes}`;

      for (let i = 0; i < timeString.length; i++) {
        const char = timeString[i];
        const x = i * 0.12 - 0.2;

        // Glow intensity varies per segment
        const glowIntensity =
          char !== ":"
            ? 1 + Math.sin(clock.getElapsedTime() * 2 + i) * 0.3
            : 0.8;

        dummy.position.set(x, 0, 0);
        dummy.scale.setScalar(glowIntensity);
        dummy.updateMatrix();
        digitsRef.current.setMatrixAt(i, dummy.matrix);
      }
      digitsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[3.2, 3.8, -3]} ref={clockRef}>
      {/* Clock enclosure */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.65, 0.35, 0.08]} />
        <meshStandardMaterial color="#0a0a1a" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Display screen background */}
      <mesh position={[0, 0, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.3, 0.02]} />
        <meshStandardMaterial color="#000a0a" metalness={0.3} roughness={0.5} />
      </mesh>

      {/* LED digit segments - simplified using boxes */}
      <instancedMesh
        ref={digitsRef}
        args={[
          new THREE.BoxGeometry(0.08, 0.15, 0.01),
          new THREE.MeshStandardMaterial({
            color: "#00ff88",
            emissive: "#00ff88",
            emissiveIntensity: 1.2,
            transparent: true,
            opacity: 0.95,
          }),
          6,
        ]}
        position={[0, 0, 0.06]}
        castShadow
      />

      {/* Decorative segment bars for visual depth */}
      {[-0.25, -0.05, 0.15, 0.35].map((x, idx) => (
        <mesh key={idx} position={[x, 0, 0.06]} castShadow receiveShadow>
          <boxGeometry args={[0.02, 0.18, 0.01]} />
          <meshStandardMaterial
            color="#00aa66"
            emissive="#00aa66"
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}

      {/* Clock frame accent */}
      <mesh position={[-0.325, 0, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.02, 0.35, 0.06]} />
        <meshStandardMaterial
          color="#ff00ff"
          emissive="#ff00ff"
          emissiveIntensity={0.4}
        />
      </mesh>

      <mesh position={[0.325, 0, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.02, 0.35, 0.06]} />
        <meshStandardMaterial
          color="#ff00ff"
          emissive="#ff00ff"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Display glow */}
      <pointLight
        position={[0, 0, 0.1]}
        intensity={1.2}
        color="#00ff88"
        distance={1.5}
      />

      {/* Ambient accent light */}
      <pointLight
        position={[0.3, 0.2, 0.08]}
        intensity={0.6}
        color="#ff00ff"
        distance={1}
      />
    </group>
  );
}
