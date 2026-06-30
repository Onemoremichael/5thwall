import { Volume2, VolumeX } from "lucide-react";
import { setAmbienceMuted } from "../world/audio";
import { useWorldStore } from "../world/store";

export function AudioToggle() {
  const muted = useWorldStore((state) => state.muted);
  const toggleMuted = useWorldStore((state) => state.toggleMuted);
  const Icon = muted ? VolumeX : Volume2;

  return (
    <button
      aria-label={muted ? "Unmute ambience" : "Mute ambience"}
      aria-pressed={!muted}
      className="audio-toggle"
      type="button"
      onClick={() => {
        const nextMuted = toggleMuted();
        setAmbienceMuted(nextMuted);
      }}
    >
      <Icon aria-hidden="true" strokeWidth={1.8} />
    </button>
  );
}
