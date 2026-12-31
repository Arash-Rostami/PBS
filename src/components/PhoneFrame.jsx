import { useEffect, useRef, useState } from "react";
import { shortTime, t } from "../lib/lang";
import { motionMs } from "../lib/ui";
import { useNow } from "../hooks/useNow";
import { usePauseVideos } from "../hooks/usePauseVideos";
import { IconArt } from "./IconArt";
import { PhoneCamera } from "./PhoneCamera";
import { SaverFace } from "./Screensaver";
import { StatusLed } from "./StatusLed";

const EDGE = [2, 4, 6, 8, 10, 12, 14];
const TURN_RATE = 0.6;
const SIDE_KEYS = ["-left-1 top-24 h-10", "-left-1 top-40 h-16"];

const PhoneClock = ({ lang }) => <span className="tabular-nums">{shortTime(lang, useNow())}</span>;

const PhoneFrame = ({ lang, theme, lite, view, onSelectTab, children }) => {
  const [cameraOn, setCameraOn] = useState(false);
  const [asleep, setAsleep] = useState(false);
  usePauseVideos(asleep || cameraOn);
  useEffect(() => setCameraOn(false), [view]);
  const screenRef = useRef(null);
  const bodyRef = useRef(null);
  const backRef = useRef(null);
  const turn = useRef(0);
  const dragFrom = useRef(null);
  const paint = (deg) => {
    turn.current = deg;
    bodyRef.current.style.transform = `rotateY(${deg}deg)`;
    backRef.current.style.visibility = Math.cos(deg * Math.PI / 180) > 0 ? "hidden" : "";
  };
  const grab = (e) => {
    if (lite || screenRef.current.contains(e.target) || e.target.closest("button, a")) return;
    e.preventDefault();
    bodyRef.current.classList.remove("phone-spin");
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragFrom.current = e.clientX - turn.current / TURN_RATE;
  };
  const drag = (e) => dragFrom.current !== null && paint((e.clientX - dragFrom.current) * TURN_RATE);
  const release = () => {
    dragFrom.current = null;
  };
  useEffect(() => {
    if (lite || !motionMs(1)) paint(0);
    else backRef.current.style.visibility = "";
  }, [lite]);
  const goHome = () => {
    setCameraOn(false);
    onSelectTab("home");
    screenRef.current.querySelector(".mobile-scroll-feed")?.scrollTo?.({ top: 0, behavior: "smooth" });
    if (!lite) screenRef.current.animate?.([{ translate: "0 12%", opacity: 0 }, { translate: "0 0", opacity: 1 }], { duration: motionMs(450), easing: "ease-out" });
  };
  const light = theme === "light";
  return <div onPointerDown={grab} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} onDoubleClick={(e) => !screenRef.current.contains(e.target) && paint(0)} className={`relative h-full overflow-hidden p-3 sm:p-4 flex items-center justify-center touch-pan-y ${lite ? "phone-still" : "cursor-grab active:cursor-grabbing"}`}>
      <div className="phone-in relative w-full my-auto h-full max-w-md max-h-[820px] [perspective:1400px]">
        <div ref={bodyRef} onAnimationEnd={(e) => e.target === e.currentTarget && paint(turn.current)} className="phone-spin relative h-full [transform-style:preserve-3d]">
        {EDGE.map((depth) => <div key={depth} aria-hidden="true" className={`absolute inset-0 rounded-[40px] border-2 ${light ? "bg-slate-400 border-slate-300" : "bg-slate-700 border-slate-600"}`} style={{ transform: `translateZ(-${depth}px)` }} />)}
        {SIDE_KEYS.map((place) => <span key={place} aria-hidden="true" className={`absolute w-1.5 rounded-full [transform:translateZ(-8px)] bg-slate-500 ${place}`} />)}
        {[["app.power", "top-28", () => {
          setCameraOn(false);
          setAsleep((off) => !off);
        }], ["app.camera", "top-48", () => setCameraOn((on) => !on)]].map(([label, place, press]) => <button key={label} type="button" onClick={press} aria-label={t(lang, label)} title={t(lang, label)} className={`group absolute -right-3 w-4 h-14 flex items-stretch cursor-pointer [transform:translateZ(-8px)] ${place}`}>
            <span className="ms-auto me-auto w-2 rounded-full bg-slate-500 transition group-hover:bg-[var(--theme-accent)] group-hover:shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.8)]" />
          </button>)}
        <div ref={backRef} aria-hidden="true" className={`absolute inset-0 rounded-[40px] border-[6px] flex items-center justify-center [backface-visibility:hidden] [transform-style:preserve-3d] [transform:rotateY(180deg)_translateZ(16px)] ${light ? "border-slate-300 bg-gradient-to-br from-slate-100 to-slate-300" : "border-slate-700 bg-gradient-to-br from-slate-800 to-slate-950"}`}>
          <div className="camera-bump absolute top-5 left-5 grid grid-cols-2 items-center justify-items-center gap-2 p-2.5 rounded-[22px]">
            {[2, 4, 6, 8].map((depth) => <span key={depth} className="camera-side absolute inset-0 rounded-[22px]" style={{ transform: `translateZ(-${depth}px)` }} />)}
            <span className="camera-lens w-9 h-9" />
            <span className="camera-flash w-3.5 h-3.5" />
            <span className="camera-lens w-9 h-9" />
            <span className="camera-lens w-5 h-5" />
          </div>
          <div className={`flex flex-col items-center gap-3 ${light ? "text-slate-700" : "text-slate-200"}`}>
            <img src="/qr-site.svg" alt="persolbs.com QR" width="160" height="160" draggable={false} className="w-40 max-w-full h-auto rounded-lg" />
            <span className="text-xs font-bold">{t(lang, "app.scan")}</span>
          </div>
        </div>
        <div className={`[backface-visibility:hidden] relative h-full rounded-[40px] border-[6px] p-2.5 sm:p-3.5 overflow-hidden transition-colors duration-(--dur-enter) flex flex-col ${light ? "border-slate-300 bg-[#f8fafc] shadow-2xl ring-1 ring-slate-300" : "border-slate-800 bg-[#12151c] shadow-[0_0_50px_rgba(226,232,240,0.12)] ring-1 ring-slate-700/60"}`}>
          {asleep && <button type="button" onClick={() => setAsleep(false)} aria-label={t(lang, "app.wake")} className="saver-room saver-in absolute inset-0 z-30 flex items-center justify-center bg-[#05070c] text-[#fff] cursor-pointer">
              <span className="saver-x">
                <span className="saver-y flex flex-col items-center gap-4">
                  <SaverFace lang={lang} />
                </span>
              </span>
            </button>}

          <div aria-hidden="true" className={`flex items-center justify-between px-3.5 pt-1 pb-2.5 text-[11px] font-mono border-b mb-2.5 rounded-lg transition-colors shrink-0 ${light ? "text-slate-700 border-slate-200 bg-slate-200/70" : "text-slate-300 border-slate-800 bg-slate-900/80"}`}>
            <div className="flex items-center gap-1.5 font-bold min-w-14">
              <PhoneClock lang={lang} />
              <StatusLed />
            </div>
            <div className="w-20 h-4 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center gap-1">
              <div className="w-2 h-2 rounded-full bg-slate-400" />
              <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            </div>
            <div className="flex items-center justify-end gap-2 min-w-14">
              <IconArt name="wifi" size="xs" />
              <IconArt name="battery" size="xs" />
            </div>
          </div>

          <div ref={screenRef} className={`relative flex-1 min-h-0 flex flex-col cursor-auto ${asleep ? "invisible" : ""}`}>
            {children}
            {cameraOn && <PhoneCamera lang={lang} onClose={() => setCameraOn(false)} />}
          </div>

          <div className="relative flex justify-center shrink-0 pt-2">
            <button type="button" onClick={goHome} aria-label={t(lang, "content.nav.home.label")} className="group px-4 py-2 flex cursor-pointer">
              <span className={`w-32 h-1 rounded-full transition group-hover:-translate-y-0.5 ${light ? "bg-slate-400" : "bg-slate-300/60 shadow-[0_0_10px_rgba(226,232,240,0.6)]"}`} />
            </button>
          </div>
        </div>
        </div>
      </div>

    </div>;
};

export { PhoneFrame };
