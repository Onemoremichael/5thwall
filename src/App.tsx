import { AudioToggle } from "./components/AudioToggle";
import { ForestWorld } from "./components/ForestWorld";
import { Hotspots } from "./components/Hotspots";
import { VignetteToast } from "./components/VignetteToast";
import { useWorldClock } from "./world/store";

export default function App() {
  useWorldClock();

  return (
    <main className="app-shell" aria-label="Living storybook forest">
      <ForestWorld />
      <Hotspots />
      <VignetteToast />
      <AudioToggle />
    </main>
  );
}
