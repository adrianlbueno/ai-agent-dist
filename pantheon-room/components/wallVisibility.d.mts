export function hidesRoom(
  camera: { x: number; y: number; z: number },
  axis: "x" | "z", plane: number, center: number, span: number, inward: -1 | 0 | 1
): boolean;
