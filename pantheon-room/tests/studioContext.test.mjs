import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const file = new URL("../components/ai/features/ai/context/buildSystemPrompt.ts", import.meta.url);
async function loadContext() {
  if (process.features.typescript) return import(file.href);
  const { default: ts } = await import("typescript");
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import("data:text/javascript," + encodeURIComponent(outputText));
}
const { getEnvironmentSnapshot, buildSystemPrompt } = await loadContext();
const studio = () => ({
  audio: { status: "idle", source: null, volume: 0.6, muted: false },
  reactiveLights: false,
  character: null,
});

test("missing character preserves inventory without inventing proximity", () => {
  const snapshot = getEnvironmentSnapshot(studio());
  assert.equal(snapshot.ada, null);
  assert.ok(snapshot.objects.every(o => o.distance === null));
  assert.ok(snapshot.objects.some(o => o.name === "Ecuadorian flag"));
  assert.equal(snapshot.music.selectedSource, null);
});

test("movement changes nearest object independently of dance height", () => {
  const state = studio();
  state.character = { x: 1.5, y: 0.08, z: 1, dancing: true };
  const first = getEnvironmentSnapshot(state);
  assert.equal(first.objects[0].name, "coffee table");
  assert.equal(first.objects[0].distance, 0.41);
  state.character.x = -2.7;
  state.character.z = -2;
  const second = getEnvironmentSnapshot(state);
  assert.equal(second.objects[0].name, "bed");
  assert.equal(second.objects[0].distance, 0);
  assert.deepEqual(first.ada.positionXYZ, [1.5, 0.08, 1]);
});

test("fresh prompts distinguish paused, muted, and active playback and omit arbitrary metadata", () => {
  const state = studio();
  state.audio = { source: { kind: "radio", label: "untrusted", url: "private" },
    volume: 0.65, muted: true, status: "playing" };
  state.reactiveLights = true;
  const first = buildSystemPrompt("Ada", state);
  assert.match(first, /^Ada\n/);
  assert.doesNotMatch(first, /private|untrusted/);
  assert.deepEqual(JSON.parse(first.split("\n").at(-1)).music,
    { status: "playing", selectedSource: "radio", volumePercent: 65, muted: true });
  state.audio.status = "paused";
  state.audio.source.kind = "dj";
  state.reactiveLights = false;
  const second = JSON.parse(buildSystemPrompt("Ada", state).split("\n").at(-1));
  assert.equal(second.music.status, "paused");
  assert.equal(second.music.selectedSource, "dj");
  assert.equal(second.reactiveLightsEnabled, false);
});
