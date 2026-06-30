import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SCENE_HEIGHT, SCENE_WIDTH, type SceneLayer } from "../world/manifest";
import { useWorldStore } from "../world/store";

export function LayerPlane({ layer }: { layer: SceneLayer }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(layer.src);
  const pointer = useWorldStore((state) => state.pointer);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;

    if (!mesh) {
      return;
    }

    const time = clock.elapsedTime;
    mesh.position.x =
      pointer.x * layer.parallax * 0.22 + Math.sin(time * layer.drift.speed + layer.drift.phase) * layer.drift.amountX;
    mesh.position.y =
      pointer.y * layer.parallax * 0.12 + Math.cos(time * layer.drift.speed + layer.drift.phase) * layer.drift.amountY;
  });

  return (
    <mesh ref={meshRef} position={[0, 0, layer.z]} scale={[SCENE_WIDTH, SCENE_HEIGHT, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        opacity={layer.opacity ?? 1}
        toneMapped={false}
      />
    </mesh>
  );
}
