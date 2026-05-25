import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export function WallLEDStrips() {
  return null;

  useFrame(({ clock }) => {
    // Animated color cycling and pulsing
    stripsRef.current.forEach((light, idx) => {
      const hueShift = (Date.now() * 0.001 + idx * 0.5) % 360;
      const colors = ["#ff00ff", "#00ffff", "#ff6600", "#00ff88"];
      const colorIndex = Math.floor(hueShift / 90) % colors.length;

      // Update light intensity with smooth pulse
      light.intensity =
        0.8 + Math.sin(clock.getElapsedTime() * 2 + idx * 0.5) * 0.5;
    });

    // Emissive material animation
    if (emissiveRef.current) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 15; i++) {
        dummy.position.x = (i % 5) * 0.3 - 0.6;
        dummy.position.y = Math.floor(i / 5) * 0.4 + 2.5;
        dummy.position.z = 0;
        dummy.scale.setScalar(
          1 + Math.sin(clock.getElapsedTime() * 2.5 + i * 0.3) * 0.3,
        );
        dummy.updateMatrix();
        emissiveRef.current.setMatrixAt(i, dummy.matrix);
      }
      emissiveRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* LED Strip 1 - Back wall horizontal */}
      <group position={[0, 4.2, -3.4]}>
        <mesh>
          <boxGeometry args={[8, 0.08, 0.12]} />
          <meshStandardMaterial
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (stripsRef.current[0] = light)}
          position={[0, 0.1, 0]}
          intensity={1}
          color="#ff00ff"
          distance={3}
        />
      </group>

      {/* LED Strip 2 - Back wall corner accent */}
      <group position={[-3.8, 3, -3.4]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[2, 0.08, 0.12]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (stripsRef.current[1] = light)}
          position={[0, 0.1, 0]}
          intensity={0.8}
          color="#00ffff"
          distance={2.5}
        />
      </group>

      {/* LED Strip 3 - Right wall vertical */}
      <group position={[3.85, 2, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[7, 0.08, 0.12]} />
          <meshStandardMaterial
            color="#ff6600"
            emissive="#ff6600"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (stripsRef.current[2] = light)}
          position={[0, 0, 0.1]}
          intensity={0.8}
          color="#ff6600"
          distance={2.5}
        />
      </group>

      {/* LED Strip 4 - Floor edge accent */}
      <group position={[0, 0.05, 3.45]}>
        <mesh>
          <boxGeometry args={[8, 0.08, 0.12]} />
          <meshStandardMaterial
            color="#00ff88"
            emissive="#00ff88"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (stripsRef.current[3] = light)}
          position={[0, -0.1, 0]}
          intensity={0.7}
          color="#00ff88"
          distance={2}
        />
      </group>

      {/* LED Strip 5 - Desk area ambient */}
      <group position={[-1.5, 1.3, 0.5]}>
        <mesh>
          <boxGeometry args={[1.5, 0.06, 0.1]} />
          <meshStandardMaterial
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={0.9}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (stripsRef.current[4] = light)}
          position={[0, 0.08, 0]}
          intensity={0.8}
          color="#ff00ff"
          distance={2}
        />
      </group>

      {/* Animated LED segment wall (instanced) */}
      <instancedMesh
        ref={emissiveRef}
        args={[
          new THREE.BoxGeometry(0.25, 0.08, 0.1),
          new THREE.MeshStandardMaterial({
            color: "#00ffff",
            emissive: "#00ffff",
            emissiveIntensity: 1.2,
          }),
          15,
        ]}
        position={[-0.75, 0, -3.3]}
      />

      {/* Ambient glow volume */}
      <pointLight
        position={[0, 2, 0]}
        intensity={0.4}
        color="#ff00ff"
        distance={8}
      />
    </group>
  );
}
