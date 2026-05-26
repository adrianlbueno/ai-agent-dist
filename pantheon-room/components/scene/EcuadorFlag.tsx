import { Html } from "@react-three/drei";

export function EcuadorFlag() {
  return (
    <group position={[1.3, 1.4, 3.34]}>
      <mesh position={[0, 0, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 1.6, 0.04]} />

        <meshStandardMaterial emissiveIntensity={0.25} />
      </mesh>

      {/* Flag */}
      <Html transform center distanceFactor={1.5}>
        <div
          style={{
            width: "520px",
            height: "320px",
            borderRadius: "8px",
            overflow: "hidden",
          }}
        >
          {/* Yellow */}
          <div
            style={{
              height: "50%",
              background: "#FFD100",
            }}
          />

          {/* Blue */}
          <div
            style={{
              height: "25%",
              background: "#0033A0",
            }}
          />

          {/* Red */}
          <div
            style={{
              height: "25%",
              background: "#D50032",
            }}
          />
        </div>
      </Html>

      {/* Glow */}
      <pointLight
        position={[0, 0, 0.4]}
        color="#ffd54a"
        intensity={1.2}
        distance={4}
      />
    </group>
  );
}
