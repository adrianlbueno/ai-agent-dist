import { useTexture } from "@react-three/drei";

export function PandaPoster() {
  const texture = useTexture("/pxnda_poster.jpg");

  return (
    <mesh
      position={[3.88, 2.2, -1]}
      rotation={[0, -Math.PI / 2, 0]}
      castShadow
      receiveShadow
    >
      <planeGeometry args={[1.4, 1.9]} />

      <meshBasicMaterial map={texture} />
    </mesh>
  );
}
