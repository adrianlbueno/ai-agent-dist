import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const file = new URL("../components/ai/features/ai/services/recognition.ts", import.meta.url);
async function loadRecognition() {
  if (process.features.typescript) return import(file.href);
  const { default: ts } = await import("typescript");
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020 },
  });
  return import("data:text/javascript," + encodeURIComponent(outputText));
}
const { createCapture, speechEngine } = await loadRecognition();

function fixture() {
  const calls = [];
  class Mock {
    start() {}
    stop() { this.stopped = true; }
    abort() { this.aborted = true; }
    result(...texts) {
      this.onresult({ results: texts.map(transcript => ({ isFinal: true, 0: { transcript } })) });
    }
  }
  const mic = new Mock();
  const capture = createCapture(class { constructor() { return mic; } }, (...args) => calls.push(args));
  capture.start();
  return { mic, calls, capture };
}

test("hold waits for the final segment after release and submits once", () => {
  const { mic, calls, capture } = fixture();
  mic.result("Hey");
  capture.release();
  assert.ok(mic.stopped);
  mic.result("Hey", "Ada");
  assert.equal(calls.length, 0);
  mic.onend();
  capture.release();
  assert.deepEqual(calls, [["Hey Ada", undefined]]);
});

test("early end requires release and cancellation discards speech", () => {
  const { mic, calls, capture } = fixture();
  mic.result("Hi");
  mic.onend();
  assert.equal(calls.length, 0);
  capture.cancel();
  capture.release();
  assert.deepEqual(calls, [[""]]);
});

test("unmount aborts silently, ignoring queued end events", () => {
  const { mic, calls, capture } = fixture();
  mic.result("Hi");
  capture.release();
  const lateEnd = mic.onend;
  capture.cancel(true);
  lateEnd();
  assert.equal(calls.length, 0);
  assert.ok(mic.aborted);
});

test("unsupported and denied speech engines do not send", () => {
  assert.equal(speechEngine({}), undefined);
  const { mic, calls, capture } = fixture();
  mic.onerror({ error: "not-allowed" });
  capture.release();
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "");
  assert.match(calls[0][1], /microphone/);
});
