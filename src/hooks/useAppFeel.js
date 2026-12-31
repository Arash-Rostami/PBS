import { useEffect } from "react";

function useAppFeel() {
  useEffect(() => {
    const buzz = (event) => {
      if (event.pointerType === "touch" && event.target.closest?.("button:not(:disabled)")) navigator.vibrate?.(8);
    };
    window.addEventListener("click", buzz);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready)
        .then(({ active }) => active.postMessage(performance.getEntriesByType("resource").map((entry) => entry.name)))
        .catch(() => {});
    }
    return () => window.removeEventListener("click", buzz);
  }, []);
}

export { useAppFeel };
