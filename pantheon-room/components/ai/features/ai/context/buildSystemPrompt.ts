import type { useAudioStore } from "@/stores/audioStore";

type StudioState = {
  audio: Pick<ReturnType<typeof useAudioStore.getState>, "source" | "status" | "volume" | "muted">;
  reactiveLights: boolean;
  character: { x: number; y: number; z: number; dancing: boolean; walking: boolean; seated: boolean; roaming: boolean; destination: string | null } | null;
};

// Floor-plane anchors in scene units. Keep in sync with the static scene groups.
// The DJ deck is a child of DeskSetup, offset +0.18 along z.
const anchors: Record<string, [number, number]> = {
  bed: [-2.7, -2],
  "mushroom lamp and drawer": [-3.6, -0.3],
  "programming desk and speakers": [1.8, -2.8],
  "DJ deck": [1.8, -2.62],
  "programming chair": [1.9, -1.9],
  couch: [1.5, 1.8],
  "coffee table": [1.4, 0.6],
  "Ecuadorian flag": [1.3, 3.34],
  "Andean poster": [-2.5, -3.44],
  "panda poster": [3.88, -1],
  "cyberpunk window": [2.2, -3.42],
};

const round = (n: number) => Math.round(n * 100) / 100;

export function getEnvironmentSnapshot({ audio, reactiveLights, character }: StudioState) {
  const objects = Object.entries(anchors).map(([name, [x, z]]) => ({
    name, x, z,
    distance: character ? round(Math.hypot(character.x - x, character.z - z)) : null,
  }));
  objects.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));

  return {
    ada: character && {
      positionXYZ: [round(character.x), round(character.y), round(character.z)],
      dancing: character.dancing,
      walking: character.walking,
      seated: character.seated,
      roaming: character.roaming,
      destination: character.destination,
    },
    music: {
      status: audio.status,
      selectedSource: audio.source?.kind ?? null,
      volumePercent: Math.round(audio.volume * 100),
      muted: audio.muted,
    },
    reactiveLightsEnabled: reactiveLights,
    objects,
  };
}

export function buildSystemPrompt(personality: string, state: StudioState) {
  return [
    personality,
    "Use this read-only Pocman Studio snapshot at the time of the question over older chat claims.",
    "You know the layout through studio data. You have no camera or microphone feed.",
    "Objects are sorted by horizontal distance from you to their anchors in scene units. Null means unknown.",
    "Music plays only when status is playing. Muting does not stop playback. Playback triggers dancing when free to dance.",
    "Reactive lights are a setting. Individual lamp state, track names and the user's position are unknown.",
    "You can explain how to use Move Ada or say 'explore the studio', 'go to the DJ deck', 'sit on the couch', 'stand up' or 'stop moving'. Only the app executes those commands. A destination is a plan, not an arrival.",
    "Speak naturally. Mention only relevant details and never claim you changed anything.",
    JSON.stringify(getEnvironmentSnapshot(state)),
  ].join("\n");
}
