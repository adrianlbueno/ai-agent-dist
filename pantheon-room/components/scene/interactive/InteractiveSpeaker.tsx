import { Html, useCursor } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { useState } from "react";
import { useAudioStore } from "../../../stores/audioStore";

type InteractiveSpeakerProps = {
  position: ThreeElements["group"]["position"];
  onSelect: (mode: "radio") => void;
};

export function InteractiveSpeaker({ position, onSelect }: InteractiveSpeakerProps) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  const isPlaying = useAudioStore((state) => state.status === "playing");

  return (
    <group
      position={position}
      onPointerEnter={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta <= 5) onSelect("radio");
      }}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.5, 0.25]} />
        <meshStandardMaterial color="#ffffff" emissive="#00ffaa" emissiveIntensity={hovered ? 0.26 : 0} />
      </mesh>

      <mesh position={[0, 0.08, 0.13]} castShadow receiveShadow>
        <circleGeometry args={[0.08, 32]} />
        <meshStandardMaterial color="#222" />
      </mesh>

      {isPlaying && (
        <>
          {[
            [-0.12, 0.75, 0],
            [0.05, 0.92, 0],
            [0.18, 1.08, 0],
          ].map((pos, i) => (
            <group key={i} position={pos as [number, number, number]}>
              <Html
                center
                style={{ pointerEvents: "none", userSelect: "none" }}
              >
                <div
                  style={{
                    color: "#00ffaa",
                    fontSize: `${16 + i * 4}px`,
                    textShadow: "0 0 12px #00ffaa",
                    animation: `floatMusic ${2 + i}s ease-in-out infinite`,
                  }}
                >
                  ♪
                </div>
              </Html>
            </group>
          ))}
        </>
      )}
    </group>
  );
}
