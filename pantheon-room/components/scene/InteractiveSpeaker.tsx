import { Html } from "@react-three/drei";
import { ThreeElements } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";

type InteractiveSpeakerProps = {
  position: ThreeElements["group"]["position"];
};

type RadioStation = {
  name: string;
  url_resolved: string;
};

const CUENCA_RADIO_API =
  "https://de1.api.radio-browser.info/json/stations/search?countrycode=EC&hidebroken=true&limit=40&order=clickcount&reverse=true";

const ERROR_SOUND_URL = "/bbc_telephones_07070088.mp3";

export function InteractiveSpeaker({ position }: InteractiveSpeakerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [stationIndex, setStationIndex] = useState(0);
  const [currentStationName, setCurrentStationName] = useState("Ecuador Radio");

  const emitMusicState = (playing: boolean) => {
    window.dispatchEvent(
      new CustomEvent("pantheon:music-state", {
        detail: { isPlaying: playing },
      }),
    );
  };

  const openPanel = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setIsOpen(true);
  };

  const closePanelSoon = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 300);
  };

  const previousStation = async () => {
    const stationList = await loadStations();

    if (stationList.length === 0) {
      setCurrentStationName("No stations found.");
      setIsPlaying(false);
      emitMusicState(false);
      return;
    }

    const previousIndex =
      (stationIndex - 1 + stationList.length) % stationList.length;

    await playStation(previousIndex);
  };
  const stopErrorSound = () => {
    if (!errorAudioRef.current) return;

    errorAudioRef.current.pause();
    errorAudioRef.current.currentTime = 0;
    errorAudioRef.current.src = "";
    errorAudioRef.current.load();
    errorAudioRef.current = null;
  };

  const playErrorSound = () => {
    stopErrorSound();

    const errorAudio = new Audio(ERROR_SOUND_URL);
    errorAudio.volume = 0.45;
    errorAudio.loop = false;

    errorAudioRef.current = errorAudio;
    errorAudio.play().catch(() => {});
  };

  const loadStations = async () => {
    if (stations.length > 0) return stations;

    const response = await fetch(CUENCA_RADIO_API);
    const data: RadioStation[] = await response.json();

    const validStations = data.filter((station) => station.url_resolved);

    setStations(validStations);
    return validStations;
  };

  const getAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = 0.6;
    }

    return audioRef.current;
  };

  const playStation = async (index: number) => {
    const stationList = await loadStations();
    const station = stationList[index];

    if (!station) {
      setCurrentStationName("No station found.");
      setIsPlaying(false);
      emitMusicState(false);
      return;
    }

    const audio = getAudio();

    try {
      stopErrorSound();

      audio.pause();
      audio.src = station.url_resolved;
      audio.load();

      await audio.play();

      stopErrorSound();

      setCurrentStationName(station.name);
      setStationIndex(index);
      setIsPlaying(true);
      emitMusicState(true);
    } catch {
      playErrorSound();

      setCurrentStationName("Station failed. Try Next.");
      setIsPlaying(false);
      emitMusicState(false);
    }
  };

  const playPause = async () => {
    const audio = getAudio();

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      emitMusicState(false);
      return;
    }

    await playStation(stationIndex);
  };

  const nextStation = async () => {
    const stationList = await loadStations();

    if (stationList.length === 0) {
      setCurrentStationName("No stations found.");
      setIsPlaying(false);
      emitMusicState(false);
      return;
    }

    const nextIndex = (stationIndex + 1) % stationList.length;
    await playStation(nextIndex);
  };

  const changeVolume = (value: number) => {
    const audio = getAudio();
    audio.volume = value / 100;
  };

  useEffect(() => {
    const handleDjMix = async (event: Event) => {
      const customEvent = event as CustomEvent<{
        isMixing: boolean;
        audio?: HTMLAudioElement;
      }>;

      if (!customEvent.detail.isMixing) {
        setIsPlaying(false);
        return;
      }

      const sharedAudio = customEvent.detail.audio;

      if (!sharedAudio) return;

      audioRef.current = sharedAudio;

      setCurrentStationName("LIVE DJ MIX");
      setIsPlaying(true);
    };

    window.addEventListener("pantheon:dj-mix", handleDjMix);

    return () => {
      window.removeEventListener("pantheon:dj-mix", handleDjMix);
    };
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
              {currentStationName}
            </div>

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
                {isPlaying ? "Pause" : "Play"}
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
                defaultValue="60"
                onChange={(e) => changeVolume(Number(e.target.value))}
              />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
