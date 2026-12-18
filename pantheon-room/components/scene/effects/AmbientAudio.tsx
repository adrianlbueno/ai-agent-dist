import { PositionalAudio } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { audioController } from "../../../features/audio/audioController";

export function AmbientAudio() {
  const sound = useRef<THREE.PositionalAudio>(null);

  useEffect(() => {
    const audio = sound.current;
    if (!audio) return;
    let active = true;
    const unregister = audioController.registerAmbient({
      play: async () => {
        if (audio.context.state !== "running") await audio.context.resume();
        if (active && !audio.isPlaying) audio.play();
      },
      stop: () => { if (audio.isPlaying) audio.stop(); },
      setVolume: (volume) => audio.setVolume(volume),
    });
    void audioController.playAmbient();
    return () => { active = false; unregister(); };
  }, []);

  return (
    <mesh position={[2.8, 1.2, -2.8]}>
      <boxGeometry args={[0.1, 0.1, 0.1]} />
      <meshBasicMaterial transparent opacity={0} />

      <PositionalAudio
        ref={sound}
        url="/bbc_telephones_07070088.mp3"
        distance={8}
        loop
      />
    </mesh>
  );
}
