import test from "node:test";
import assert from "node:assert/strict";
import { transport } from "../components/transport.mjs";

for (const mode of ["dj", "radio"]) {
  test(mode + " controls operate on their own source", () => {
    const other = mode === "dj" ? "radio" : "dj";
    assert.equal(transport(mode, undefined, "idle", false), "play");
    assert.equal(transport(mode, other, "playing", false), "play");
    assert.equal(transport(mode, mode, "playing", false), "pause");
    assert.equal(transport(mode, mode, "paused", false), "play");
    assert.equal(transport(mode, mode, "loading", false), "cancel");
    for (const status of ["blocked", "error"])
      assert.equal(transport(mode, mode, status, false), "retry");
  });
}
test("a pending station lookup can be cancelled while the DJ plays", () => {
  assert.equal(transport("radio", "dj", "playing", true), "cancel");
  assert.equal(transport("dj", "dj", "playing", true), "pause");
});
