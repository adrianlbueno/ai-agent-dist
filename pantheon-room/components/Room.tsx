"use client";

import { AudioMonitor } from "./AudioMonitor";
import { Canvas } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { StudioView } from "./StudioView";
import styles from "./Studio.module.css";
import { DeskSetup } from "./DeskSetup";
import { AndeanPoster } from "./AndeanPoster";
import { Bed } from "./scene/objects/Bed";
import { NeonLights } from "./scene/environment/NeonLights";
import { MushroomLampDesk } from "./scene/interactive/MushroomLamp";
import { WomanStatue } from "./scene/interactive/WomanStatue";
import { ProgrammingChair } from "./scene/objects/ProgrammingChair";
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
        <meshStandardMaterial color="#414059" roughness={0.37} metalness={0.14} />
      </mesh>

      {/* Left entrance/bathroom area floor */}
      <mesh position={[-5, -0.05, 2.2]} receiveShadow>
        <boxGeometry args={[2, 0.1, 3.4]} />
        <meshStandardMaterial color="#34334c" />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 2.5, -3.5]} receiveShadow>
        <boxGeometry args={[8, 5, 0.1]} />
        <meshStandardMaterial color="#777895" />
      </mesh>

      {/* Right wall */}
      <mesh position={[4, 2.5, 0]} receiveShadow>
        <boxGeometry args={[0.1, 5, 7]} />
        <meshStandardMaterial color="#777895" />
      </mesh>

      {/* Bottom wall */}
      <mesh position={[0, 2.5, 3.5]} receiveShadow>
        <boxGeometry args={[8, 5, 0.1]} />
        <meshStandardMaterial color="#777895" />
      </mesh>

      {/* Left upper wall */}
      <mesh position={[-4, 2.5, -1]} receiveShadow>
        <boxGeometry args={[0.1, 5, 5]} />
        <meshStandardMaterial color="#777895" />
      </mesh>

      {/* Left entrance wall */}
      <mesh position={[-6, 2.5, 2.2]} receiveShadow>
        <boxGeometry args={[0.1, 5, 3.4]} />
        <meshStandardMaterial color="#777895" />
      </mesh>

      {/* Inner vertical wall */}
      <mesh position={[-3, 2.5, 2.2]} receiveShadow>
        <boxGeometry args={[0.1, 5, 3.4]} />
        <meshStandardMaterial color="#777895" />
      </mesh>

      {/* Inner horizontal wall */}
      <mesh position={[-4.5, 2.5, 0.5]} receiveShadow>
        <boxGeometry args={[3, 5, 0.1]} />
        <meshStandardMaterial color="#777895" />
      </mesh>
    </group>
  );
}

export function PantheonRoom() {
  const output = useSyncExternalStore(subscribeOutput, getOutput, getServerOutput);
  const [view, setView] = useState({ deck: false });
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
    <div className={styles.studio}>
      <button type="button" aria-pressed={enabled} onClick={() => setChoice(!enabled)} className={styles.light}>
        Reactive lights: {enabled ? "on" : "off"}
      </button>
      <div role="group" aria-label="Camera presets" className={styles.views}>
        <button type="button" aria-pressed={!view.deck} onClick={() => setView({ deck: false })}>Room</button>
        <button type="button" aria-pressed={view.deck} onClick={() => setView({ deck: true })}>DJ deck</button>
      </div>
      {process.env.NODE_ENV === "development" && <AudioMonitor output={output} enabled={enabled} />}
      <Canvas
        style={{ width: "100%", height: "100%", display: "block", isolation: "isolate" }}
        camera={{ position: [0.85, 11.7, 6.2], fov: 50 }}
        dpr={[1, 1.5]}
        shadows
      >
        <color attach="background" args={["#060919"]} />

        <hemisphereLight args={["#d2dcff", "#ad81c9", 0.65]} />
        <pointLight
          position={[2, 4, 2]}
          color="#ffddca"
          intensity={5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-radius={8}
          shadow-bias={-0.0005}
        />

        <Room />
        <Bed />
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

        {enabled && !reducedMotion && (
          <Sparkles count={64} size={1.8} opacity={0.45} speed={0.18}
            position={[0, 2, 0]} scale={[7.4, 3.6, 6]} color="#a4ebff" />
        )}
        <StudioView view={view} reduced={reducedMotion} />
      </Canvas>
    </div>
  );
}
