import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { findEvent, getEventProgress, type StorySprite } from "../world/manifest";

function easeInOut(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

function applySpriteMotion(sprite: StorySprite, elapsed: number, mesh: THREE.Mesh) {
  const event = sprite.eventId ? findEvent(sprite.eventId) : undefined;
  const progress = event ? getEventProgress(elapsed, event) : 0.5;
  const visible = progress !== null;
  const eased = progress === null ? 0 : easeInOut(progress);
  const wobble = Math.sin(elapsed * 1.7 + sprite.phase) * 0.05;

  mesh.visible = visible;

  if (!visible) {
    return;
  }

  mesh.rotation.z = 0;

  if (sprite.path === "train-arch") {
    mesh.position.x = -5.45 + eased * 10.9;
    mesh.position.y = 1.7 + Math.sin(eased * Math.PI) * 1.08 + wobble * 0.4;
    mesh.rotation.z = -0.18 + eased * 0.36;
  }

  if (sprite.path === "bird-canopy") {
    mesh.position.x = -5.2 + eased * 10.4;
    mesh.position.y = 4.45 + Math.sin(eased * Math.PI * 2 + sprite.phase) * 0.32;
    mesh.rotation.z = Math.sin(elapsed * 3.2) * 0.08;
  }

  if (sprite.path === "swan-stream") {
    mesh.position.x = sprite.base[0] + Math.sin(elapsed * 0.22 + sprite.phase) * 0.26;
    mesh.position.y = sprite.base[1] + Math.sin(elapsed * 0.72 + sprite.phase) * 0.05;
    mesh.rotation.z = Math.sin(elapsed * 0.8 + sprite.phase) * 0.02;
  }

  if (sprite.path === "rowboat-water") {
    mesh.position.x = sprite.base[0] + Math.sin(elapsed * 0.26 + sprite.phase) * 0.46;
    mesh.position.y = sprite.base[1] + Math.sin(elapsed * 0.84 + sprite.phase) * 0.06;
    mesh.rotation.z = Math.sin(elapsed * 0.64 + sprite.phase) * 0.035;
  }

  if (sprite.path === "idle-drift") {
    mesh.position.x = sprite.base[0] + Math.sin(elapsed * 0.8 + sprite.phase) * 0.01;
    mesh.position.y = sprite.base[1] + Math.cos(elapsed * 0.7 + sprite.phase) * 0.01;
    mesh.scale.setScalar(1 + Math.sin(elapsed * 1.8 + sprite.phase) * 0.08);
  }
}

export function AnimatedSprite({ sprite }: { sprite: StorySprite }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useTexture(sprite.src);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
  }, [texture]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    const material = materialRef.current;

    if (!mesh || !material) {
      return;
    }

    applySpriteMotion(sprite, clock.elapsedTime, mesh);

    if (sprite.eventId === "window-glow") {
      material.opacity = (sprite.opacity ?? 1) * (0.42 + Math.sin(clock.elapsedTime * 2.1 + sprite.phase) * 0.22);
    } else {
      material.opacity = sprite.opacity ?? 1;
    }
  });

  return (
    <mesh ref={meshRef} position={[sprite.base[0], sprite.base[1], sprite.z]} scale={[sprite.size[0], sprite.size[1], 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        transparent
        depthWrite={false}
        opacity={sprite.opacity ?? 1}
        toneMapped={false}
      />
    </mesh>
  );
}
