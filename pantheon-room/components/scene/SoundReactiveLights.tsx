import { useFrame } from "@react-three/fiber";
import { useRef, useEffect, useState } from "react";
import * as THREE from "three";

export function SoundReactiveLights() {
  return null;
  const [isPlaying, setIsPlaying] = useState(false);
  const intensityRef = useRef(0);

  useEffect(() => {
    const handleMusicState = (event: Event) => {
      const customEvent = event as CustomEvent;
      setIsPlaying(customEvent.detail.isPlaying);
    };

    window.addEventListener("pantheon:music-state", handleMusicState);
    return () =>
      window.removeEventListener("pantheon:music-state", handleMusicState);
  }, []);

  useFrame(() => {
    // Smooth intensity falloff
    if (isPlaying) {
      intensityRef.current = Math.min(intensityRef.current + 0.1, 1.5);
    } else {
      intensityRef.current = Math.max(intensityRef.current - 0.05, 0);
    }

    // Add subtle randomness for music reactivity
    const pulseAmount = Math.sin(Date.now() * 0.003) * 0.5 + 1;
    const finalIntensity = intensityRef.current * pulseAmount;

    lightsRef.current.forEach((light) => {
      light.intensity = finalIntensity;
    });
  });

  return (
    <group>
      {/* Neon strip #1 - Ceiling back corner */}
      <group position={[-2, 4.5, -3]}>
        <mesh>
          <boxGeometry args={[1.5, 0.06, 0.1]} />
          <meshStandardMaterial
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (lightsRef.current[0] = light)}
          position={[0, 0.1, 0]}
          intensity={0.5}
          color="#ff00ff"
          distance={2}
        />
      </group>

      {/* Neon strip #2 - Ceiling right */}
      <group position={[2.5, 4.5, 0]}>
        <mesh>
          <boxGeometry args={[1, 0.06, 0.1]} />
          <meshStandardMaterial
            color="#00ffff"
            emissive="#00ffff"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (lightsRef.current[1] = light)}
          position={[0, 0.1, 0]}
          intensity={0.5}
          color="#00ffff"
          distance={2}
        />
      </group>

      {/* Neon strip #3 - Desk corner accent */}
      <group position={[-2.5, 1.5, 1]}>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[1.2, 0.06, 0.08]} />
          <meshStandardMaterial
            color="#ff6600"
            emissive="#ff6600"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (lightsRef.current[2] = light)}
          position={[0, 0.1, 0]}
          intensity={0.5}
          color="#ff6600"
          distance={2}
        />
      </group>

      {/* Neon strip #4 - Wall accent */}
      <group position={[-3.8, 2.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[1.5, 0.06, 0.08]} />
          <meshStandardMaterial
            color="#00ff88"
            emissive="#00ff88"
            emissiveIntensity={1}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (lightsRef.current[3] = light)}
          position={[0, 0.1, 0]}
          intensity={0.5}
          color="#00ff88"
          distance={2}
        />
      </group>

      {/* Main reactive strip around desk area */}
      <group position={[0, 1.2, 0]}>
        <mesh>
          <boxGeometry args={[2, 0.08, 0.1]} />
          <meshStandardMaterial
            color="#ff00ff"
            emissive="#ff00ff"
            emissiveIntensity={1.2}
          />
        </mesh>
        <pointLight
          ref={(light) => light && (lightsRef.current[4] = light)}
          position={[0, 0.1, 0]}
          intensity={0.8}
          color="#ff00ff"
          distance={3}
        />
      </group>

      {/* Reactive accent light */}
      <pointLight
        ref={(light) => light && (lightsRef.current[5] = light)}
        position={[-1.5, 2, 0.5]}
        intensity={0.3}
        color="#00ffff"
        distance={4}
      />
    </group>
  );
}
