export function CoffeeTable() {
  return (
    <group position={[1.4, 0, 0.6]}>
      {/* Table top */}
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[1.2, 0.08, 0.7]} />
        <meshStandardMaterial
          color="#181825"
          emissive="#00ffaa"
          emissiveIntensity={0.08}
        />
      </mesh>
      {[
        [-0.5, 0.15, -0.25],
        [0.5, 0.15, -0.25],
        [-0.5, 0.15, 0.25],
        [0.5, 0.15, 0.25],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <boxGeometry args={[0.06, 0.3, 0.06]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      ))}

      {/* Decorative object */}
      <mesh position={[0, 0.42, 0]}>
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
