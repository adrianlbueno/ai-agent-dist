export function CoffeeTable() {
  return (
    <group position={[1.4, 0, 0.6]}>
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.08, 0.7]} />
        <meshStandardMaterial
          color="#34334d" roughness={0.21} metalness={0.34}
          emissive="#2e799e"
          emissiveIntensity={0.08}
        />
      </mesh>
      {[
        [-0.5, 0.15, -0.25],
        [0.5, 0.15, -0.25],
        [-0.5, 0.15, 0.25],
        [0.5, 0.15, 0.25],
      ].map((pos, i) => (
        <mesh
          key={i}
          position={pos as [number, number, number]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.06, 0.3, 0.06]} />
          <meshStandardMaterial color="#343652" roughness={0.32} metalness={0.58} />
        </mesh>
      ))}

      {/* Decorative object */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.08, 0.03, 16, 32]} />
        <meshStandardMaterial
          color="#ff66aa"
          emissive="#ff66aa"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}
