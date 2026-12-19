import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

const plantBaseX = [-3, 3, -2.5];

export function PlantCactusSystem() {
  const plant1Ref = useRef<THREE.Group>(null);
  const plant2Ref = useRef<THREE.Group>(null);
  const plant3Ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    // Gentle sway for all plants
    [plant1Ref, plant2Ref, plant3Ref].forEach((plantRef, idx) => {
      if (plantRef.current) {
        plantRef.current.rotation.z =
          Math.sin(clock.getElapsedTime() * 0.4 + idx * 0.5) * 0.05;
        plantRef.current.position.x = plantBaseX[idx] +
          Math.sin(clock.getElapsedTime() * 0.2 + idx * 0.7) * 0.002;
      }
    });
  });

  const createCactus = () => (
    <group ref={plant1Ref} position={[-3, 0.3, 2]}>
      {/* Pot */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.15, 0.18, 0.15, 16]} />
        <meshStandardMaterial color="#8B4513" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* Pot rim */}
      <mesh position={[0, 0.075, 0]}>
        <torusGeometry args={[0.15, 0.015, 8, 16]} />
        <meshStandardMaterial color="#6B3410" metalness={0.3} roughness={0.6} />
      </mesh>

      {/* Soil */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.04, 16]} />
        <meshStandardMaterial color="#3a2a1a" />
      </mesh>

      {/* Main cactus body - saguaro style */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.35, 6]} />
        <meshStandardMaterial color="#2a4d2a" />
      </mesh>

      {/* Side arms */}
      {[
        { x: -0.12, z: 0 },
        { x: 0.12, z: 0 },
        { x: 0, z: 0.12 },
        { x: 0, z: -0.12 },
      ].map((pos, i) => (
        <mesh key={i} position={[pos.x, 0.22, pos.z]} rotation={[0, 0, 0.3]}>
          <cylinderGeometry args={[0.04, 0.04, 0.18, 6]} />
          <meshStandardMaterial color="#2a4d2a" />
        </mesh>
      ))}

      {/* Neon accent glow on edges */}
      <mesh position={[0, 0.15, 0.085]}>
        <boxGeometry args={[0.08, 0.35, 0.02]} />
        <meshStandardMaterial
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.5}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* Spines (simplified) */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh
          key={`spine-${i}`}
          position={[
            Math.cos((i / 12) * Math.PI * 2) * 0.085,
            0.1 + (i % 3) * 0.1,
            Math.sin((i / 12) * Math.PI * 2) * 0.085,
          ]}
        >
          <boxGeometry args={[0.008, 0.02, 0.008]} />
          <meshStandardMaterial color="#ccaa00" />
        </mesh>
      ))}

      {/* Plant light */}
      <pointLight
        position={[0, 0.2, 0.15]}
        intensity={0.4}
        color="#00ff88"
        distance={0.8}
      />
    </group>
  );

  const createTrailingPlant = () => (
    <group ref={plant2Ref} position={[3, 2.5, -3]}>
      {/* Pot */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.12, 16]} />
        <meshStandardMaterial color="#4a3a2a" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* Soil */}
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.11, 0.03, 16]} />
        <meshStandardMaterial color="#2a1a0a" />
      </mesh>

      {/* Leaves - trailing vines */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group
          key={i}
          position={[
            Math.sin(i * 0.5) * 0.15,
            0.08 - i * 0.12,
            Math.cos(i * 0.5) * 0.12,
          ]}
        >
          {/* Leaf */}
          <mesh rotation={[0, i * 0.3, 0.3]} castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
            <meshStandardMaterial color="#1a3a1a" />
          </mesh>

          {/* Leaf glow */}
          <mesh
            position={[0, 0, 0.015]}
            rotation={[0, i * 0.3, 0.3]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.065, 0.04, 0.01]} />
            <meshStandardMaterial
              color="#00ff88"
              emissive="#00ff88"
              emissiveIntensity={0.4}
              transparent
              opacity={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Plant light */}
      <pointLight
        position={[0.1, 0.1, 0.1]}
        intensity={0.3}
        color="#00ff88"
        distance={0.6}
      />
    </group>
  );

  const createSmallPlant = () => (
    <group ref={plant3Ref} position={[-2.5, 0.4, 2]}>
      {/* Small pot */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.1, 16]} />
        <meshStandardMaterial color="#6a5a4a" metalness={0.1} roughness={0.9} />
      </mesh>

      {/* Soil */}
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.02, 16]} />
        <meshStandardMaterial color="#3a2a1a" />
      </mesh>

      {/* Small succulent leaves */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.08, 0.08, Math.sin(angle) * 0.08]}
            rotation={[0, angle, 0.4]}
          >
            <boxGeometry args={[0.06, 0.04, 0.02]} />
            <meshStandardMaterial color="#0a4a1a" />
          </mesh>
        );
      })}

      {/* Center glow */}
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial
          color="#ff00ff"
          emissive="#ff00ff"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Plant light */}
      <pointLight
        position={[0, 0.15, 0.1]}
        intensity={0.3}
        color="#ff00ff"
        distance={0.6}
      />
    </group>
  );

  return (
    <group>
      {createCactus()}
      {createTrailingPlant()}
      {createSmallPlant()}
    </group>
  );
}
