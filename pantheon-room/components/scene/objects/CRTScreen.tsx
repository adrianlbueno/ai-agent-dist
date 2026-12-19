"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

type ScreenMode = "terminal" | "dos";

interface CRTScreenProps {
  mode: ScreenMode;
}

export function CRTScreen({ mode }: CRTScreenProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");

    canvas.width = 480;
    canvas.height = 280;

    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#050805";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = "14px monospace";
    ctx.textBaseline = "top";

    if (mode === "terminal") {
      ctx.fillStyle = "#65ff83";

      const lines = [
        "POCMAN SYSTEMS (C) 1986",
        "ADA PERSONAL TERMINAL",
        "--------------------------------",
        "",
        "> Initializing environment...",
        "> Loading navigation system...",
        "> Checking audio controller...",
        "",
        "SYSTEM STATUS: ONLINE",
        "",
        "ADA@STUDIO:~$ _",
      ];

      lines.forEach((line, i) => {
        ctx.fillText(line, 16, 16 + i * 20);
      });
    }

    if (mode === "dos") {
      ctx.fillStyle = "#080d28";
      ctx.fillRect(0, 0, 480, 280);

      ctx.strokeStyle = "#e99579";
      ctx.strokeRect(10, 30, 225, 210);
      ctx.strokeRect(245, 30, 225, 210);

      ctx.fillStyle = "#ef94d5";
      ctx.fillText("POCMAN FILE MANAGER", 14, 8);

      ctx.fillStyle = "#80d9ff";
      ctx.fillText("C:\\STUDIO", 20, 42);
      ctx.fillText("C:\\PROJECTS", 255, 42);

      const files = [
        "ADA.EXE",
        "MEMORY.DAT",
        "STUDIO.SYS",
        "MUSIC.DIR",
        "BOOKS.DIR",
        "WORLD.JSON",
        "CONFIG.INI",
      ];

      files.forEach((file, i) => {
        ctx.fillStyle = i === 0 ? "#ffffff" : "#e99579";
        ctx.fillText(file, 20, 68 + i * 21);
      });

      const projects = [
        "POCMAN.TSX",
        "AGENT.TS",
        "AUDIO.TS",
        "ROOM.TSX",
        "SHADERS",
        "TEXTURES",
        "README.MD",
      ];

      projects.forEach((file, i) => {
        ctx.fillStyle = "#80d9ff";
        ctx.fillText(file, 255, 68 + i * 21);
      });

      ctx.fillStyle = "#ef94d5";
      ctx.fillText("F1 Help  F2 Menu  F5 Copy  F10 Exit", 14, 258);
    }

    // CRT scanlines
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";

    for (let y = 0; y < canvas.height; y += 3) {
      ctx.fillRect(0, y, canvas.width, 1);
    }

    // Darker screen edges
    const vignette = ctx.createRadialGradient(240, 140, 80, 240, 140, 280);

    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.65)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 480, 280);

    const texture = new THREE.CanvasTexture(canvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.LinearFilter;

    return texture;
  }, [mode]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return (
    <mesh position={[0, 0, 0.027]}>
      <planeGeometry args={[0.84, 0.49]} />

      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}
