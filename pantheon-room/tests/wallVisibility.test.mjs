import test from "node:test";
import assert from "node:assert/strict";
import { hidesRoom } from "../components/wallVisibility.mjs";

test("outer walls cut away only on the camera side", () => {
  const eye = { x: 6, y: 3, z: -5 };
  assert.equal(hidesRoom(eye, "x", 4, 0, 7, -1), true);
  assert.equal(hidesRoom(eye, "x", -4, -1, 5, 1), false);
  assert.equal(hidesRoom(eye, "z", -3.5, 0, 8, 1), true);
  assert.equal(hidesRoom(eye, "z", 3.5, 0, 8, -1), false);
});

test("partitions hide on sightline intersections only", () => {
  const blocked = (x, y, z) => hidesRoom({ x, y, z }, "x", -3, 2.2, 3.4, 0);
  assert.equal(blocked(-5, 2, 2), true);
  assert.equal(blocked(-5, 40, 2), false);
  assert.equal(blocked(-5, 2, -8), false);
  assert.equal(hidesRoom({ x: -5, y: 2, z: -1 }, "z", 0.5, -4.5, 3, 0), true);
});
