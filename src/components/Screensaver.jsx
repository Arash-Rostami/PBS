import { useEffect, useState } from "react";
import { shortTime, t } from "../lib/lang";
import { PBMonogramLogo } from "./PBMonogramLogo";
import { useNow } from "../hooks/useNow";
import { usePauseVideos } from "../hooks/usePauseVideos";

const IDLE_EVENT = "pbs:idle";
const APP_MS = 120000;
const WEB_MS = 300000;
const PREVIEW_MS = 3000;
const INSTALLED = "(display-mode: standalone), (display-mode: window-controls-overlay)";
const ACTIVITY = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart"];

const SaverFace = ({ lang }) => {
  const now = useNow();
  return <>
      <PBMonogramLogo size="lg" showGlow={true} />
      <span className="text-5xl sm:text-7xl font-black tabular-nums">{shortTime(lang, now)}</span>
      <span className="text-xs text-[#94a3b8]">{t(lang, "app.brand")}</span>
    </>;
};

const Screensaver = ({ lang, active }) => {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).has("saver");
    if (!active) return;
    const idle = preview ? PREVIEW_MS : window.matchMedia(INSTALLED).matches ? APP_MS : WEB_MS;
    let timer = 0;
    let last = Date.now();
    const arm = (ms) => {
      timer = setTimeout(check, ms);
    };
    const check = () => {
      const left = idle - (Date.now() - last);
      if (left > 0) return arm(left);
      if (document.hidden || document.querySelector('[data-os-modal="true"]')) return arm(idle);
      timer = 0;
      setShown(true);
    };
    const wake = (e) => {
      last = Date.now();
      if (!timer) arm(idle);
      if (e.type === "pointerdown" || e.type === "touchstart") return;
      if (e.type === "keydown" && document.querySelector("[data-screensaver]")) {
        e.preventDefault();
        e.stopPropagation();
      }
      setShown(false);
    };
    arm(idle);
    ACTIVITY.forEach((name) => window.addEventListener(name, wake, { capture: true, passive: name !== "keydown" }));
    return () => {
      clearTimeout(timer);
      ACTIVITY.forEach((name) => window.removeEventListener(name, wake, true));
    };
  }, [active]);
  usePauseVideos(shown);
  useEffect(() => {
    if (!shown) return;
    window.dispatchEvent(new Event(IDLE_EVENT));
    document.documentElement.classList.add("is-idle");
    return () => document.documentElement.classList.remove("is-idle");
  }, [shown]);
  if (!shown) return null;
  return <div data-screensaver aria-hidden="true" onClick={() => setShown(false)} className="fixed inset-0 z-[90] flex items-center justify-center bg-[#05070c]/95 cursor-none select-none saver-in">
      <div className="saver-x">
        <div className="saver-y flex flex-col items-center gap-4 text-[#fff]">
          <SaverFace lang={lang} />
        </div>
      </div>
    </div>;
};

export { Screensaver, SaverFace, IDLE_EVENT };
