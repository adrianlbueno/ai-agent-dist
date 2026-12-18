// Look along -Z with a downward tilt. Fit the projected corners at their
// individual depths, including the entrance and the full height of the walls.
export function cameraFit(deck, aspect, fov = 50) {
  const target = deck ? [1.8, 1.09, -2.66] : [-1, 1.55, 0.18];
  const tilt = (deck ? 48 : 54) * Math.PI / 180;
  const up = Math.sin(tilt);
  const forward = Math.cos(tilt);
  const halfHeight = Math.tan(fov * Math.PI / 360);
  const halfWidth = halfHeight * Math.max(0.1, aspect);
  const xs = deck ? [1.04, 2.56] : [-6.05, 4.05];
  const ys = deck ? [0.81, 1.53] : [-0.1, 5];
  const zs = deck ? [-3.1, -2.33] : [-3.55, 3.95];
  let distance = 0;
  for (const x of xs) for (const y of ys) for (const z of zs) {
    const dy = y - target[1], dz = z - target[2];
    const depth = up * dy + forward * dz;
    const horizontal = Math.abs(x - target[0]) / (0.87 * halfWidth);
    const vertical = Math.abs(forward * dy - up * dz) / (0.81 * halfHeight);
    distance = Math.max(distance, depth + Math.max(horizontal, vertical));
  }
  return {
    target,
    position: [target[0], target[1] + up * distance, target[2] + forward * distance],
    min: deck ? 0.95 : 3.5,
    max: distance * (deck ? 1.45 : 1.22),
  };
}
