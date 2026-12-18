"use client";

import { useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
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

  const repeatX = options?.repeat?.[0];
  const repeatY = options?.repeat?.[1];
  const wrap = options?.wrap;
  const texture = useMemo(() => {
    const texture = textureMap.clone();

    texture.wrapS = wrap ?? THREE.RepeatWrapping;
    texture.wrapT = wrap ?? THREE.RepeatWrapping;

    if (repeatX !== undefined && repeatY !== undefined) {
      texture.repeat.set(repeatX, repeatY);
    }

    texture.needsUpdate = true;

    return texture;
  }, [textureMap, repeatX, repeatY, wrap]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
