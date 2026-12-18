import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function KeyboardMidiController() {
  const knobsRef = useRef<THREE.InstancedMesh>(null);
  const knobIndicatorsRef = useRef<THREE.InstancedMesh>(null);
  const faderRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    // Animate knobs
    if (knobsRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 8; i++) {
        dummy.position.x = (i % 4) * 0.2 - 0.3;
        dummy.position.y = Math.floor(i / 4) * 0.25 + 0.15;
        dummy.position.z = 0;
        dummy.rotation.z = Math.sin(clock.getElapsedTime() * 1.5 + i) * 0.8;
        dummy.updateMatrix();
        knobsRef.current.setMatrixAt(i, dummy.matrix);
      }
      knobsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate knob indicators
    if (knobIndicatorsRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 8; i++) {
        dummy.position.x = (i % 4) * 0.2 - 0.3;
        dummy.position.y = Math.floor(i / 4) * 0.25 + 0.2;
        dummy.position.z = 0.03;
        dummy.rotation.z = Math.sin(clock.getElapsedTime() * 1.5 + i) * 0.8;
        dummy.updateMatrix();
        knobIndicatorsRef.current.setMatrixAt(i, dummy.matrix);
      }
      knobIndicatorsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate faders
    if (faderRef.current) {
      faderRef.current.children.forEach((child, idx) => {
        const fader = child as THREE.Mesh;
        fader.position.y =
          Math.sin(clock.getElapsedTime() * 1.2 + idx * 0.5) * 0.1 - 0.05;
      });
    }
  });

  return (
    <group position={[-1.2, 0.95, 1.3]}>
      {/* Main keyboard body */}
      <mesh>
        <boxGeometry args={[1.2, 0.15, 0.4]} />
        <meshStandardMaterial color="#0b0b12" />
      </mesh>

      {/* Top surface */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[1.15, 0.02, 0.38]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Keys section */}
      <group position={[-0.35, 0.08, -0.08]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} position={[i * 0.12, 0, 0]}>
            {/* Key cap */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.1, 0.04, 0.08]} />
              <meshStandardMaterial color="#222" />
            </mesh>

            {/* Key glow */}
            <mesh position={[0, 0.025, 0]}>
              <boxGeometry args={[0.08, 0.01, 0.06]} />
              <meshStandardMaterial
                color="#00ff88"
                emissive="#00ff88"
                emissiveIntensity={0.6}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Knobs section */}
      <group position={[0.25, 0.08, -0.1]}>
        <instancedMesh
          ref={knobsRef}
          args={[
            new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16),
            new THREE.MeshStandardMaterial({ color: "#333" }),
            8,
          ]}
        />

        {/* Knob indicators */}
        <instancedMesh
          ref={knobIndicatorsRef}
          args={[
            new THREE.BoxGeometry(0.002, 0.03, 0.002),
            new THREE.MeshStandardMaterial({
              color: "#ff6600",
              emissive: "#ff6600",
              emissiveIntensity: 0.8,
            }),
            8,
          ]}
        />
      </group>

      {/* Faders section */}
      <group ref={faderRef} position={[0, 0.08, 0.15]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[i * 0.25 - 0.35, 0, 0]}>
            {/* Fader track */}
            <mesh>
              <boxGeometry args={[0.04, 0.2, 0.02]} />
              <meshStandardMaterial color="#1a1a2e" />
            </mesh>

            {/* Fader handle */}
            <mesh position={[0, 0, 0.015]}>
              <boxGeometry args={[0.06, 0.04, 0.03]} />
              <meshStandardMaterial color="#666" />
            </mesh>

            {/* Fader glow */}
            <mesh position={[0, -0.05, 0.02]}>
              <boxGeometry args={[0.05, 0.01, 0.02]} />
              <meshStandardMaterial
                color="#ff00ff"
                emissive="#ff00ff"
                emissiveIntensity={0.7}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Control panel accent */}
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[1.2, 0.02, 0.4]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Device lighting */}
      <pointLight
        position={[0, 0.12, 0]}
        intensity={0.6}
        color="#00ff88"
        distance={1}
      />
    </group>
  );
}
