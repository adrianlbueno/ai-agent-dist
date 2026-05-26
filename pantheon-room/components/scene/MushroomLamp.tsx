import { Html } from "@react-three/drei";
import { useState } from "react";

export function MushroomLampDesk() {
  const [isDrawerHovered, setIsDrawerHovered] = useState(false);
  const [isLampHovered, setIsLampHovered] = useState(false);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLightOn, setIsLightOn] = useState(true);

  return (
    <group position={[-3.6, 0, -0.3]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 0.44, 0.45]} />
        <meshStandardMaterial color="#7fff16" />
      </mesh>

      {/* Drawer */}
      <mesh
        position={[0, 0.3, isDrawerOpen ? 0.42 : 0.231]}
        onPointerEnter={() => setIsDrawerHovered(true)}
        onPointerLeave={() => setIsDrawerHovered(false)}
        onClick={() => setIsDrawerOpen((prev) => !prev)}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.34, 0.12, 0.04]} />
        <meshStandardMaterial color="#f9f9f9" />

        {isDrawerHovered && (
          <Html position={[0, 0.18, 0]} center>
            <div className="rounded-lg bg-black/80 px-2 py-1 text-xs text-white backdrop-blur">
              {isDrawerOpen ? "Close Drawer" : "Open Drawer"}
            </div>
          </Html>
        )}
      </mesh>

      {/* Handle */}
      <mesh
        position={[0, 0.3, isDrawerOpen ? 0.45 : 0.26]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.18, 0.015, 0.01]} />
        <meshStandardMaterial
          color="#ff66aa"
          emissive="#ff66aa"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Lamp stem */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.055, 0.07, 0.28, 24]} />
        <meshStandardMaterial color="#f5e6c8" />
      </mesh>

      {/* Lamp cap */}
      <mesh
        position={[0, 0.73, 0]}
        onPointerEnter={() => setIsLampHovered(true)}
        onPointerLeave={() => setIsLampHovered(false)}
        onClick={() => setIsLightOn((prev) => !prev)}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.22, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />

        <meshStandardMaterial
          color={isLightOn ? "#ff4d6d" : "#552233"}
          emissive={isLightOn ? "#ff3366" : "#000000"}
          emissiveIntensity={isLightOn ? 1.4 : 0}
        />

        {isLampHovered && (
          <Html position={[0, 0.35, 0]} center>
            <div className="rounded-lg bg-black/80 px-2 py-1 text-xs text-white backdrop-blur">
              {isLightOn ? "Turn Light Off" : "Turn Light On"}
            </div>
          </Html>
        )}
      </mesh>

      {isLightOn && (
        <pointLight
          position={[0, 0.8, 0]}
          color="#ff66aa"
          intensity={1.5}
          distance={3}
        />
      )}
    </group>
  );
}
