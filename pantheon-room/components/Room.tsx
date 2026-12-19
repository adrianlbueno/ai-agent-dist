"use client";

import { OccludingWall } from "./OccludingWall";
import { AudioMonitor } from "./AudioMonitor";
import { PlaybackDock, type Mode } from "./PlaybackDock";
import { Canvas } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { StudioView } from "./StudioView";
import styles from "./Studio.module.css";
import { DeskSetup } from "./DeskSetup";
import { AndeanPoster } from "./AndeanPoster";
import { Bed } from "./scene/objects/Bed";
import { NeonLights, NeonFixtures } from "./scene/environment/NeonLights";
import { MushroomLampDesk } from "./scene/interactive/MushroomLamp";
import {
  WomanStatue,
  type CharacterReader,
} from "./scene/interactive/WomanStatue";
import { ProgrammingChair } from "./scene/objects/ProgrammingChair";
import { Couch } from "./scene/objects/Couch";
import { CoffeeTable } from "./scene/objects/CoffeeTable";
import { Bookshelf } from "./scene/objects/Bookshelf";
import { ReadingNook } from "./scene/objects/ReadingNook";
import { PlantCactusSystem } from "./scene/PlantCactusSystem";
import { PandaPoster } from "./PandaPoster";
import { EcuadorFlag } from "./scene/objects/EcuadorFlag";
import { CyberpunkWindow } from "./scene/environment/CyberpunkWindow";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { audioController } from "../features/audio/audioController";
import { useAudioStore } from "../stores/audioStore";
import { SYSTEM_PROMPT } from "./ai/features/ai/personality";
import { buildSystemPrompt } from "./ai/features/ai/context/buildSystemPrompt";
import { createMovement } from "../features/navigation/movement.mjs";
import { useAssistant } from "./ai/features/ai/hooks/useAssistant";
import { AssistantPanel } from "./ai/features/ai/components/AssistantPanel";

type OutputController = {
  subscribeOutput?: (listener: (node: AudioNode | null) => void) => () => void;
  getOutput?: () => AudioNode | null;
};

const outputController: OutputController = audioController as OutputController;

const subscribeOutput = (listener: () => void) =>
  outputController.subscribeOutput?.(listener) ?? (() => {});
const getOutput = () => outputController.getOutput?.() ?? null;
const getServerOutput = () => null;

function Room({ reduced }: { reduced: boolean }) {
  return (
    <group>
      {/* Main room floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[8, 0.1, 7]} />
        <meshStandardMaterial
          color="#414059"
          roughness={0.37}
          metalness={0.14}
        />
      </mesh>

      {/* Left entrance/bathroom area floor */}
      <mesh position={[-5, -0.05, 2.2]} receiveShadow>
        <boxGeometry args={[2, 0.1, 3.4]} />
        <meshStandardMaterial color="#34334c" />
      </mesh>

      <OccludingWall
        axis="z"
        plane={-3.5}
        center={0}
        span={8}
        inward={1}
        reduced={reduced}
      >
        <CyberpunkWindow />
        <AndeanPoster />
        <NeonFixtures />
      </OccludingWall>
      <OccludingWall
        axis="x"
        plane={4}
        center={0}
        span={7}
        inward={-1}
        reduced={reduced}
      >
        <PandaPoster />
      </OccludingWall>
      <OccludingWall
        axis="z"
        plane={3.5}
        center={0}
        span={8}
        inward={-1}
        reduced={reduced}
      >
        <EcuadorFlag />
      </OccludingWall>
      <OccludingWall
        axis="x"
        plane={-4}
        center={-1}
        span={5}
        inward={1}
        reduced={reduced}
      />
      <OccludingWall
        axis="x"
        plane={-6}
        center={2.2}
        span={3.4}
        inward={1}
        reduced={reduced}
      />
      <OccludingWall
        axis="x"
        plane={-3}
        center={2.2}
        span={3.4}
        reduced={reduced}
      />
      <OccludingWall
        axis="z"
        plane={0.5}
        center={-4.5}
        span={3}
        reduced={reduced}
      />
    </group>
  );
}

export function PantheonRoom() {
  const output = useSyncExternalStore(
    subscribeOutput,
    getOutput,
    getServerOutput,
  );
  const [view, setView] = useState({ deck: false });
  const [panel, setPanel] = useState<Mode | null>(null);
  const [manual, setManual] = useState(false);
  const selectView = (deck: boolean) => {
    setManual(false);
    setView({ deck });
  };
  const [choice, setChoice] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);

  const [movement] = useState(createMovement);
  const readCharacter = useRef<CharacterReader>(null);
  const [chatMode, setChatMode] = useState<"closed" | "open" | "mini">(
    "closed",
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => () => audioController.dispose(), []);
  const enabled = choice ?? !reducedMotion;
  const assistant = useAssistant(
    () =>
      buildSystemPrompt(SYSTEM_PROMPT, {
        audio: useAudioStore.getState(),
        reactiveLights: enabled,
        character: readCharacter.current?.() ?? null,
      }),
    movement,
  );

  return (
    <div className={styles.studio}>
      <button
        type="button"
        aria-pressed={enabled}
        onClick={() => setChoice(!enabled)}
        className={styles.light}
      >
        Reactive lights: {enabled ? "on" : "off"}
      </button>
      <div role="group" aria-label="Camera presets" className={styles.views}>
        <button
          type="button"
          aria-pressed={!manual && !view.deck}
          onClick={() => selectView(false)}
        >
          Room
        </button>
        <button
          type="button"
          aria-pressed={!manual && view.deck}
          onClick={() => selectView(true)}
        >
          DJ deck
        </button>
      </div>
      <PlaybackDock mode={panel} select={setPanel} />
      {process.env.NODE_ENV === "development" && (
        <AudioMonitor output={output} enabled={enabled} />
      )}

      {chatMode !== "closed" && (
        <AssistantPanel
          assistant={assistant}
          minimized={chatMode === "mini"}
          onToggle={() => setChatMode(chatMode === "mini" ? "open" : "mini")}
          onClose={() => {
            assistant.stop();
            setChatMode("closed");
          }}
        />
      )}

      <Canvas
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          isolation: "isolate",
        }}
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

        <Room reduced={reducedMotion} />
        {/* <Bed /> */}
        <MushroomLampDesk />
        <WomanStatue
          movement={movement}
          reduced={reducedMotion}
          readerRef={readCharacter}
          onInteract={() => setChatMode("open")}
          caption={assistant.caption}
          assistantState={assistant.state}
        />
        <DeskSetup onSelect={setPanel} />
        <ProgrammingChair />
        <Couch />
        <CoffeeTable />
        <Bookshelf />
        <ReadingNook />
        {/* <PlantCactusSystem /> */}
        <NeonLights output={output} enabled={enabled} />

        {enabled && !reducedMotion && (
          <Sparkles
            count={64}
            size={1.8}
            opacity={0.45}
            speed={0.18}
            position={[0, 2, 0]}
            scale={[7.4, 3.6, 6]}
            color="#a4ebff"
          />
        )}
        <StudioView
          onManual={() => setManual(true)}
          view={view}
          reduced={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
