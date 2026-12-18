export function ProgrammingChair() {
  return (
    <group position={[1.9, 0, -1.9]} rotation={[0, Math.PI, 0]}>
      {/* Seat */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.12, 0.7]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* Backrest */}
      <mesh position={[0, 0.95, -0.28]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 1, 0.12]} />
        <meshStandardMaterial
          color="#1f2937"
          emissive="#7c3aed"
          emissiveIntensity={0.25}
        />
      </mesh>

      {/* Headrest */}
      <mesh position={[0, 1.55, -0.22]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.22, 0.1]} />
        <meshStandardMaterial color="#2b3548" />
      </mesh>

      {/* Chair base */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.35, 16]} />
        <meshStandardMaterial color="#555" />
      </mesh>

      {/* Legs */}
      {[0, 72, 144, 216, 288].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        return (
          <mesh
            key={angle}
            position={[Math.cos(rad) * 0.22, 0.05, Math.sin(rad) * 0.22]}
            rotation={[0, -rad, Math.PI / 10]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.35, 0.03, 0.05]} />
            <meshStandardMaterial color="#666" />
          </mesh>
        );
      })}

      {/* Ambient glow */}
      <pointLight
        position={[0, 1, 0]}
        color="#7c3aed"
        intensity={0.8}
        distance={2}
      />
    </group>
  );
}
