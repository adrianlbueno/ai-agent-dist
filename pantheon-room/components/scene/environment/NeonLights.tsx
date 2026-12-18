import { useState } from "react";
import { AdditiveBlending, Color, type PointLight } from "three";
import { ReactiveLights } from "../effects/ReactiveLights";

// Soft additive halos on the back wall; no full-screen postprocessing pass.
function Halo({ x, y, color }: { x: number; y: number; color: string }) {
  const [uniforms] = useState(() => ({ tint: { value: new Color(color) } }));
  return (
    <mesh position={[x, y, -3.404]} raycast={() => {}}>
      <planeGeometry args={[2.35, 1.4]} />
      <shaderMaterial transparent depthWrite={false} blending={AdditiveBlending} uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }`}
        fragmentShader={`
          varying vec2 vUv;
          uniform vec3 tint;
          void main() {
            vec2 p = abs(vUv - 0.5);
            float d = length(vec2(max(p.x - 0.245, 0.) * 1.68, p.y));
            gl_FragColor = vec4(tint, 0.48 * exp(-10. * d) * (1. - smoothstep(0.30, 0.42, d)));
            #include <colorspace_fragment>
          }`} />
    </mesh>
  );
}

export function NeonLights({ output, enabled }: { output: AudioNode | null; enabled: boolean }) {
  const [bass, setBass] = useState<PointLight | null>(null);
  const [mid, setMid] = useState<PointLight | null>(null);
  const [high, setHigh] = useState<PointLight | null>(null);
  return (
    <group>
      <pointLight ref={setBass} position={[2.8, 2.4, -2.8]} color="#00ff88" intensity={3.5} />
      <pointLight ref={setMid} position={[-2.8, 2.6, -3]} color="#8b5cf6" intensity={3.1} />
      <pointLight ref={setHigh} position={[0, 2.8, 2]} color="#ff2bd6" intensity={2.6} />
      {bass && mid && high && <ReactiveLights output={output} enabled={enabled} bass={bass} mid={mid} high={high} />}
    </group>
  );
}

export function NeonFixtures() {
  return (
    <group>
      <Halo x={0} y={4.2} color="#00ffff" />
      <Halo x={-2.8} y={4.1} color="#ff2bd6" />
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
