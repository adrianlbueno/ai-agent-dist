import { route, segmentClear } from "./routes.mjs";

// Walkable approach points and final facing angles, not furniture centres.
export const places = {
  couch: [2.32, 1.04, 0],
  desk: [1.1, -1.85, Math.PI],
  "DJ deck": [2.7, -1.9, -2.25],
  window: [3.6, -2.62, -2.1],
  lamp: [-2.65, -0.25, -Math.PI / 2],
  bed: [-1.05, -1.85, -Math.PI / 2],
  "coffee table": [0.35, 0.5, Math.PI / 2],
  center: [0, 0, 0],
  flag: [1.3, 2.95, 0],
};
const aliases = new Map([
  ...Object.keys(places).map(name => [name.toLowerCase(), name]),
  ["sofa", "couch"], ["dj desk", "DJ deck"], ["dj booth", "DJ deck"],
  ["dj controller", "DJ deck"], ["programming desk", "desk"], ["computer", "desk"],
  ["table", "coffee table"], ["mushroom lamp", "lamp"], ["ecuadorian flag", "flag"],
  ["middle of the room", "center"], ["centre", "center"],
]);

// Only explicit user phrases trigger movement. Never execute a model reply.
export function parseMovement(text) {
  const request = text.toLowerCase().replace(/[.,!?]+/g, " ").trim().replace(/\s+/g, " ")
    .replace(/^(?:hey )?ada /, "").replace(/^(?:can|could|would) you /, "")
    .replace(/^please /, "").replace(/ please$/, "");
  if (/^(?:stop|stop (?:walking|moving|exploring|wandering|roaming)|stay (?:there|here|still))$/.test(request)) return "stop";
  if (/^(?:stand up|get up)$/.test(request)) return "stand";
  if (/^(?:start (?:exploring|wandering|roaming)|explore(?: the (?:studio|room))?|walk around(?: the (?:studio|room))?)$/.test(request)) return "roam";
  if (/^(?:go (?:and )?)?sit(?: down)?(?: on (?:the )?(?:couch|sofa))?$/.test(request)) return "sit";
  const match = /^(?:walk|go|move|head)(?: over)? (?:to|towards?|by) (?:the )?(.+)$/.exec(request);
  return match ? aliases.get(match[1]) ?? null : null;
}

const tour = ["window", "flag", "lamp", "DJ deck", "coffee table", "bed"];
const approach = places.couch;

export function createMovement() {
  let path = [];
  let index = 0;
  let wantsSeat = false;
  let seat = 0;
  let facing = 0;
  let pause = 0;
  let next = 0;
  const pose = {
    x: 2.4, z: 1, yaw: 0, seated: 0, walking: false,
    roaming: false, destination: null, stride: 0,
  };

  function plan(place, sit = false) {
    const [x, z, angle] = places[place];
    // Stand up at the original clear approach point before taking a new route.
    const result = route(pose.x, pose.z, x, z);
    if (!result) return false;
    path = result;
    index = 0;
    facing = angle;
    wantsSeat = sit;
    pose.destination = place;
    pause = 0;
    return true;
  }

  function explore() {
    for (let i = 0; i < tour.length; i++) {
      const place = tour[next++ % tour.length];
      if (Math.hypot(places[place][0] - pose.x, places[place][1] - pose.z) > 0.5 && plan(place)) return true;
    }
    return false;
  }

  function stop() {
    pose.roaming = false;
    pose.destination = null;
    pose.walking = false;
    index = path.length;
    wantsSeat = seat === 1;
    pause = 0;
  }

  function command(text) {
    const action = parseMovement(text);
    if (!action) return null;
    stop();
    if (action === "stop") return "I'll stay here.";
    if (action === "stand") {
      wantsSeat = false;
      return seat ? "I'll stand up." : "I'm already standing.";
    }
    if (action === "roam") {
      pose.roaming = explore();
      return pose.roaming ? "I'll explore the studio." : "I can't find a clear route.";
    }
    const place = action === "sit" ? "couch" : action;
    if (seat === 1 && action === "sit") return "I'm already sitting on the couch.";
    if (!plan(place, action === "sit")) return "I can't find a clear path there.";
    return wantsSeat ? "I'll take a seat on the couch." : "I'll head to the " + place + ".";
  }

  function step(delta, dx, dz, idle, reduced) {
    const dt = Math.min(delta, 0.05);
    const manual = dx !== 0 || dz !== 0;
    if (manual) {
      stop();
      wantsSeat = false;
    }
    pose.walking = false;
    if (pose.roaming && !idle && !seat) return;
    if (seat > 0 && !wantsSeat) {
      seat = reduced ? 0 : Math.max(0, seat - dt / 0.65);
    } else if (manual) {
      const distance = dt * 1.5 / Math.hypot(dx, dz);
      const x = pose.x + dx * distance;
      const z = pose.z + dz * distance;
      if (segmentClear(pose.x, pose.z, x, z)) {
        pose.x = x;
        pose.z = z;
        facing = Math.atan2(dx, dz);
        pose.walking = true;
      }
    } else if (index < path.length) {
      const point = path[index];
      const x = point.x - pose.x;
      const z = point.z - pose.z;
      const distance = Math.hypot(x, z);
      const travel = 1.5 * dt;
      if (distance <= travel) {
        pose.x = point.x;
        pose.z = point.z;
        index++;
      } else {
        pose.x += x * travel / distance;
        pose.z += z * travel / distance;
      }
      pose.walking = true;
      pose.stride += Math.min(travel, distance) * 7;
      pose.yaw = Math.atan2(x, z);
      return;
    } else if (wantsSeat) {
      facing = Math.PI;
      // Finish the turn on the floor, before sliding onto the cushion.
      if (reduced || Math.cos(pose.yaw) < -0.999) {
        seat = reduced ? 1 : Math.min(1, seat + dt / 0.65);
      }
      if (seat === 1) pose.destination = null;
    } else if (pose.destination) {
      pose.destination = null;
      pause = 7;
    } else if (pose.roaming && (pause -= dt) <= 0) {
      pose.roaming = explore();
    }
    if (manual && pose.walking) pose.stride += dt * 10.5;
    pose.seated = seat * seat * (3 - 2 * seat);
    // Face away from the backrest until the legs have unfolded.
    const turn = (seat > 0 ? Math.PI : facing) - pose.yaw;
    pose.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * (reduced ? 1 : Math.min(1, dt * 12));
  }

  return { pose, command, stop, step };
}

// Only the seated animation enters the sofa footprint. Pathfinding always
// starts and ends on the floor, avoiding a trapped character on stand-up.
export function displayX(pose) { return pose.x + (2.1 - approach[0]) * pose.seated; }
export function displayZ(pose) { return pose.z + (1.72 - approach[1]) * pose.seated; }
