import { useFrame } from "@react-three/fiber";
import { useRef, useEffect } from "react";
import * as THREE from "three";

export function FloatingParticlesSystem() {
  const dustRef = useRef<THREE.InstancedMesh>(null);
  const smokeRef = useRef<THREE.InstancedMesh>(null);
  const neonRef = useRef<THREE.InstancedMesh>(null);
  const particlesDataRef = useRef<
    Array<{
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      life: number;
    }>
  >([]);

  // Initialize particle data
  useEffect(() => {
    const particles = [];
    for (let i = 0; i < 150; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 8,
        y: Math.random() * 4,
        z: (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.1,
        vz: (Math.random() - 0.5) * 0.3,
        life: Math.random(),
      });
    }
    particlesDataRef.current = particles;
  }, []);

  useFrame(() => {
    const particles = particlesDataRef.current;

    // Update dust particles
    if (dustRef.current) {
      const dummy = new THREE.Object3D();
      particles.forEach((p, i) => {
        if (i < 50) {
          p.x += p.vx * 0.01;
          p.y += p.vy * 0.01;
          p.z += p.vz * 0.01;

          if (p.y > 4) p.y = 0;
          if (p.x > 4) p.x = -4;
          if (p.x < -4) p.x = 4;
          if (p.z > 3) p.z = -3;
          if (p.z < -3) p.z = 3;

          dummy.position.set(p.x, p.y, p.z);
          dummy.scale.setScalar(0.5 + Math.sin(Date.now() * 0.002 + i) * 0.3);
          dummy.updateMatrix();
          dustRef.current!.setMatrixAt(i, dummy.matrix);
        }
      });
      dustRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update smoke particles
    if (smokeRef.current) {
      const dummy = new THREE.Object3D();
      particles.forEach((p, i) => {
        if (i >= 50 && i < 100) {
          const idx = i - 50;
          p.x += p.vx * 0.005;
          p.y += (Math.random() - 0.5) * 0.05;
          p.z += p.vz * 0.005;

          if (p.y > 4) p.y = 0;
          if (p.x > 4) p.x = -4;
          if (p.x < -4) p.x = 4;

          dummy.position.set(p.x, p.y, p.z);
          dummy.scale.setScalar(0.8 + Math.sin(Date.now() * 0.001 + idx) * 0.4);
          dummy.updateMatrix();
          smokeRef.current!.setMatrixAt(idx, dummy.matrix);
        }
      });
      smokeRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update neon particles
    if (neonRef.current) {
      const dummy = new THREE.Object3D();
      particles.forEach((p, i) => {
        if (i >= 100 && i < 150) {
          const idx = i - 100;
          p.x += p.vx * 0.015;
          p.y += p.vy * 0.015;
          p.z += p.vz * 0.015;

          if (p.y > 4) {
            p.y = 0;
            p.x = (Math.random() - 0.5) * 8;
          }
          if (p.x > 4) p.x = -4;
          if (p.x < -4) p.x = 4;
          if (p.z > 3) p.z = -3;
          if (p.z < -3) p.z = 3;

          dummy.position.set(p.x, p.y, p.z);
          dummy.rotation.y = Date.now() * 0.002;
          dummy.scale.setScalar(0.3 + Math.sin(Date.now() * 0.003 + idx) * 0.2);
          dummy.updateMatrix();
          neonRef.current!.setMatrixAt(idx, dummy.matrix);
        }
      });
      neonRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Dust particles - subtle white */}
      <instancedMesh
        ref={dustRef}
        args={[
          new THREE.SphereGeometry(0.02, 8, 8),
          new THREE.MeshStandardMaterial({
            color: "#ccccdd",
            emissive: "#ccccdd",
            emissiveIntensity: 0.4,
            transparent: true,
            opacity: 0.6,
          }),
          50,
        ]}
      />

      {/* Smoke particles - blue tinted */}
      <instancedMesh
        ref={smokeRef}
        args={[
          new THREE.SphereGeometry(0.04, 8, 8),
          new THREE.MeshStandardMaterial({
            color: "#4488ff",
            emissive: "#4488ff",
            emissiveIntensity: 0.3,
            transparent: true,
            opacity: 0.3,
          }),
          50,
        ]}
      />

      {/* Neon particles - cyan and magenta */}
      <instancedMesh
        ref={neonRef}
        args={[
          new THREE.TetrahedronGeometry(0.015, 0),
          new THREE.MeshStandardMaterial({
            color: "#00ffff",
            emissive: "#00ffff",
            emissiveIntensity: 1.2,
            transparent: true,
            opacity: 0.8,
          }),
          50,
        ]}
      />

      {/* Ambient particle light */}
      <pointLight
        position={[0, 2, 0]}
        intensity={0.3}
        color="#00ffcc"
        distance={8}
      />
    </group>
  );
}
