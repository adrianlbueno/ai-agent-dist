import { useTexture } from "@react-three/drei";

export function AndeanPoster() {
  const texture = useTexture("../new_sticker_summer_26_this_is_it.jpg");

  return (
    <mesh position={[-2.5, 2.5, -3.44]} castShadow receiveShadow>
      <planeGeometry args={[1.5, 2]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}
