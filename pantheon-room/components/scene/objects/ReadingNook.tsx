export function ReadingNook() {
  return (
    <group position={[-1.45, 0, 0.95]}>
      {/* Low woven rug and a soft armchair facing into the room. */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.82, 0.82, 0.03, 32]} />
        <meshStandardMaterial color="#80657e" roughness={1} />
      </mesh>
      <group rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.38, 0.78]} />
          <meshStandardMaterial color="#51445f" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.7, -0.32]} castShadow receiveShadow>
          <boxGeometry args={[0.85, 0.72, 0.18]} />
          <meshStandardMaterial color="#51445f" roughness={0.95} />
        </mesh>
        {[-0.36, 0.36].map((x) => (
          <mesh key={x} position={[x, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.38, 0.78]} />
            <meshStandardMaterial color="#65516d" roughness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 0.53, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.14, 0.58]} />
          <meshStandardMaterial color="#aa8495" roughness={1} />
        </mesh>
        <mesh position={[0, 0.78, -0.2]} rotation={[-0.12, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.35, 0.12]} />
          <meshStandardMaterial color="#c18f83" roughness={1} />
        </mesh>
      </group>
      {/* Table with a warm reading light. */}
      <group position={[-0.92, 0, -0.05]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.29, 0.29, 0.06, 24]} />
          <meshStandardMaterial color="#87604e" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.035, 0.06, 0.45, 12]} />
          <meshStandardMaterial color="#493e50" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 16]} />
          <meshStandardMaterial color="#493e50" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.04, 0.27, 12]} />
          <meshStandardMaterial color="#b88d65" metalness={0.55} />
        </mesh>
        <mesh position={[0, 0.84, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.18, 0.18, 20, 1, true]} />
          <meshStandardMaterial color="#f0bd83" emissive="#d17452" emissiveIntensity={0.35} side={2} />
        </mesh>
        <pointLight position={[0, 0.76, 0]} color="#ffbd83" intensity={0.8} distance={2} />
      </group>
    </group>
  );
}
