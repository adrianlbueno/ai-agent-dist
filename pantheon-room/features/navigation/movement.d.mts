export type Pose = {
  x: number; z: number; yaw: number; seated: number; walking: boolean;
  roaming: boolean; destination: string | null; stride: number;
};
export type Movement = {
  pose: Pose;
  command(text: string): string | null;
  stop(): void;
  step(delta: number, dx: number, dz: number, idle: boolean, reduced: boolean): void;
};
export function createMovement(): Movement;
export function displayX(pose: Pose): number;
export function displayZ(pose: Pose): number;
export function parseMovement(text: string): string | null;
export const places: Record<string, [number, number, number]>;
