import test from "node:test";
import assert from "node:assert/strict";
import { cameraFit } from "../components/cameraFit.mjs";

for (const aspect of [0.46, 1, 1.27, 2.08]) {
  for (const deck of [true, false]) {
    test(`${deck ? "Deck" : "Room"} fits at aspect ${aspect}`, () => {
      const { position: [cx, cy, cz], target: [, ty, tz], min, max } = cameraFit(deck, aspect);
      const distance = Math.hypot(cy - ty, cz - tz);
      const sin = (cy - ty) / distance, cos = (cz - tz) / distance;
      assert.ok(min < distance && distance < max && max < distance * 1.5);
      let extent = 0;
      for (const x of deck ? [1.125, 2.475] : [-6, 4])
        for (const y of deck ? [0.89, 1.3] : [0, 5])
          for (const z of deck ? [-2.845, -2.395] : [-3.5, 3.9]) {
            const depth = (cy - y) * sin + (cz - z) * cos;
            assert.ok(depth > 0);
            const halfHeight = depth * Math.tan(25 * Math.PI / 180);
            extent = Math.max(extent, Math.abs(x - cx) / (halfHeight * aspect),
              Math.abs((y - cy) * cos - (z - cz) * sin) / halfHeight);
          }
      assert.ok(extent > (deck ? 0.4 : 0.76) && extent < 0.9, String(extent));
    });
  }
}
