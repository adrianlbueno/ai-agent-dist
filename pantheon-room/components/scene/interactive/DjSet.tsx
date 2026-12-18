import { Html } from "@react-three/drei";
import { useState } from "react";
import { audioController } from "../../../features/audio/audioController";
import { useAudioStore } from "../../../stores/audioStore";

export function DjSet() {
  const [hovered, setHovered] = useState(false);
  const isMixing = useAudioStore((state) => state.source?.kind === "dj" && state.status === "playing");
  const needsRetry = useAudioStore((state) => state.source?.kind === "dj" && (state.status === "blocked" || state.status === "error"));

  const playMix = () => {
    void audioController.playDj();
    void audioController.playAmbient();
  };
  const stopMix = () => audioController.stopDj();

  return (
    <group
      position={[0, 0.93, 0.18]}
      onPointerEnter={() => {
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerLeave={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    >
      {/* Main controller body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.08, 0.45]} />
        <meshStandardMaterial
          color={hovered ? "#1f2937" : "#0b0b12"}
          emissive={hovered ? "#00ffaa" : "#000000"}
          emissiveIntensity={hovered ? 0.4 : 0}
        />
      </mesh>

      {/* Left / right decks */}
      {[-0.43, 0.43].map((x) => (
        <group key={x} position={[x, 0.06, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.025, 48]} />
            <meshStandardMaterial color="#111827" />
          </mesh>

          <mesh
            position={[0, 0.02, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.055, 0.055, 0.03, 32]} />
            <meshStandardMaterial color="#222" />
          </mesh>
        </group>
      ))}

      {/* Mixer section */}
      <group position={[0, 0.07, 0]}>
        {[-0.12, 0, 0.12].map((x) => (
          <mesh key={x} position={[x, 0, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[0.025, 0.06, 0.22]} />
            <meshStandardMaterial color="#e5e7eb" />
          </mesh>
        ))}

        {/* Knobs */}
        {[-0.12, 0, 0.12].map((x) =>
          [-0.18, 0.02, 0.18].map((z) => (
            <mesh
              key={`${x}-${z}`}
              position={[x, 0.055, z]}
              castShadow
              receiveShadow
            >
              <sphereGeometry args={[0.025, 16, 16]} />
              <meshStandardMaterial color="#d1d5db" />
            </mesh>
          )),
        )}
      </group>

      {/* Animated pads */}
      {[-0.55, -0.48, -0.41, 0.41, 0.48, 0.55].map((x) => (
        <mesh
          key={x}
          position={[x, 0.065, 0.16]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.045, 0.015, 0.045]} />
          <meshStandardMaterial
            color={isMixing ? "#ff00aa" : "#00ff88"}
            emissive={isMixing ? "#ff00aa" : "#00ff88"}
            emissiveIntensity={isMixing ? 3 : 1.5}
          />
        </mesh>
      ))}

      {(hovered || needsRetry) && (
        <Html position={[0, 0.35, 0]} center>
          <div
            className="rounded-xl border border-white/20 bg-black/80 p-3 text-white backdrop-blur"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="mb-2 text-center text-sm font-bold">DJ CONTROL</div>

            <div className="flex gap-2">
              <button
                onClick={playMix}
                className="rounded bg-green-500 px-3 py-1 text-xs font-bold text-black"
              >
                MIX
              </button>

              <button
                onClick={stopMix}
                className="rounded bg-red-500 px-3 py-1 text-xs font-bold text-black"
              >
                STOP
              </button>
            </div>
            <div role="status" aria-live="polite" className="mt-2 text-xs">
              {needsRetry ? "Mix could not play. Press MIX to try again." : ""}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
