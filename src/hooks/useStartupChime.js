import { useEffect, useRef } from "react";
import { audio, ring } from "../lib/sound";

const NOTES = [[392, 0], [587.33, 0.12], [783.99, 0.24], [1174.66, 0.4]];

function useStartupChime(ready, enabled) {
  const played = useRef(false);
  useEffect(() => {
    const context = ready && enabled && !played.current && audio();
    if (!context) return;
    const events = ["pointerup", "keydown"];
    const stop = () => events.forEach((name) => window.removeEventListener(name, unlock, true));
    const play = () => {
      if (played.current) return;
      played.current = true;
      stop();
      ring(NOTES);
    };
    const unlock = (event) => {
      if (event.target.closest?.("[data-sound-toggle]")) return;
      context.resume().then(play, () => {});
    };
    if (context.state === "running") play();
    else events.forEach((name) => window.addEventListener(name, unlock, true));
    return stop;
  }, [ready, enabled]);
}

export { useStartupChime };
