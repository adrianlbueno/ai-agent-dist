import { Html } from "@react-three/drei";
import { ThreeElements } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { audioController } from "../../../features/audio/audioController";
import { useAudioStore } from "../../../stores/audioStore";

type InteractiveSpeakerProps = { position: ThreeElements["group"]["position"] };

export function InteractiveSpeaker({ position }: InteractiveSpeakerProps) {
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const radioLoading = useAudioStore((state) => state.radioLoading);
  const radioError = useAudioStore((state) => state.radioError);
  const status = useAudioStore((state) => state.status);
  const source = useAudioStore((state) => state.source);
  const error = useAudioStore((state) => state.error);
  const volume = useAudioStore((state) => state.volume);
  const isPlaying = status === "playing";

  const openPanel = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setIsOpen(true);
  };
  const closePanelSoon = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => setIsOpen(false), 300);
  };
  const previousStation = () => { void audioController.playAmbient(); void audioController.selectRadio(-1); };
  const nextStation = () => { void audioController.playAmbient(); void audioController.selectRadio(1); };
  const playPause = () => {
    void audioController.playAmbient();
    if (radioLoading) audioController.cancelRadioSelection();
    else if (isPlaying || status === "loading") audioController.pause();
    else if (source) {
      void audioController.play(source);
    } else void audioController.selectRadio(0);
  };
  const changeVolume = (value: number) => audioController.setVolume(value / 100);

  useEffect(() => () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
  }, []);

  return (
    <group
      position={position}
      onPointerEnter={openPanel}
      onPointerLeave={closePanelSoon}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.25, 0.5, 0.25]} />
        <meshStandardMaterial color="#ffffff" />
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

      {isOpen && (
        <Html position={[0, 0.65, 0]} center zIndexRange={[100, 0]}>
          <div
            onPointerEnter={openPanel}
            onPointerLeave={closePanelSoon}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="flex min-w-48 flex-col gap-2 rounded-xl border border-white/20 bg-black/80 p-3 text-xs text-white backdrop-blur"
          >
            <div className="max-w-44 truncate font-semibold">
              {source?.label ?? "Ecuador Radio"}
            </div>
            {radioLoading && <div role="status">Loading stations...</div>}
            {radioError && <div role="alert">{radioError}</div>}
            {error && <div role="alert">{error}</div>}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={previousStation}
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={playPause}
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20"
              >
                {radioLoading ? "Cancel" : isPlaying || status === "loading" ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={nextStation}
                className="rounded-md bg-white/10 px-2 py-1 hover:bg-white/20"
              >
                Next
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(volume * 100)}
                aria-label="Volume"
                onChange={(e) => changeVolume(Number(e.target.value))}
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
