"use client";

import { useTexture } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

type Options = {
  repeat?: [number, number];
  wrap?: THREE.Wrapping;
};

export function useConfiguredTexture(
  url: string,
  options?: Options
) {
  const textureMap = useTexture(url);

  return useMemo(() => {
    const texture = textureMap.clone();

    texture.wrapS = options?.wrap ?? THREE.RepeatWrapping;
    texture.wrapT = options?.wrap ?? THREE.RepeatWrapping;

    if (options?.repeat) {
      texture.repeat.set(options.repeat[0], options.repeat[1]);
    }

    texture.needsUpdate = true;

    return texture;
  }, [textureMap, options]);
}