type Light = { intensity: number };
export function attachLights(output: AudioNode, lights: readonly [Light, Light, Light]): {
  readonly levels: readonly number[];
  update(deltaSeconds: number, enabled?: boolean): void;
  dispose(): void;
};
