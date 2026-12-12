"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import * as THREE from "three";
import { buildFloorCanvas } from "./build-texture";

function Floor({
  tileSvg,
  friseColor,
}: {
  tileSvg: string;
  friseColor: string;
}) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let active = true;
    buildFloorCanvas(tileSvg, friseColor)
      .then((canvas) => {
        if (!active) return;
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        setTexture((prev) => {
          prev?.dispose();
          return tex;
        });
      })
      .catch(() => {
        // On conserve l'aperçu précédent si le motif ne charge pas.
      });
    return () => {
      active = false;
    };
  }, [tileSvg, friseColor]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[4, 4]} />
      <meshBasicMaterial
        key={texture?.uuid ?? "empty"}
        map={texture ?? undefined}
      />
    </mesh>
  );
}

export function FloorCanvas({
  tileSvg,
  friseColor,
}: {
  tileSvg: string;
  friseColor: string;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 2.6, 3.1], fov: 45 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={["#efe7da"]} />
      <Floor tileSvg={tileSvg} friseColor={friseColor} />
    </Canvas>
  );
}
