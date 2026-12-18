import { DjSet } from "./scene/interactive/DjSet";
import { InteractiveSpeaker } from "./scene/interactive/InteractiveSpeaker";
import { Html } from "@react-three/drei";

export function DeskSetup({ onSelect }: { onSelect: (mode: "radio" | "dj") => void }) {
  return (
    <group position={[1.8, 0, -2.8]}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.12, 0.8]} />
        <meshStandardMaterial color="#96614e" roughness={0.46} />
      </mesh>

      {[-1, 1].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.7, 0.08]} />
          <meshStandardMaterial color="#344158" metalness={0.58} roughness={0.34} />
        </mesh>
      ))}

      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 1.25, -0.25]}>
          {/* Monitor body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.9, 0.55, 0.05]} />
            <meshStandardMaterial
              color="#192439" roughness={0.32}
              emissive="#116974"
              emissiveIntensity={0.25}
            />
          </mesh>

          <Html transform pointerEvents="none" position={[0, 0, 0.031]} scale={0.18} center>
            <div className="h-[180px] w-[300px] overflow-hidden rounded bg-black p-3 shadow-[0_0_30px_rgba(0,255,120,0.4)]">
              <div className="mb-3 h-3 w-24 rounded bg-green-400/80" />

              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="mb-2 flex items-center gap-2">
                  <div className="h-2 w-5 rounded bg-green-900" />

                  <div
                    className="h-2 rounded bg-green-400/80"
                    style={{
                      width: `${60 + ((i * 37) % 180)}px`,
                      opacity: 0.35 + (i % 4) * 0.15,
                    }}
                  />

                  {i % 3 === 0 && (
                    <div className="h-2 w-8 rounded bg-cyan-400/70" />
                  )}
                </div>
              ))}

              <div className="mt-3 flex gap-2">
                <div className="h-12 w-20 rounded border border-green-400/40 bg-green-400/10" />
                <div className="h-12 w-28 rounded border border-cyan-400/40 bg-cyan-400/10" />
                <div className="h-12 w-16 rounded border border-purple-400/40 bg-purple-400/10" />
              </div>
            </div>
          </Html>

          <mesh position={[0, -0.38, 0.05]} castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.35, 0.06]} />
            <meshStandardMaterial color="#252c43" metalness={0.44} roughness={0.35} />
          </mesh>
        </group>
      ))}

      {[-1.35, 1.35].map((x) => (
        <InteractiveSpeaker key={x} onSelect={onSelect} position={[x, 1.15, -0.15]} />
      ))}

      <mesh position={[0, 0.88, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.08, 0.35]} />
        <meshStandardMaterial color="#252c43" metalness={0.44} roughness={0.35} />
      </mesh>
      <DjSet onSelect={onSelect} />
    </group>
  );
}
