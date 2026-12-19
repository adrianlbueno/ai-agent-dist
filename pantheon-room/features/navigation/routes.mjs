// Floor-plane bounds in Room scene units. Ada's capsule radius is .22.
// Expand solid footprints on both axes with a little room for rounding.
const clearance = 0.24;
const solids = [
  // xmin, xmax, zmin, zmax
  [-4, -2.95, 0.45, 3.5], // entrance behind the solid partition
  [-3.9, -1.5, -2.75, -1.25], // rotated bed
  [-3.825, -3.145, -0.525, -0.075], // lamp and fully extended drawer
  [0.39, 2.61, 1.35, 2.27], // couch, including arms and back
  [0.8, 2, 0.25, 0.95], // coffee table
  [0.6, 3, -3.2, -2.395], // desk and deck
  [0.325, 0.575, -3.075, -2.82], // left speaker
  [3.025, 3.275, -3.075, -2.82], // right speaker
  [1.5, 2.3, -2.3, -1.5], // chair legs
  [0, 2.6, 3.32, 3.36], // flag
  [3.88, 3.88, -1.7, -0.3], // panda poster
  [-3.25, -1.75, -3.44, -3.44], // Andean poster
  [1.3, 3.1, -3.46, -3.3], // window
].map(([left, right, back, front]) => ({
  left: left - clearance, right: right + clearance,
  back: back - clearance, front: front + clearance,
}));

function inside(x, z) {
  // Wall centers at ±4 and ±3.5, half thickness .05.
  return Math.abs(x) < 3.95 - clearance && Math.abs(z) < 3.45 - clearance;
}

// Separating axes for a segment vs. each box: X, Z and the segment normal.
// Test the entire step, so even a frame stall cannot tunnel through a corner.
export function segmentClear(x, z, endX, endZ) {
  if (!inside(x, z) || !inside(endX, endZ)) return false;
  const dx = endX - x, dz = endZ - z;
  for (const { left, right, back, front } of solids) {
    if (Math.max(x, endX) < left || Math.min(x, endX) > right ||
        Math.max(z, endZ) < back || Math.min(z, endZ) > front) continue;
    const distance = Math.abs(dx * (front + back - 2 * z) - dz * (right + left - 2 * x));
    if (distance <= Math.abs(dx) * (front - back) + Math.abs(dz) * (right - left) + 1e-10) return false;
  }
  return true;
}

export function isFree(x, z) {
  return segmentClear(x, z, x, z);
}

// Only the exposed corners of static obstacles can be useful turns.
const corners = solids.flatMap(({ left, right, back, front }) =>
  [left - 0.01, right + 0.01].flatMap(x =>
    [back - 0.01, front + 0.01].map(z => ({ x, z }))
  )
).filter(p => isFree(p.x, p.z));

export function route(x, z, goalX, goalZ) {
  if (!isFree(x, z) || !isFree(goalX, goalZ)) return null;
  if (x === goalX && z === goalZ) return [];
  const goal = { x: goalX, z: goalZ };
  if (segmentClear(x, z, goalX, goalZ)) return [goal];

  // Dijkstra over a small visibility graph, only at the start of a trip.
  const nodes = [{ x, z }, goal, ...corners];
  const distance = nodes.map(() => Infinity);
  const previous = nodes.map(() => -1);
  const visited = new Set();
  distance[0] = 0;
  while (true) {
    let best = -1;
    for (let i = 0; i < nodes.length; i++) {
      if (!visited.has(i) && distance[i] < (best < 0 ? Infinity : distance[best])) best = i;
    }
    if (best < 0) return null;
    if (best === 1) {
      const path = [];
      for (let i = best; i !== 0; i = previous[i]) path.push({ ...nodes[i] });
      return path.reverse();
    }
    visited.add(best);
    const from = nodes[best];
    for (let i = 1; i < nodes.length; i++) {
      if (visited.has(i)) continue;
      const to = nodes[i];
      const cost = distance[best] + Math.hypot(to.x - from.x, to.z - from.z);
      if (cost < distance[i] && segmentClear(from.x, from.z, to.x, to.z)) {
        previous[i] = best;
        distance[i] = cost;
      }
    }
  }
}
