import { useTexture } from "@react-three/drei";

export function AndeanPoster() {
  const texture = useTexture("../testingImage.webp");

  return (
    <mesh position={[-2.5, 2.5, -3.44]}>
      <planeGeometry args={[1.5, 2]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}
