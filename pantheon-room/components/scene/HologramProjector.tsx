import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function HologramProjector() {
  const projectorRef = useRef<THREE.Group>(null);
  const holoGroupRef = useRef<THREE.Group>(null);
  const panelRef = useRef<THREE.InstancedMesh>(null);
  const scanLinesRef = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);

  useFrame(({ clock }) => {
    if (holoGroupRef.current) {
      holoGroupRef.current.rotation.z += 0.003;
      holoGroupRef.current.rotation.y =
        Math.sin(clock.getElapsedTime() * 0.5) * 0.3;
      holoGroupRef.current.position.y =
        Math.sin(clock.getElapsedTime() * 1.2) * 0.3;
    }

    if (scanLinesRef.current) {
      scanLinesRef.current.position.y = ((Date.now() * 0.003) % 1.5) - 0.75;
      scanLinesRef.current.material.opacity =
        0.4 + Math.sin(Date.now() * 0.005) * 0.2;
    }

    // Floating UI panels
    if (panelRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + clock.getElapsedTime() * 0.5;
        const radius = 0.6;
        dummy.position.x = Math.cos(angle) * radius;
        dummy.position.y = Math.sin(angle * 2) * 0.3;
        dummy.position.z = Math.sin(angle) * radius;
        dummy.rotation.y = angle;
        dummy.updateMatrix();
        panelRef.current.setMatrixAt(i, dummy.matrix);
      }
      panelRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[-2, 1.2, 1.5]} ref={projectorRef}>
      {/* Projector base */}
      <mesh>
        <boxGeometry args={[0.3, 0.15, 0.3]} />
        <meshStandardMaterial color="#0b0b12" />
      </mesh>

      {/* Projector lens */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.08, 32]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Lens glow */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.01, 32]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Hologram projection group */}
      <group ref={holoGroupRef} position={[0, 1, 0]}>
        {/* Core rotating cube */}
        <mesh>
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={1.5}
            wireframe={true}
          />
        </mesh>

        {/* Floating UI panels */}
        <instancedMesh
          ref={panelRef}
          args={[
            new THREE.BoxGeometry(0.25, 0.15, 0.02),
            new THREE.MeshStandardMaterial({
              color: "#00ffff",
              emissive: "#00ffaa",
              emissiveIntensity: 1.2,
              transparent: true,
              opacity: 0.7,
              wireframe: true,
            }),
            6,
          ]}
        />

        {/* Data visualization bars */}
        {[0, 1, 2].map((i) => (
          <group key={i} position={[i * 0.3 - 0.3, -0.2, 0]}>
            {[0, 1, 2, 3].map((j) => (
              <mesh
                key={j}
                position={[0, j * 0.08, 0]}
                scale={[
                  1,
                  0.6 + Math.sin(Date.now() * 0.006 + i + j * 0.5) * 0.3,
                  1,
                ]}
              >
                <boxGeometry args={[0.08, 0.06, 0.02]} />
                <meshStandardMaterial
                  color="#ff00ff"
                  emissive="#ff00ff"
                  emissiveIntensity={1}
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Scan lines effect */}
      <mesh ref={scanLinesRef} position={[0, 0, 0.5]}>
        <planeGeometry args={[0.8, 0.1]} />
        <meshStandardMaterial
          color="#00ff88"
          emissive="#00ff88"
          emissiveIntensity={1}
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* Projector light source */}
      <pointLight
        position={[0, 0.15, 0.15]}
        intensity={1.5}
        color="#00ffff"
        distance={3}
      />
    </group>
  );
}
