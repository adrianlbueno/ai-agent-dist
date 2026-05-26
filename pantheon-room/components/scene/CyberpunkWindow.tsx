export function CyberpunkWindow() {
  return (
    <group position={[2.2, 2.5, -3.42]}>
      {/* Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.4, 0.08]} />
        <meshStandardMaterial color="#050510" />
      </mesh>

      {/* Glass */}
      <mesh position={[0, 0, 0.05]} castShadow receiveShadow>
        <planeGeometry args={[1.55, 1.15]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive="#38bdf8"
          emissiveIntensity={0.25}
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Cross frame */}
      <mesh position={[0, 0, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.04, 1.25, 0.04]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      <mesh position={[0, 0, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* Outside night glow */}
      <pointLight
        position={[0, 0, 0.5]}
        color="#38bdf8"
        intensity={1.2}
        distance={4}
      />
    </group>
  );
}
