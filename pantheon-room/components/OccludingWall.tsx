import { useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type { BoxGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import { hidesRoom } from "./wallVisibility.mjs";

type Props = {
  axis: "x" | "z";
  plane: number;
  center: number;
  span: number;
  inward?: -1 | 1;
  reduced: boolean;
  children?: ReactNode;
};

const ignorePointer = () => {};

export function OccludingWall({ axis, plane, center, span, inward, reduced, children }: Props) {
  const wall = useRef<Mesh<BoxGeometry, MeshStandardMaterial>>(null);
  const fixtures = useRef<Group>(null);
  const started = useRef(false);
  useFrame(({ camera }, dt) => {
    const mesh = wall.current;
    if (!mesh) return;
    const target = hidesRoom(camera.position, axis, plane, center, span, inward ?? 0) ? 0 : 1;
    const material = mesh.material;
    const step = reduced || !started.current ? 1 : Math.min(1, dt / 0.22);
    started.current = true;
    material.opacity = target ? Math.min(1, material.opacity + step) : Math.max(0, material.opacity - step);
    if (fixtures.current) fixtures.current.visible = material.opacity >= 0.5;
    mesh.visible = material.opacity > 0;
    material.depthWrite = material.opacity === 1;
  });
  return (
    <>
      {children && <group ref={fixtures}>{children}</group>}
      <mesh ref={wall} raycast={ignorePointer} receiveShadow
        position={axis === "x" ? [plane, 2.5, center] : [center, 2.5, plane]}>
        <boxGeometry args={axis === "x" ? [0.1, 5, span] : [span, 5, 0.1]} />
        <meshStandardMaterial color="#777895" transparent />
      </mesh>
    </>
  );
}
