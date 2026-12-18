import { useState } from "react";
import type { PointLight } from "three";
import { ReactiveLights } from "../effects/ReactiveLights";

export function NeonLights({ output, enabled }: { output: AudioNode | null; enabled: boolean }) {
  const [bass, setBass] = useState<PointLight | null>(null);
  const [mid, setMid] = useState<PointLight | null>(null);
  const [high, setHigh] = useState<PointLight | null>(null);
  return (
    <group>
      <pointLight ref={setBass} position={[2.8, 2.4, -2.8]} color="#00ff88" intensity={2.2} />
      <pointLight ref={setMid} position={[-2.8, 2.6, -3]} color="#8b5cf6" intensity={1.8} />
      <pointLight ref={setHigh} position={[0, 2.8, 2]} color="#ff2bd6" intensity={1.4} />
      {bass && mid && high && <ReactiveLights output={output} enabled={enabled} bass={bass} mid={mid} high={high} />}

      <mesh position={[0, 4.2, -3.43]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.05, 0.05]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </mesh>

      <mesh position={[-2.8, 4.1, -3.43]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.05, 0.05]} />
        <meshStandardMaterial
          color="#ff2bd6"
          emissive="#ff2bd6"
          emissiveIntensity={2}
        />
      </mesh>
    </group>
  );
}
