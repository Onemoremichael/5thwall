export const SCENE_WIDTH = 9;
export const SCENE_HEIGHT = 12;

export type SceneLayer = {
  id: string;
  src: string;
  z: number;
  parallax: number;
  opacity?: number;
  drift: {
    speed: number;
    amountX: number;
    amountY: number;
    phase: number;
  };
};

export type WorldEventId =
  | "train-pass"
  | "bird-loop"
  | "window-glow"
  | "duck-drift"
  | "rowboat-bob";

export type WorldEvent = {
  id: WorldEventId;
  period: number;
  duration: number;
  offset: number;
};

export type SpritePath =
  | "train-arch"
  | "bird-canopy"
  | "swan-stream"
  | "rowboat-water"
  | "idle-drift";

export type StorySprite = {
  id: string;
  src: string;
  z: number;
  size: [number, number];
  path: SpritePath;
  eventId?: WorldEventId;
  base: [number, number];
  phase: number;
  opacity?: number;
};

export type Hotspot = {
  id: string;
  label: string;
  story: string;
  left: string;
  top: string;
  width: string;
  height: string;
};

export const sceneLayers: SceneLayer[] = [
  {
    id: "canopy",
    src: "/assets/layers/canopy.png",
    z: -4,
    parallax: 0.1,
    drift: { speed: 0.08, amountX: 0.02, amountY: 0.04, phase: 0 },
  },
  {
    id: "stream-banks",
    src: "/assets/layers/stream-banks.png",
    z: -2.2,
    parallax: 0.18,
    drift: { speed: 0.1, amountX: 0.02, amountY: 0.03, phase: 1.1 },
  },
  {
    id: "tree-arch",
    src: "/assets/layers/tree-arch.png",
    z: -0.6,
    parallax: 0.28,
    drift: { speed: 0.06, amountX: 0.01, amountY: 0.02, phase: 2.4 },
  },
  {
    id: "foreground",
    src: "/assets/layers/foreground.png",
    z: 1.2,
    parallax: 0.44,
    drift: { speed: 0.12, amountX: 0.03, amountY: 0.02, phase: 3.7 },
  },
  {
    id: "near-water",
    src: "/assets/layers/near-water.png",
    z: 2.2,
    parallax: 0.62,
    drift: { speed: 0.16, amountX: 0.04, amountY: 0.02, phase: 4.2 },
  },
];

export const worldEvents: WorldEvent[] = [
  { id: "train-pass", period: 76, duration: 18, offset: 4 },
  { id: "bird-loop", period: 54, duration: 17, offset: 11 },
  { id: "window-glow", period: 31, duration: 10, offset: 3 },
  { id: "duck-drift", period: 43, duration: 24, offset: 8 },
  { id: "rowboat-bob", period: 67, duration: 26, offset: 15 },
];

export const sprites: StorySprite[] = [
  {
    id: "log-train",
    src: "/assets/sprites/log-train.png",
    z: 2.9,
    size: [2.6, 0.74],
    path: "train-arch",
    eventId: "train-pass",
    base: [-5.4, 2.1],
    phase: 0,
  },
  {
    id: "bluebird",
    src: "/assets/sprites/bluebird.png",
    z: 2.8,
    size: [0.72, 0.42],
    path: "bird-canopy",
    eventId: "bird-loop",
    base: [-5.1, 4.42],
    phase: 1.8,
  },
  {
    id: "swan-family",
    src: "/assets/sprites/swan-family.png",
    z: 3.1,
    size: [1.26, 0.76],
    path: "swan-stream",
    eventId: "duck-drift",
    base: [0.25, -2.12],
    phase: 0.8,
  },
  {
    id: "rowboat",
    src: "/assets/sprites/rowboat.png",
    z: 3.2,
    size: [1.95, 0.9],
    path: "rowboat-water",
    eventId: "rowboat-bob",
    base: [0.12, -4.44],
    phase: 2.2,
  },
  {
    id: "window-glow-left",
    src: "/assets/sprites/window-glow.png",
    z: 3,
    size: [0.34, 0.34],
    path: "idle-drift",
    eventId: "window-glow",
    base: [-1.18, 0.46],
    phase: 0.2,
    opacity: 0.8,
  },
  {
    id: "window-glow-right",
    src: "/assets/sprites/window-glow.png",
    z: 3,
    size: [0.36, 0.36],
    path: "idle-drift",
    eventId: "window-glow",
    base: [0.58, 0.38],
    phase: 1.1,
    opacity: 0.8,
  },
];

export const hotspots: Hotspot[] = [
  {
    id: "train",
    label: "Log Train",
    story: "A leaf-roof train bumps across the old branch, late by one acorn and completely unbothered.",
    left: "31%",
    top: "28%",
    width: "36%",
    height: "13%",
  },
  {
    id: "tree-homes",
    label: "Tree Homes",
    story: "The mushroom windows glow warmer when the kettle goes on inside the trunk.",
    left: "34%",
    top: "43%",
    width: "29%",
    height: "13%",
  },
  {
    id: "stream",
    label: "Swan Ferry",
    story: "The ducklings ride in a neat little row, pretending this is a very official ferry route.",
    left: "35%",
    top: "57%",
    width: "25%",
    height: "16%",
  },
  {
    id: "dock",
    label: "Sailboat Dock",
    story: "The red sailboat waits for the tide, packed with snacks, maps, and one unnecessary teacup.",
    left: "14%",
    top: "61%",
    width: "26%",
    height: "18%",
  },
  {
    id: "bear-bank",
    label: "Bear Bank",
    story: "The bear keeps an eye on the river crossing and tips his hat to every tiny commuter.",
    left: "60%",
    top: "68%",
    width: "30%",
    height: "18%",
  },
];

export function getEventProgress(elapsed: number, event: WorldEvent) {
  const local = (elapsed + event.offset) % event.period;

  if (local > event.duration) {
    return null;
  }

  return local / event.duration;
}

export function getActiveEvents(elapsed: number) {
  return worldEvents
    .filter((event) => getEventProgress(elapsed, event) !== null)
    .map((event) => event.id);
}

export function findEvent(id: WorldEventId) {
  return worldEvents.find((event) => event.id === id);
}
