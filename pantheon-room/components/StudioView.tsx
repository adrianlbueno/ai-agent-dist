import { useLayoutEffect, useRef, type ComponentRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";

export type ViewRequest = { deck: boolean };

export function StudioView({ view, reduced }: { view: ViewRequest; reduced: boolean }) {
  const orbit = useRef<ComponentRef<typeof OrbitControls>>(null);
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const previous = useRef<ViewRequest | null>(null);
  const trip = useRef<{
    start: Vector3; end: Vector3; from: Vector3; to: Vector3; elapsed: number;
  } | null>(null);

  useLayoutEffect(() => {
    const controls = orbit.current;
    if (!controls) return;
    const to = view.deck ? new Vector3(1.8, 1.13, -2.72) : new Vector3(-0.65, 1.1, 0);
    const offset = view.deck ? new Vector3(-0.65, 1.35, 1.78) : new Vector3(1.5, 10.6, 6.2);
    const framing = view.deck ? Math.max(1, Math.min(2.5, 1.08 / aspect))
      : Math.max(1.15, 0.53 + 1.12 / Math.max(0.3, aspect));
    const end = offset.multiplyScalar(framing).add(to);
    if (reduced || !previous.current || previous.current === view) {
      trip.current = null;
      camera.position.copy(end);
      controls.target.copy(to);
      controls.update();
    } else {
      trip.current = { start: camera.position.clone(), end, from: controls.target.clone(), to, elapsed: 0 };
    }
    previous.current = view;
  }, [aspect, camera, reduced, view]);

  useFrame((_, delta) => {
    const motion = trip.current;
    const controls = orbit.current;
    if (!motion || !controls) return;
    motion.elapsed += delta;
    const t = Math.min(1, motion.elapsed / 1.15);
    const eased = t * t * (3 - 2 * t);
    camera.position.lerpVectors(motion.start, motion.end, eased);
    camera.position.y += 1.4 * Math.sin(eased * Math.PI);
    controls.target.lerpVectors(motion.from, motion.to, eased);
    controls.update();
    if (t === 1) trip.current = null;
  });

  return <OrbitControls ref={orbit} onStart={() => { trip.current = null; }}
    minDistance={0.75} maxDistance={56} maxPolarAngle={Math.PI / 2.05} />;
}
