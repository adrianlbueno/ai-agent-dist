import { Html, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const womanKeys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
};

export function WomanStatue() {
  const womanRef = useRef<THREE.Group>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [isDancing, setIsDancing] = useState(false);

  const sombreroTexture = useTexture("/pillow.jpg");

  useEffect(() => {
    const handleMusicState = (event: Event) => {
      const customEvent = event as CustomEvent<{ isPlaying: boolean }>;
      setIsDancing(customEvent.detail.isPlaying);
    };

    window.addEventListener("pantheon:music-state", handleMusicState);

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === "t") setIsThinking((prev) => !prev);

      if (key === "arrowup") womanKeys.forward = true;
      if (key === "arrowdown") womanKeys.backward = true;
      if (key === "arrowleft") womanKeys.left = true;
      if (key === "arrowright") womanKeys.right = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === "arrowup") womanKeys.forward = false;
      if (key === "arrowdown") womanKeys.backward = false;
      if (key === "arrowleft") womanKeys.left = false;
      if (key === "arrowright") womanKeys.right = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("pantheon:music-state", handleMusicState);
    };
  }, []);

  useFrame((state, delta) => {
    if (!womanRef.current) return;

    const speed = 1.5;

    if (womanKeys.forward) womanRef.current.position.z -= speed * delta;
    if (womanKeys.backward) womanRef.current.position.z += speed * delta;
    if (womanKeys.left) womanRef.current.position.x -= speed * delta;
    if (womanKeys.right) womanRef.current.position.x += speed * delta;

    if (isDancing) {
      const time = state.clock.elapsedTime;

      womanRef.current.rotation.y = Math.sin(time * 4) * 0.25;
      womanRef.current.position.y = Math.abs(Math.sin(time * 6)) * 0.08;
    } else {
      womanRef.current.rotation.y = 0;
      womanRef.current.position.y = 0;
    }
  });

  return (
    <group ref={womanRef} position={[1.5, 0, 1]}>
      <mesh position={[0, 1, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.22, 1.1, 8, 16]} />
        <meshStandardMaterial
          color="#ff99cc"
          emissive="#ff4da6"
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial
          color="#ffd6e7"
          emissive="#ff66aa"
          emissiveIntensity={0.5}
        />
      </mesh>

      {isThinking && (
        <group position={[0.45, 2.5, 0]}>
          <mesh position={[-0.18, -0.18, 0]} castShadow>
            <sphereGeometry args={[0.04, 16, 16]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={1}
            />
          </mesh>

          <mesh position={[-0.05, -0.05, 0]} castShadow>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={1}
            />
          </mesh>

          <mesh castShadow>
            <sphereGeometry args={[0.28, 32, 32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#88ccff"
              emissiveIntensity={0.4}
              transparent
              opacity={0.9}
            />
          </mesh>
          <Html center>
            <div
              style={{
                color: "#5cfc00",
                fontWeight: "bold",
                fontSize: "18px",
                fontFamily: "monospace",
                userSelect: "none",
                whiteSpace: "nowrap",
              }}
            >
              whats up with my bed?
            </div>
          </Html>
        </group>
      )}

      <pointLight
        position={[0, 1.5, 0]}
        color="#ff66cc"
        intensity={1.2}
        distance={3}
      />
    </group>
  );
}
