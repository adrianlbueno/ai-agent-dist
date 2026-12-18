import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { attachLights } from "./reactive.mjs";

type Light = { intensity: number };
type Props = { output: AudioNode | null; bass: Light; mid: Light; high: Light; enabled: boolean };

export function ReactiveLights({ output, bass, mid, high, enabled }: Props) {
  const driver = useRef<ReturnType<typeof attachLights> | null>(null);
  useEffect(() => {
    if (!output || !enabled) return;
    let instance: ReturnType<typeof attachLights>;
    try {
      instance = attachLights(output, [bass, mid, high]);
    } catch {
      return;
    }
    driver.current = instance;
    return () => {
      driver.current = null;
      instance.dispose();
    };
  }, [output, bass, mid, high, enabled]);
  useFrame((_, dt) => driver.current?.update(dt, enabled));
  return null;
}
