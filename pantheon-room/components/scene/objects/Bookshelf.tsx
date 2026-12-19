import { Html } from "@react-three/drei";

const books = [
  { title: "CODE", color: "#bc6d61", height: 0.42 },
  { title: "AI", color: "#615f91", height: 0.48 },
  { title: "WEB", color: "#437c80", height: 0.39 },
  { title: "DATA", color: "#b58a54", height: 0.45 },
  { title: "UX", color: "#a05f83", height: 0.4 },
  { title: "JS", color: "#797b54", height: 0.46 },
];

export function Bookshelf() {
  return (
    <group position={[-0.75, 0, -3.2]}>
      {/* A shallow walnut cabinet keeps the books clear of the desk. */}
      <mesh position={[0, 0.95, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 1.9, 0.08]} />
        <meshStandardMaterial color="#382c3b" roughness={0.8} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.95, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 1.9, 0.38]} />
          <meshStandardMaterial color="#65465a" roughness={0.7} />
        </mesh>
      ))}
      {[0.05, 0.65, 1.25, 1.85].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.08, 0.4]} />
          <meshStandardMaterial color="#765467" roughness={0.65} />
        </mesh>
      ))}
      {[0.09, 0.69, 1.29].map((base, row) => (
        <group key={base}>
          {books.map((book, index) => {
            const height = book.height - (row === 1 ? 0.04 : 0);
            return (
              <group key={book.title} position={[-0.42 + index * 0.165, base + height / 2, 0.02]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.14, height, 0.25]} />
                  <meshStandardMaterial color={book.color} roughness={0.85} />
                </mesh>
                <Html transform center position={[0, 0, 0.127]} scale={0.025} pointerEvents="none">
                  <div style={{ color: "#fff1d2", fontSize: "5px", fontWeight: 700, letterSpacing: "0.03em", whiteSpace: "nowrap", writingMode: "vertical-rl" }}>
                    {book.title}
                  </div>
                </Html>
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
}
