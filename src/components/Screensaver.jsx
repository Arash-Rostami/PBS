import { useEffect, useState } from "react";
import { pickLang, t } from "../lib/lang";
import { PBMonogramLogo } from "./PBMonogramLogo";

const APP_MS = 120000;
const WEB_MS = 300000;
const PREVIEW_MS = 3000;
const INSTALLED = "(display-mode: standalone), (display-mode: window-controls-overlay)";
const ACTIVITY = ["pointermove", "pointerdown", "keydown", "wheel", "scroll", "touchstart"];

const Screensaver = ({ lang, active }) => {
  const [now, setNow] = useState(null);
  const shown = now !== null;
  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).has("saver");
    if (!active) return;
    const idle = preview ? PREVIEW_MS : window.matchMedia(INSTALLED).matches ? APP_MS : WEB_MS;
    let timer;
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.hidden || document.querySelector('[data-os-modal="true"]')) wait();
        else setNow(new Date());
      }, idle);
    };
    const wake = (e) => {
      wait();
      if (e.type === "pointerdown" || e.type === "touchstart") return;
      if (e.type === "keydown" && document.querySelector("[data-screensaver]")) {
        e.preventDefault();
        e.stopPropagation();
      }
      setNow(null);
    };
    wait();
    ACTIVITY.forEach((name) => window.addEventListener(name, wake, true));
    return () => {
      clearTimeout(timer);
      ACTIVITY.forEach((name) => window.removeEventListener(name, wake, true));
    };
  }, [active]);
  useEffect(() => {
    if (!shown) return;
    const tick = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(tick);
  }, [shown]);
  if (!shown) return null;
  return <div data-screensaver aria-hidden="true" onClick={() => setNow(null)} className="fixed inset-0 z-[90] flex items-center justify-center bg-[#05070c]/95 cursor-none select-none saver-in">
      <div className="saver-x">
        <div className="saver-y flex flex-col items-center gap-4 text-[#fff]">
          <PBMonogramLogo size="lg" showGlow={true} />
          <span className="text-5xl sm:text-7xl font-black tabular-nums">{now.toLocaleTimeString(pickLang(lang, "fa-IR", "en-GB"), { hour: "2-digit", minute: "2-digit" })}</span>
          <span className="text-xs text-[#94a3b8]">{t(lang, "app.brand")}</span>
        </div>
      </div>
    </div>;
};

export { Screensaver };
