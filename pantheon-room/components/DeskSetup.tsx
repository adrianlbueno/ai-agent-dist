import { DjSet } from "./scene/interactive/DjSet";
import { InteractiveSpeaker } from "./scene/interactive/InteractiveSpeaker";
import { CRTScreen } from "./scene/objects/CRTScreen";

export function DeskSetup({
  onSelect,
}: {
  onSelect: (mode: "radio" | "dj") => void;
}) {
  return (
    <group position={[1.8, 0, -2.8]}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.12, 0.8]} />
        <meshStandardMaterial color="#96614e" roughness={0.46} />
      </mesh>

      {[-1, 1].map((x) => (
        <mesh key={x} position={[x, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.7, 0.08]} />
          <meshStandardMaterial
            color="#344158"
            metalness={0.58}
            roughness={0.34}
          />
        </mesh>
      ))}

      {[-0.55, 0.55].map((x, index) => (
        <group key={x} position={[x, 1.25, -0.25]}>
          {/* Monitor body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.9, 0.55, 0.05]} />

            <meshStandardMaterial
              color="#192439"
              roughness={0.32}
              metalness={0.15}
            />
          </mesh>

          {/* CRT display */}
          <CRTScreen mode={index === 0 ? "terminal" : "dos"} />

          {/* Power indicator */}
          <mesh position={[0.4, -0.26, 0.028]}>
            <sphereGeometry args={[0.008, 8, 8]} />
            <meshBasicMaterial color="#65ff83" toneMapped={false} />
          </mesh>

          {/* Monitor stand */}
          <mesh position={[0, -0.38, 0.05]} castShadow receiveShadow>
            <boxGeometry args={[0.08, 0.35, 0.06]} />

            <meshStandardMaterial
              color="#252c43"
              metalness={0.44}
              roughness={0.35}
            />
          </mesh>
        </group>
      ))}

      {[-1.35, 1.35].map((x) => (
        <InteractiveSpeaker
          key={x}
          onSelect={onSelect}
          position={[x, 1.15, -0.15]}
        />
      ))}

      <mesh position={[0, 0.88, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.08, 0.35]} />
        <meshStandardMaterial
          color="#252c43"
          metalness={0.44}
          roughness={0.35}
        />
      </mesh>
      <DjSet onSelect={onSelect} />
    </group>
  );
}
