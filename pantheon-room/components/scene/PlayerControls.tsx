import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const keys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
};

export function PlayerControls() {
  const playerRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "w") keys.forward = true;
      if (e.key === "s") keys.backward = true;
      if (e.key === "a") keys.left = true;
      if (e.key === "d") keys.right = true;
    };

    const up = (e: KeyboardEvent) => {
      if (e.key === "w") keys.forward = false;
      if (e.key === "s") keys.backward = false;
      if (e.key === "a") keys.left = false;
      if (e.key === "d") keys.right = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((_, delta) => {
    if (!playerRef.current) return;

    const speed = 3;

    const direction = new THREE.Vector3();

    if (keys.forward) direction.z -= 1;
    if (keys.backward) direction.z += 1;
    if (keys.left) direction.x -= 1;
    if (keys.right) direction.x += 1;

    direction.normalize();

    playerRef.current.position.x += direction.x * speed * delta;
    playerRef.current.position.z += direction.z * speed * delta;
  });

  return (
    <group ref={playerRef} position={[0, 1.6, 2.8]}>
      <PerspectiveCamera makeDefault fov={60} rotation={[0, 0, 0]} />
    </group>
  );
}
