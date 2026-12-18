import { useLayoutEffect, useRef, type ComponentRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import { cameraFit } from "./cameraFit.mjs";

export type ViewRequest = { deck: boolean };
type Props = { view: ViewRequest; reduced: boolean; onManual: () => void };

export function StudioView({ view, reduced, onManual }: Props) {
  const orbit = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const manual = useRef(false);
  const previous = useRef<ViewRequest | null>(null);
  const trip = useRef<{
    start: Vector3; end: Vector3; from: Vector3; to: Vector3; elapsed: number;
    min: number; max: number;
  } | null>(null);

  useLayoutEffect(() => {
    const controls = orbit.current;
    if (!controls || !aspect) return;
    const { target, position, min, max } = cameraFit(view.deck, aspect);
    if (manual.current && previous.current === view) {
      controls.minDistance = min;
      controls.maxDistance = max;
      controls.update();
      return;
    }
    manual.current = false;
    const to = new Vector3(...target);
    const end = new Vector3(...position);
    if (reduced || !previous.current || previous.current === view) {
      trip.current = null;
      controls.minDistance = min;
      controls.maxDistance = max;
      camera.position.copy(end);
      controls.target.copy(to);
      controls.update();
    } else {
      // Allow the complete trip before applying the destination's zoom limits.
      controls.minDistance = Math.min(min, controls.minDistance);
      controls.maxDistance = Math.max(max, camera.position.distanceTo(controls.target)) + 2;
      trip.current = { start: camera.position.clone(), end, from: controls.target.clone(), to, elapsed: 0, min, max };
    }
    previous.current = view;
  }, [aspect, camera, reduced, view]);

  useFrame((_, delta) => {
    const motion = trip.current;
    const controls = orbit.current;
    if (!motion || !controls) return;
    motion.elapsed += delta;
    const t = Math.min(1, motion.elapsed / 0.95);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(motion.start, motion.end, eased);
    camera.position.y += 1.4 * Math.sin(eased * Math.PI);
    controls.target.lerpVectors(motion.from, motion.to, eased);
    if (t === 1) {
      controls.minDistance = motion.min;
      controls.maxDistance = motion.max;
      trip.current = null;
    }
    controls.update();
  }, -0.5);

  return <OrbitControls ref={orbit} enablePan={false} enableDamping={false}
    minPolarAngle={0.12} maxPolarAngle={Math.PI / 2.12}
    onStart={() => {
      const controls = orbit.current;
      if (controls && trip.current) {
        const distance = camera.position.distanceTo(controls.target);
        controls.minDistance = Math.min(distance, trip.current.min);
        controls.maxDistance = Math.max(distance, trip.current.max);
        trip.current = null;
      }
      manual.current = true;
      onManual();
    }} />;
}
