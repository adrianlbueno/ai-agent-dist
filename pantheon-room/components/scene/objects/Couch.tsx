export function Couch() {
  return (
    <group position={[1.5, 0, 1.8]} rotation={[0, Math.PI, 0]}>
      {/* Base */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.45, 0.9]} />
        <meshStandardMaterial color="#484265" roughness={0.94} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.8, -0.38]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.7, 0.18]} />
        <meshStandardMaterial
          color="#484265" roughness={0.94}
          emissive="#392859"
          emissiveIntensity={0.15}
        />
      </mesh>
      {/* Left arm */}
      <mesh position={[-1.02, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.18, 0.55, 0.9]} />
        <meshStandardMaterial color="#484265" roughness={0.94} />
      </mesh>
      {/* Right arm */}
      <mesh position={[1.02, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.18, 0.55, 0.9]} />
        <meshStandardMaterial color="#484265" roughness={0.94} />
      </mesh>

      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.55, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.18, 0.75]} />
          <meshStandardMaterial color="#8178a1" roughness={0.97} />
        </mesh>
      ))}

      {/* Neon underglow */}
      <pointLight
        position={[0, 0.1, 0]}
        color="#7c3aed"
        intensity={1}
        distance={3}
      />
    </group>
  );
}
