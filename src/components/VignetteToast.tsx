import { useEffect } from "react";
import { hotspots } from "../world/manifest";
import { useWorldStore } from "../world/store";

export function VignetteToast() {
  const selectedHotspot = useWorldStore((state) => state.selectedHotspot);
  const setSelectedHotspot = useWorldStore((state) => state.setSelectedHotspot);
  const hotspot = hotspots.find((item) => item.id === selectedHotspot);

  useEffect(() => {
    if (!selectedHotspot) {
      return;
    }

    const timeout = window.setTimeout(() => setSelectedHotspot(null), 4600);
    return () => window.clearTimeout(timeout);
  }, [selectedHotspot, setSelectedHotspot]);

  return (
    <aside className="world-vignette" data-visible={Boolean(hotspot)} aria-live="polite">
      {hotspot ? (
        <>
          <span className="world-vignette__title">{hotspot.label}</span>
          <p className="world-vignette__body">{hotspot.story}</p>
        </>
      ) : null}
    </aside>
  );
}
