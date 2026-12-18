import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function ServerRack() {
  const ledsRef = useRef<THREE.InstancedMesh>(null);
  const fanRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    // Blinking LEDs
    if (ledsRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 24; i++) {
        dummy.position.x = (i % 6) * 0.12 - 0.3;
        dummy.position.y = Math.floor(i / 6) * 0.12 - 0.15;
        dummy.position.z = 0.15;
        dummy.scale.setScalar(
          0.4 + Math.sin(clock.getElapsedTime() * 4 + i * 0.3) * 0.3,
        );
        dummy.updateMatrix();
        ledsRef.current.setMatrixAt(i, dummy.matrix);
      }
      ledsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Spinning fans
    if (fanRef.current) {
      fanRef.current.rotation.z += 0.05;
    }
  });

  return (
    <group position={[3.5, 1.5, -2.8]}>
      {/* Main rack enclosure */}
      <mesh>
        <boxGeometry args={[0.45, 1, 0.35]} />
        <meshStandardMaterial color="#0b0b12" metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Rack edge accent */}
      <mesh position={[0.23, 0, 0]}>
        <boxGeometry args={[0.02, 1, 0.35]} />
        <meshStandardMaterial
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Server modules - stacked */}
      {[-0.35, -0.1, 0.15, 0.4].map((y, idx) => (
        <group key={idx} position={[0, y, 0]}>
          <mesh>
            <boxGeometry args={[0.4, 0.15, 0.3]} />
            <meshStandardMaterial color="#1a1a2e" />
          </mesh>

          {/* LED indicators */}
          <instancedMesh
            ref={ledsRef}
            args={[
              new THREE.CylinderGeometry(0.018, 0.018, 0.015, 16),
              new THREE.MeshStandardMaterial({
                color: "#00ff88",
                emissive: "#00ff88",
                emissiveIntensity: 1.5,
              }),
              24,
            ]}
            position={[-0.15, 0.08, 0.12]}
          />

          {/* Ventilation mesh */}
          {[0, 0.05, -0.05].map((z, gridIdx) => (
            <mesh key={gridIdx} position={[0, 0, z]}>
              <boxGeometry args={[0.38, 0.13, 0.02]} />
              <meshStandardMaterial
                color="#0a0a14"
                metalness={0.7}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Cooling fans */}
      <group ref={fanRef} position={[0, 0, 0.18]}>
        {/* Fan housing */}
        <mesh>
          <cylinderGeometry args={[0.08, 0.08, 0.04, 32]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.5} />
        </mesh>

        {/* Fan blades */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle) => (
          <mesh
            key={angle}
            position={[Math.cos(angle) * 0.055, 0.02, Math.sin(angle) * 0.055]}
            rotation={[0, 0, angle]}
          >
            <boxGeometry args={[0.09, 0.01, 0.03]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        ))}
      </group>

      {/* Power indicator light */}
      <pointLight
        position={[0.2, -0.4, 0.15]}
        intensity={1}
        color="#00ff88"
        distance={0.8}
      />

      {/* Heat glow simulation */}
      <pointLight
        position={[0, 0, 0.25]}
        intensity={0.4}
        color="#ff4400"
        distance={1.5}
      />
    </group>
  );
}
