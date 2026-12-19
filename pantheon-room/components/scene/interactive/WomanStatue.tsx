import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import * as THREE from "three";
import { useAudioStore } from "../../../stores/audioStore";

import styles from "./AdaBubble.module.css";
import type { AssistantState } from "@/components/ai/features/ai/types";

export type CharacterReader = () => {
  x: number;
  y: number;
  z: number;
  dancing: boolean;
} | null;

type Props = {
  readerRef: Ref<CharacterReader>;
  onInteract: () => void;
  assistantState: AssistantState;
  caption: string;
};

const STATE_VISUALS = {
  idle: {
    label: "Talk to Ada",
    color: "#ff66cc",
  },
  listening: {
    label: "Listening...",
    color: "#60a5fa",
  },
  thinking: {
    label: "Thinking...",
    color: "#a78bfa",
  },
  speaking: {
    label: "Speaking...",
    color: "#4ade80",
  },
};

export function WomanStatue({ onInteract, assistantState, readerRef, caption }: Props) {
  const womanRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Sample the rendered pose only when a conversation turn starts.
  const dancing = useRef(false);
  useImperativeHandle(readerRef, () => () => {
    const woman = womanRef.current;
    if (!woman) return null;
    const { x, y, z } = woman.position;
    return { x, y, z, dancing: dancing.current };
  }, []);

  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const isDancing = useAudioStore((state) => state.status === "playing");

  const isThinking = assistantState === "thinking";
  const isSpeaking = assistantState === "speaking";
  const isListening = assistantState === "listening";

  const visual = isThinking
    ? STATE_VISUALS.thinking
    : isSpeaking
      ? STATE_VISUALS.speaking
      : isListening
        ? STATE_VISUALS.listening
        : STATE_VISUALS.idle;

  useEffect(() => {
    const resetKeys = () => {
      keys.current.forward = false;
      keys.current.backward = false;
      keys.current.left = false;
      keys.current.right = false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;

      if (
        target instanceof HTMLElement &&
        (target.closest("input, textarea, select, button") ||
          target.isContentEditable)
      ) {
        resetKeys();
        return;
      }

      const key = e.key.toLowerCase();

      if (key === "arrowup") keys.current.forward = true;
      if (key === "arrowdown") keys.current.backward = true;
      if (key === "arrowleft") keys.current.left = true;
      if (key === "arrowright") keys.current.right = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === "arrowup") keys.current.forward = false;
      if (key === "arrowdown") keys.current.backward = false;
      if (key === "arrowleft") keys.current.left = false;
      if (key === "arrowright") keys.current.right = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", resetKeys);
    window.addEventListener("focusin", resetKeys);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", resetKeys);
      window.removeEventListener("focusin", resetKeys);
      resetKeys();
    };
  }, []);

  useFrame((state, delta) => {
    const woman = womanRef.current;

    if (!woman) return;

    const speed = 1.5;
    const time = state.clock.elapsedTime;

    if (keys.current.forward) woman.position.z -= speed * delta;
    if (keys.current.backward) woman.position.z += speed * delta;
    if (keys.current.left) woman.position.x -= speed * delta;
    if (keys.current.right) woman.position.x += speed * delta;

    // Keep dancing during push-to-talk so spoken questions sample the visible dance.
    dancing.current = false;
    if (isSpeaking) {
      woman.rotation.y = Math.sin(time * 2) * 0.06;
      woman.position.y = Math.abs(Math.sin(time * 3)) * 0.025;
    } else if (isThinking) {
      woman.rotation.y = 0;
      woman.position.y = 0;
    } else if (isDancing) {
      dancing.current = true;
      woman.rotation.y = Math.sin(time * 4) * 0.25;
      woman.position.y = Math.abs(Math.sin(time * 6)) * 0.08;
    } else {
      woman.rotation.y = 0;
      woman.position.y = 0;
    }

    // Reactive light based on assistant state.
    if (lightRef.current) {
      if (isThinking) {
        lightRef.current.intensity = 1.5 + Math.sin(time * 3) * 0.5;
      } else if (isSpeaking) {
        lightRef.current.intensity = 1.8 + Math.sin(time * 8) * 0.4;
      } else {
        lightRef.current.intensity = 1.2;
      }
    }
  });

  return (
    <group ref={womanRef} position={[1.5, 0, 1]}>
      {/* Body */}
      <mesh
        position={[0, 1, 0]}
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          onInteract();
        }}
      >
        <capsuleGeometry args={[0.22, 1.1, 8, 16]} />

        <meshStandardMaterial
          color="#ff99cc"
          emissive={visual.color}
          emissiveIntensity={0.4}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Head */}
      <mesh
        position={[0, 1.9, 0]}
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          onInteract();
        }}
      >
        <sphereGeometry args={[0.18, 32, 32]} />

        <meshStandardMaterial
          color="#ffd6e7"
          emissive={visual.color}
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Assistant status */}
      <Html position={[0, 2.4, 0]} center>
        {caption && (
          <div className={styles.bubble} aria-hidden="true">
            {caption.length > 150 ? "…" + caption.slice(-147).replace(/^\S+\s+/, "") : caption}
          </div>
        )}
        <button
          type="button"
          onClick={onInteract}
          style={{
            background: "rgba(15, 12, 30, 0.9)",
            color: visual.color,
            border: `1px solid ${visual.color}`,
            borderRadius: "12px",
            padding: "8px 14px",
            fontSize: "12px",
            fontFamily: "monospace",
            whiteSpace: "nowrap",
            userSelect: "none",
            cursor: "pointer",
            boxShadow: `0 0 15px ${visual.color}44`,
          }}
        >
          {visual.label}
        </button>
      </Html>

      {/* Reactive character lighting */}
      <pointLight
        ref={lightRef}
        position={[0, 1.5, 0]}
        color={visual.color}
        intensity={1.2}
        distance={3}
      />
    </group>
  );
}
