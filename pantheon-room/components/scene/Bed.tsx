"use client";

import { useConfiguredTexture } from "../hooks/useConfiguredTexture";

export function Bed() {
  const blanketTexture = useConfiguredTexture("/blanket.jpg", {
    repeat: [1, 1.4],
  });

  const pillowTexture = useConfiguredTexture("/pillow.jpg");

  console.log("pillowTexture :>> ", pillowTexture);

  return (
    <group position={[-2.7, 0, -2]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[1.5, 0.22, 2.4]} />
        <meshStandardMaterial color="#c6b4ff" />
      </mesh>

      <mesh position={[0, 0.34, 0]}>
        <boxGeometry args={[1.35, 0.22, 2.2]} />
        <meshStandardMaterial color="#95d5a4" />
      </mesh>

      <mesh position={[0, 0.48, -0.18]}>
        <boxGeometry args={[1.28, 0.08, 1.45]} />
        <meshStandardMaterial map={blanketTexture} />
      </mesh>

      <mesh position={[0, 0.5, 0.78]}>
        <boxGeometry args={[1.1, 0.12, 0.38]} />
        <meshStandardMaterial map={pillowTexture} />
      </mesh>

      <mesh position={[0, 0.75, 1.12]}>
        <boxGeometry args={[1.5, 1.1, 0.08]} />
        <meshStandardMaterial color="#c6b4ff" />
      </mesh>
    </group>
  );
}
