import test from "node:test";
import assert from "node:assert/strict";
import { isFree, route, segmentClear } from "../features/navigation/routes.mjs";

const goals = [
  [2.4, 1], [2.32, 1.04], [1.1, -1.85], [2.7, -1.9], [3.6, -2.62],
  [-2.65, -0.25], [-1.05, -1.85], [0.35, 0.5], [0, 0], [1.3, 2.95],
];

function verify([x, z], [gx, gz]) {
  const path = route(x, z, gx, gz);
  assert.ok(path, `missing path from ${x},${z} to ${gx},${gz}`);
  for (const p of path) {
    assert.ok(segmentClear(x, z, p.x, p.z));
    for (let i = 1; i <= 100; i++) {
      assert.ok(isFree(x + (p.x - x) * i / 100, z + (p.z - z) * i / 100));
    }
    x = p.x;
    z = p.z;
  }
  assert.deepEqual([x, z], [gx, gz]);
}

test("all studio destinations are mutually reachable without clipping", () => {
  for (const start of goals) for (const end of goals) verify(start, end);
});

test("manual positions can resume a trip even close to furniture", () => {
  for (const point of [[2.2401, 0.8], [-0.791, -2.812], [3.698, 3.18], [-3.56, -3.1]]) {
    verify(point, goals[1]);
  }
  assert.deepEqual(route(0, 0, 0, 0), []);
  assert.deepEqual(route(0, 0, 0.1, 0.2), [{ x: 0.1, z: 0.2 }]);
});

test("reject blocked and nonfinite endpoints in both directions", () => {
  for (const [x, z] of [[-3.1, 2], [3.8, 0], [0, 3.4], [NaN, 0], [0, Infinity],
    [-2.97, -0.3], [-2, -2], [1.9, -1.9], [2, -2.9], [3.45, -2.62], [1.4, 0.6], [1.5, 1.8]]) {
    assert.equal(isFree(x, z), false);
    assert.equal(route(0, 0, x, z), null);
    assert.equal(route(x, z, 0, 0), null);
  }
});

test("reject straight cuts through furniture and diagonal corner grazing", () => {
  assert.equal(segmentClear(0, 0.6, 3, 0.6), false);
  assert.equal(segmentClear(0.5, 0.08, 0.62, -0.04), false);
  assert.equal(segmentClear(0.5, 0.04, 0.62, -0.08), true);
  assert.ok(route(0, 0.6, 3, 0.6).length > 1);
});
