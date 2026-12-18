"use client";

import { AudioMonitor } from "./AudioMonitor";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { DeskSetup } from "./DeskSetup";
import { AndeanPoster } from "./AndeanPoster";
import { Bed } from "./scene/objects/Bed";
import { NeonLights } from "./scene/environment/NeonLights";
import { MushroomLampDesk } from "./scene/interactive/MushroomLamp";
import { WomanStatue } from "./scene/interactive/WomanStatue";
import { ProgrammingChair } from "./scene/objects/ProgrammingChair";
import { AmbientAudio } from "./scene/effects/AmbientAudio";
import { Couch } from "./scene/objects/Couch";
import { CoffeeTable } from "./scene/objects/CoffeeTable";
import { PandaPoster } from "./PandaPoster";
import { EcuadorFlag } from "./scene/objects/EcuadorFlag";
import { CyberpunkWindow } from "./scene/environment/CyberpunkWindow";
import { useEffect, useState, useSyncExternalStore } from "react";
import { audioController } from "../features/audio/audioController";

type OutputController = { subscribeOutput?: (listener: (node: AudioNode | null) => void) => () => void; getOutput?: () => AudioNode | null };
const outputController: OutputController = audioController as OutputController;
const subscribeOutput = (listener: () => void) => outputController.subscribeOutput?.(listener) ?? (() => {});
const getOutput = () => outputController.getOutput?.() ?? null;
const getServerOutput = () => null;

function Room() {
  return (
    <group>
      {/* Main room floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[8, 0.1, 7]} />
        <meshStandardMaterial color="#fdbebe" />
      </mesh>

      {/* Left entrance/bathroom area floor */}
      <mesh position={[-4.5, -0.05, 2.2]} receiveShadow>
        <boxGeometry args={[3, 0.1, 3.4]} />
        <meshStandardMaterial color="#fbfbfbae" />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 2.5, -3.5]} receiveShadow>
        <boxGeometry args={[8, 5, 0.1]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>

      {/* Right wall */}
      <mesh position={[4, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.1, 5, 7]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>

      {/* Bottom wall */}
      <mesh position={[0, 2.5, 3.5]} receiveShadow>
        <boxGeometry args={[8, 5, 0.1]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>

      {/* Left upper wall */}
      <mesh position={[-4, 2.5, -1]} receiveShadow>
        <boxGeometry args={[0.1, 5, 5]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>

      {/* Left entrance wall */}
      <mesh position={[-6, 2.5, 2.2]} receiveShadow>
        <boxGeometry args={[0.1, 5, 3.4]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>

      {/* Inner vertical wall */}
      <mesh position={[-3, 2.5, 2.2]} receiveShadow>
        <boxGeometry args={[0.1, 5, 3.4]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>

      {/* Inner horizontal wall */}
      <mesh position={[-4.5, 2.5, 0.5]} receiveShadow>
        <boxGeometry args={[3, 5, 0.1]} />
        <meshStandardMaterial color="#ffeeee" />
      </mesh>
    </group>
  );
}

export function PantheonRoom() {
  const output = useSyncExternalStore(subscribeOutput, getOutput, getServerOutput);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => () => audioController.dispose(), []);
  const enabled = choice ?? !reducedMotion;
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <button type="button" aria-pressed={enabled} onClick={() => setChoice(!enabled)} style={{ position: "absolute", top: 16, left: 16, zIndex: 1 }}>
        Reactive lights: {enabled ? "on" : "off"}
      </button>
      {process.env.NODE_ENV === "development" && <AudioMonitor output={output} enabled={enabled} />}
      <Canvas
        style={{ width: "100%", height: "100%", display: "block" }}
        shadows
      >
        <color attach="background" args={["#9ac07f"]} />

        <ambientLight intensity={0.25} />
        <pointLight
          position={[2, 4, 2]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-radius={8}
          shadow-bias={-0.0005}
        />

        <Room />
        <Bed />
        <AmbientAudio />
        <MushroomLampDesk />
        <WomanStatue />
        <DeskSetup />
        <ProgrammingChair />
        <CyberpunkWindow />
        <EcuadorFlag />
        <Couch />
        <CoffeeTable />
        <AndeanPoster />
        <PandaPoster />
        <NeonLights output={output} enabled={enabled} />

        <OrbitControls />
      </Canvas>
    </div>
  );
}
