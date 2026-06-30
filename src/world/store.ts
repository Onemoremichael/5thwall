import { useEffect } from "react";
import { create } from "zustand";
import { getActiveEvents, type WorldEventId } from "./manifest";

type PointerState = {
  x: number;
  y: number;
};

type WorldStore = {
  elapsed: number;
  activeEvents: WorldEventId[];
  pointer: PointerState;
  hoveredHotspot: string | null;
  selectedHotspot: string | null;
  muted: boolean;
  setWorldTime: (elapsed: number) => void;
  setPointer: (pointer: PointerState) => void;
  setHoveredHotspot: (id: string | null) => void;
  setSelectedHotspot: (id: string | null) => void;
  toggleMuted: () => boolean;
};

export const useWorldStore = create<WorldStore>((set, get) => ({
  elapsed: 0,
  activeEvents: [],
  pointer: { x: 0, y: 0 },
  hoveredHotspot: null,
  selectedHotspot: null,
  muted: true,
  setWorldTime: (elapsed) => {
    set({ elapsed, activeEvents: getActiveEvents(elapsed) });
  },
  setPointer: (pointer) => set({ pointer }),
  setHoveredHotspot: (id) => set({ hoveredHotspot: id }),
  setSelectedHotspot: (id) => set({ selectedHotspot: id }),
  toggleMuted: () => {
    const nextMuted = !get().muted;
    set({ muted: nextMuted });
    return nextMuted;
  },
}));

export function useWorldClock() {
  const setWorldTime = useWorldStore((state) => state.setWorldTime);

  useEffect(() => {
    const startedAt = performance.now();
    let lastCommit = 0;
    let frame = 0;

    const update = (now: number) => {
      if (now - lastCommit > 160) {
        setWorldTime((now - startedAt) / 1000);
        lastCommit = now;
      }

      frame = requestAnimationFrame(update);
    };

    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [setWorldTime]);
}
