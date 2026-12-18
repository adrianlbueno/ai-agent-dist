// Targets cover the deck, bed, central walking area, seating and entry.
const targets = [
  { x: 1.8, y: 1.1, z: -2.7 }, { x: -2.5, y: 0.6, z: -2 },
  { x: 0, y: 1, z: 0 }, { x: 1.5, y: 0.7, z: 1.8 },
  { x: -4.8, y: 0.5, z: 2.2 },
];

export function hidesRoom(camera, axis, plane, center, span, inward) {
  const offset = camera[axis] - plane;
  if (inward) return offset * inward <= 0.05;

  // Check finite segments, not infinite planes: a ray above the lintel
  // or past the end of the partition should leave the wall intact.
  const along = axis === "x" ? "z" : "x";
  for (const target of targets) {
    const delta = target[axis] - camera[axis];
    if (Math.abs(delta) < 1e-6) continue;
    const t = -offset / delta;
    if (t < 0 || t > 1) continue;
    const height = camera.y + t * (target.y - camera.y);
    const across = camera[along] + t * (target[along] - camera[along]);
    if (height >= 0 && height <= 5 && Math.abs(across - center) <= span / 2) return true;
  }
  return false;
}
