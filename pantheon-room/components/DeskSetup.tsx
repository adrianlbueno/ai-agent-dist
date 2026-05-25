import { InteractiveSpeaker } from "./scene/InteractiveSpeaker";
import { Html } from "@react-three/drei";
export function DeskSetup() {
  return (
    <group position={[1.8, 0, -2.8]}>
      <mesh position={[0, 0.75, 0]}>
        <boxGeometry args={[2.4, 0.12, 0.8]} />
        <meshStandardMaterial color="#ffa812" />
      </mesh>

      {[-1, 1].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]}>
          <boxGeometry args={[0.08, 0.7, 0.08]} />
          <meshStandardMaterial color="#9d6d6d" />
        </mesh>
      ))}

      {[-0.55, 0.55].map((x, index) => (
        <group key={x} position={[x, 1.25, -0.25]}>
          {/* Monitor body */}
          <mesh>
            <boxGeometry args={[0.9, 0.55, 0.05]} />
            <meshStandardMaterial
              color="#b77070"
              emissive="#00ff88"
              emissiveIntensity={0.25}
            />
          </mesh>

          <Html transform position={[0, 0, 0.031]} scale={0.18} center>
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

          <mesh position={[0, -0.38, 0.05]}>
            <boxGeometry args={[0.08, 0.35, 0.06]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}

      {[-1.35, 1.35].map((x) => (
        <InteractiveSpeaker key={x} position={[x, 1.15, -0.15]} />
      ))}

      <mesh position={[0, 0.88, 0.15]}>
        <boxGeometry args={[1.1, 0.08, 0.35]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
}

export function Bed() {
  return (
    <group position={[-2.4, 0, -2]}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[2.2, 0.35, 1.3]} />
        <meshStandardMaterial color="#a6a6ec" />
      </mesh>
      <mesh position={[0, 0.6, -0.35]}>
        <boxGeometry args={[2.1, 0.15, 1]} />
        <meshStandardMaterial color="#4b2bbf" />
      </mesh>
      <mesh position={[-0.55, 0.78, 0.25]}>
        <boxGeometry args={[0.8, 0.18, 0.45]} />
        <meshStandardMaterial color="#ffb000" />
      </mesh>
    </group>
  );
}

export function NeonLights() {
  return (
    <group>
      <pointLight position={[2.8, 2.4, -2.8]} color="#00ff88" intensity={2.2} />
      <pointLight position={[-2.8, 2.6, -3]} color="#8b5cf6" intensity={1.8} />
      <pointLight position={[0, 2.8, 2]} color="#ff2bd6" intensity={1.4} />

      <mesh position={[0, 4.2, -3.43]}>
        <boxGeometry args={[1.2, 0.05, 0.05]} />
        <meshStandardMaterial
          color="#00ffff"
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </mesh>

      <mesh position={[-2.8, 4.1, -3.43]}>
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
