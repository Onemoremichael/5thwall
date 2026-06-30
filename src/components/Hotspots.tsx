import type { CSSProperties } from "react";
import { hotspots } from "../world/manifest";
import { useWorldStore } from "../world/store";

export function Hotspots() {
  const hoveredHotspot = useWorldStore((state) => state.hoveredHotspot);
  const selectedHotspot = useWorldStore((state) => state.selectedHotspot);
  const setHoveredHotspot = useWorldStore((state) => state.setHoveredHotspot);
  const setSelectedHotspot = useWorldStore((state) => state.setSelectedHotspot);

  return (
    <div className="hotspot-layer" aria-hidden="false">
      {hotspots.map((hotspot) => (
        <button
          key={hotspot.id}
          aria-label={hotspot.label}
          className="hotspot"
          data-active={hoveredHotspot === hotspot.id || selectedHotspot === hotspot.id}
          style={{
            "--hotspot-left": hotspot.left,
            "--hotspot-top": hotspot.top,
            "--hotspot-width": hotspot.width,
            "--hotspot-height": hotspot.height,
          } as CSSProperties}
          type="button"
          onBlur={() => setHoveredHotspot(null)}
          onClick={() => setSelectedHotspot(hotspot.id)}
          onFocus={() => setHoveredHotspot(hotspot.id)}
          onPointerEnter={() => setHoveredHotspot(hotspot.id)}
          onPointerLeave={() => setHoveredHotspot(null)}
        />
      ))}
    </div>
  );
}
