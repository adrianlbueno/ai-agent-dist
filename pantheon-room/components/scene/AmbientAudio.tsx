import { PositionalAudio } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

export function AmbientAudio() {
  const sound = useRef<THREE.PositionalAudio>(null);

  return (
    <mesh position={[2.8, 1.2, -2.8]}>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshBasicMaterial transparent opacity={0} />

      <PositionalAudio
        ref={sound}
        url="../bbc_telephones_07070088.mp3"
        distance={8}
        loop
        autoplay
      />
    </mesh>
  );
}
