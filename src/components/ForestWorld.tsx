import { Canvas, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import type { ReactNode } from "react";
import { AnimatedSprite } from "./AnimatedSprite";
import { LayerPlane } from "./LayerPlane";
import { SCENE_HEIGHT, SCENE_WIDTH, sceneLayers, sprites } from "../world/manifest";
import { useWorldStore } from "../world/store";

function ViewportFrame({ children }: { children: ReactNode }) {
  const viewport = useThree((state) => state.viewport);
  const viewportRatio = viewport.width / viewport.height;
  const sceneRatio = SCENE_WIDTH / SCENE_HEIGHT;
  const fitScale = Math.min(viewport.width / SCENE_WIDTH, viewport.height / SCENE_HEIGHT) * 0.96;
  const portraitScale = (viewport.height / SCENE_HEIGHT) * 0.9;
  const scale = viewportRatio < sceneRatio * 0.78 ? portraitScale : fitScale;

  return <group scale={scale}>{children}</group>;
}

function StoryScene() {
  return (
    <ViewportFrame>
      {sceneLayers.map((layer) => (
        <LayerPlane key={layer.id} layer={layer} />
      ))}
      {sprites.map((sprite) => (
        <AnimatedSprite key={sprite.id} sprite={sprite} />
      ))}
    </ViewportFrame>
  );
}

export function ForestWorld() {
  const setPointer = useWorldStore((state) => state.setPointer);

  return (
    <Canvas
      className="world-canvas"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
      onPointerMove={(event) => {
        setPointer({
          x: (event.clientX / window.innerWidth) * 2 - 1,
          y: -(event.clientY / window.innerHeight) * 2 + 1,
        });
      }}
      onPointerLeave={() => {
        setPointer({ x: 0, y: 0 });
      }}
    >
      <color attach="background" args={["#aebfa5"]} />
      <OrthographicCamera makeDefault position={[0, 0, 20]} zoom={80} near={0.1} far={100} />
      <StoryScene />
    </Canvas>
  );
}
