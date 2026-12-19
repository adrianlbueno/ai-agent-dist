import test from "node:test";
import assert from "node:assert/strict";
import { createMovement, displayX, displayZ, parseMovement, places } from "../features/navigation/movement.mjs";
import { isFree } from "../features/navigation/routes.mjs";

function run(m, seconds, idle = true, reduced = false) {
  for (let frame = 0; frame < seconds * 60; frame++) {
    m.step(1 / 60, 0, 0, idle, reduced);
    assert.ok(isFree(m.pose.x, m.pose.z));
  }
}

test("only explicit motion requests execute", () => {
  assert.equal(parseMovement("Hey Ada, could you please go sit on the couch?"), "sit");
  assert.equal(parseMovement("Walk over to the DJ desk."), "DJ deck");
  for (const phrase of ["Don't walk to the desk", "Is the couch near you?", "go to the bed and jump",
    "I want to sit on the couch", "go to constructor", "where are you going?"])
    assert.equal(parseMovement(phrase), null);
});

test("each named request reaches the designated approach and settles", () => {
  const m = createMovement();
  for (const [name, [x, z]] of Object.entries(places)) {
    assert.ok(m.command("Go to the " + name));
    run(m, 12);
    assert.deepEqual([m.pose.x, m.pose.z], [x, z]);
    assert.equal(m.pose.destination, null);
    assert.equal(m.pose.walking, false);
  }
});

test("sit on the actual cushion and exit before starting a new trip", () => {
  const m = createMovement();
  m.command("go to the bed");
  run(m, 8);
  m.command("Ada, sit down on the sofa");
  run(m, 8);
  assert.equal(m.pose.seated, 1);
  assert.deepEqual([displayX(m.pose), displayZ(m.pose)], [2.1, 1.72]);
  m.command("walk to the desk");
  run(m, 0.3);
  assert.ok(m.pose.seated > 0 && !m.pose.walking);
  assert.ok(Math.cos(m.pose.yaw) < -0.999);
  run(m, 8);
  assert.deepEqual([m.pose.x, m.pose.z], places.desk.slice(0, 2));
});

test("exploration is opt-in, pauses during chat, resumes, and stops on manual input", () => {
  const m = createMovement();
  run(m, 30);
  assert.equal(m.pose.roaming, false);
  m.command("explore the studio");
  run(m, 3, false);
  assert.deepEqual([m.pose.x, m.pose.z], [2.4, 1]);
  run(m, 5);
  assert.deepEqual([m.pose.x, m.pose.z], places.window.slice(0, 2));
  run(m, 11);
  assert.deepEqual([m.pose.x, m.pose.z], places.flag.slice(0, 2));
  m.step(1 / 60, -1, 0, true, false);
  const x = m.pose.x;
  assert.ok(x < places.flag[0]);
  run(m, 30);
  assert.equal(m.pose.x, x);
  assert.equal(m.pose.roaming, false);
});

test("manual collision, stalled frames, retargeting and cancellation", () => {
  const m = createMovement();
  for (let i = 0; i < 50; i++) m.step(10, -1, 0, true, false);
  assert.ok(m.pose.x > 2.24 && m.pose.x < 2.4);
  m.command("go to the center");
  run(m, 0.4);
  m.command("go to the lamp");
  run(m, 0.5);
  m.command("stop moving");
  const point = [m.pose.x, m.pose.z];
  run(m, 12);
  assert.deepEqual([m.pose.x, m.pose.z], point);
  m.command("sit down");
  run(m, 10, true, true);
  assert.equal(m.pose.seated, 1);
  m.command("stand up");
  run(m, 1, true, true);
  assert.equal(m.pose.seated, 0);
});

test("departure from the sofa keeps knees forward until upright", () => {
  const m = createMovement();
  m.command("sit on the couch");
  run(m, 3);
  assert.equal(m.pose.seated, 1);
  m.command("walk to the lamp");
  run(m, 0.4);
  assert.ok(m.pose.seated > 0 && Math.cos(m.pose.yaw) < -0.999);
  run(m, 10);
  assert.deepEqual([m.pose.x, m.pose.z], places.lamp.slice(0, 2));
});
