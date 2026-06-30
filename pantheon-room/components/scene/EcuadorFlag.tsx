import * as THREE from "three";
import { useTexture } from "@react-three/drei";

export function EcuadorFlag() {
  const flagTexture = useTexture("/ecuador-flag.png");

  return (
    <group position={[1.3, 2.4, 3.34]}>
      {/* Flag Board */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.6, 1.6, 0.04]} />

        <meshStandardMaterial map={flagTexture} />
      </mesh>
    </group>
  );
}
