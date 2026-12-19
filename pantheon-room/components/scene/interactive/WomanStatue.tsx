import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import * as THREE from "three";
import { useAudioStore } from "../../../stores/audioStore";

import { displayX, displayZ, type Movement } from "../../../features/navigation/movement.mjs";
import styles from "./AdaBubble.module.css";
import type { AssistantState } from "@/components/ai/features/ai/types";

export type CharacterReader = () => {
  x: number;
  y: number;
  z: number;
  dancing: boolean;
  walking: boolean;
  seated: boolean;
  roaming: boolean;
  destination: string | null;
} | null;

type Props = {
  movement: Movement;
  reduced: boolean;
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

export function WomanStatue({ onInteract, assistantState, readerRef, caption, movement, reduced }: Props) {
  const womanRef = useRef<THREE.Group>(null);
  const leftHip = useRef<THREE.Group>(null);
  const rightHip = useRef<THREE.Group>(null);
  const leftKnee = useRef<THREE.Group>(null);
  const rightKnee = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Sample the rendered pose only when a conversation turn starts.
  const dancing = useRef(false);
  useImperativeHandle(readerRef, () => () => {
    const woman = womanRef.current;
    if (!woman) return null;
    const { x, y, z } = woman.position;
    const { walking, seated, roaming, destination } = movement.pose;
    return { x, y, z, dancing: dancing.current, walking, seated: seated === 1, roaming, destination };
  }, [movement]);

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
      if (e.key === "Escape") {
        movement.stop();
        resetKeys();
        return;
      }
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
  }, [movement]);

  useFrame((state, delta) => {
    const woman = womanRef.current;

    if (!woman) return;

    const time = state.clock.elapsedTime;
    const held = keys.current;
    movement.step(delta, Number(held.right) - Number(held.left),
      Number(held.backward) - Number(held.forward),
      assistantState === "idle" || assistantState === "error", reduced);
    const pose = movement.pose;
    const { seated, walking, stride } = pose;
    const swing = walking && !reduced ? Math.sin(stride) : 0;
    // Bend the hips forward and fold the lower legs back onto the cushion edge.
    // Limit the trailing foot to the planner's 0.24-unit clearance.
    const bend = -Math.PI * 0.5 * seated;
    if (leftHip.current && rightHip.current && leftKnee.current && rightKnee.current) {
      leftHip.current.rotation.x = bend + swing * 0.12;
      rightHip.current.rotation.x = bend - swing * 0.12;
      leftKnee.current.rotation.x = -bend + Math.max(0, swing) * 0.035;
      rightKnee.current.rotation.x = -bend + Math.max(0, -swing) * 0.035;
    }
    const standing = !walking && seated === 0;
    dancing.current = standing && isDancing && !isThinking && !isSpeaking && !reduced;
    const dance = dancing.current;
    const talk = standing && isSpeaking && !reduced;
    woman.rotation.y = pose.yaw + (dance ? Math.sin(time * 4) * 0.25 : talk ? Math.sin(time * 2) * 0.06 : 0);
    const lift = dance ? Math.abs(Math.sin(time * 6)) * 0.08 :
      talk ? Math.abs(Math.sin(time * 3)) * 0.025 : Math.abs(swing) * 0.025;
    woman.position.set(displayX(pose), lift - seated * 0.17, displayZ(pose));

    if (lightRef.current) {
      if (isThinking && !reduced) {
        lightRef.current.intensity = 1.5 + Math.sin(time * 3) * 0.5;
      } else if (isSpeaking && !reduced) {
        lightRef.current.intensity = 1.8 + Math.sin(time * 8) * 0.4;
      } else {
        lightRef.current.intensity = 1.2;
      }
    }
  });

  return (
    <group ref={womanRef} position={[2.4, 0, 1]}>
      {[-1, 1].map(side => (
        <group key={side} position={[side * 0.1, 0.94, 0]}
          ref={side < 0 ? leftHip : rightHip}
          onClick={event => { event.stopPropagation(); onInteract(); }}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <capsuleGeometry args={[0.09, 0.46, 6, 12]} />
            <meshStandardMaterial color="#ff99cc" emissive={visual.color} emissiveIntensity={0.3} />
          </mesh>
          <group position={[0, -0.46, 0]} ref={side < 0 ? leftKnee : rightKnee}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.08, 0.4, 6, 12]} />
              <meshStandardMaterial color="#ee91c6" emissive={visual.color} emissiveIntensity={0.25} />
            </mesh>
          </group>
        </group>
      ))}
      {/* Body */}
      <mesh
        position={[0, 1.29, 0]}
        castShadow
        receiveShadow
        onClick={(event) => {
          event.stopPropagation();
          onInteract();
        }}
      >
        <capsuleGeometry args={[0.22, 0.52, 8, 16]} />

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
