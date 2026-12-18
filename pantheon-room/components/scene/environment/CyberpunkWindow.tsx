import { useLayoutEffect, useRef } from "react";
import { CanvasTexture, SRGBColorSpace, type MeshBasicMaterial } from "three";

// Paint a stable skyline once per mount, with no per-frame draw calls for buildings.
function drawSkyline(ctx: CanvasRenderingContext2D) {
  let seed = 103;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, "#081534");
  sky.addColorStop(0.42, "#384990");
  sky.addColorStop(0.75, "#aa63bd");
  sky.addColorStop(1, "#ff9288");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 744, 552);
  ctx.fillStyle = "#d4ecff";
  for (let i = 0; i < 145; i++) {
    const size = 0.6 + random() * 1.8;
    ctx.fillRect(random() * 744, random() * 235, size, size);
  }
  const halo = ctx.createRadialGradient(553, 132, 45, 553, 132, 158);
  halo.addColorStop(0, "#87ebff88");
  halo.addColorStop(1, "#87ebff00");
  ctx.fillStyle = halo;
  ctx.fillRect(390, 0, 330, 300);
  ctx.fillStyle = "#ddfaff";
  ctx.beginPath();
  ctx.arc(553, 132, 46, 0, 2 * Math.PI);
  ctx.fill();

  const colors = ["#504786", "#292b60", "#101837"];
  for (const [layer, color] of colors.entries()) {
    const step = 6 + layer * 3;
    for (let x = -8; x < 744;) {
      const width = Math.floor(24 + random() * 47 + layer * 10);
      const top = Math.floor(358 + layer * 62 - random() * 146);
      const neon = random() > 0.5 ? "#65eaff" : "#ff87cf";
      ctx.fillStyle = color;
      ctx.fillRect(x, top, width, 552 - top);
      ctx.fillRect(x + 7, top - 8, width / 2, 8);
      if (random() < 0.33) {
        ctx.fillRect(x + 13, top - 50, 2, 45);
        ctx.fillStyle = "#ff809f";
        ctx.fillRect(x + 12, top - 51, 4, 4);
      }
      if (layer && random() < 0.45) {
        ctx.fillStyle = neon;
        ctx.fillRect(x, top, width, 2);
        ctx.fillRect(x, top, 2, 56);
      }
      for (let y = top + 8; y < 552; y += step) {
        for (let col = x + 5; col < x + width - step; col += step) {
          if (random() > 0.34) continue;
          ctx.fillStyle = random() < 0.25 ? "#ffd6a2" : neon + "99";
          ctx.fillRect(col, y, step * 0.55, step * 0.34);
        }
      }
      x += width + Math.floor(random() * 8);
    }
  }
}

export function CyberpunkWindow() {
  const glass = useRef<MeshBasicMaterial>(null);
  useLayoutEffect(() => {
    const material = glass.current;
    if (!material) return;
    const canvas = document.createElement("canvas");
    canvas.width = 744;
    canvas.height = 552;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      material.color.set("#354975");
      return;
    }
    drawSkyline(ctx);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    material.map = texture;
    material.needsUpdate = true;
    return () => {
      material.map = null;
      texture.dispose();
    };
  }, []);

  return (
    <group position={[2.2, 2.5, -3.42]}>
      {/* Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.4, 0.08]} />
        <meshStandardMaterial color="#050510" />
      </mesh>

      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[1.55, 1.15]} />
        <meshBasicMaterial ref={glass} toneMapped={false} />
      </mesh>

      {/* Cross frame */}
      <mesh position={[0, 0, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.04, 1.25, 0.04]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      <mesh position={[0, 0, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.04, 0.04]} />
        <meshStandardMaterial color="#111827" />
      </mesh>

      {/* Outside night glow */}
      <pointLight
        position={[0, 0, 0.5]}
        color="#38bdf8"
        intensity={1.2}
        distance={4}
      />
    </group>
  );
}
