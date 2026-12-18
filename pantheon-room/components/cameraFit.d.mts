export function cameraFit(deck: boolean, aspect: number, fov?: number): {
  target: [number, number, number];
  position: [number, number, number];
  min: number;
  max: number;
};
