import { useEffect } from "react";

const usePauseVideos = (active) => {
  useEffect(() => {
    if (!active) return;
    const playing = [...document.querySelectorAll("video:not([data-live])")].filter((video) => !video.paused);
    playing.forEach((video) => video.pause());
    return () => playing.forEach((video) => video.play()?.catch(() => {}));
  }, [active]);
};

export { usePauseVideos };
