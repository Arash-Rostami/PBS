import { useEffect, useRef, useState } from "react";
import { IconArt } from "./IconArt";
import { t } from "../lib/lang";
import { DEMOS } from "../data/products";
import { useSlideMotion } from "../hooks/useSlideMotion";

const IDS = ["persol", "winterra", "dataterra", "porterra", "ai"];
const CHIP = "h-9 min-w-0 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer";
const IDLE = "bg-slate-900/80 text-slate-200 border-slate-700 hover:border-slate-500";
const OVERLAY ="h-8 rounded-lg border border-white/35 bg-transparent hover:bg-white/15 text-[#fff] [text-shadow:0_1px_3px_rgba(0,0,0,0.8)] [&_svg]:drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] flex items-center justify-center transition-colors cursor-pointer";

const HeroVideos = ({ lang, play, onLite }) => {
  const [id, setId] = useState(IDS[0]);
  const [paused, setPaused] = useState(false);
  const video = useRef(null);
  const bar = useRef(null);
  const { motionClass, run } = useSlideMotion();
  const show = (key) => key !== id && run(IDS.indexOf(key) > IDS.indexOf(id) ? "up" : "down", () => setId(key));
  const own = { persol: "header.persol_business", ai: "videos.tab_ai" };
  const page = id === "ai" ? DEMOS["ai-assistant"] : !own[id] && `/products/${id}.html`;
  const name = (key) => own[key] ? t(lang, own[key]) : t(lang, `products.${key}.name`).split(" (")[0];

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!play || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      el.muted = true;
      if (entry.isIntersecting && !paused) el.play()?.catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [id, play, paused]);

  return <div className="glass-panel relative rounded-lg border border-slate-600/25 overflow-hidden">
      <div className={`relative overflow-hidden ${motionClass}`}>
        <video key={id} ref={video} muted playsInline preload="none" poster={`/videos/${id}.webp`} src={`/videos/${id}.mp4`} aria-label={name(id)} onTimeUpdate={(e) => bar.current.style.transform = `scaleX(${e.currentTarget.currentTime / e.currentTarget.duration || 0})`} onEnded={() => show(IDS[(IDS.indexOf(id) + 1) % IDS.length])} className="block w-full aspect-video object-cover bg-slate-900" />
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-2 p-2.5 pt-10 bg-gradient-to-t from-black/70 to-transparent">
          <p className={`flex-1 min-w-0 self-center text-xs sm:text-sm font-bold text-[#fff] leading-relaxed ${motionClass}`}>{t(lang, `videos.${id}`)}</p>
          {page && <a href={page} target="_blank" rel="noreferrer" aria-label={`${t(lang, "products.view")} ${name(id)}`} className={`${OVERLAY} px-3 gap-1.5 text-[11px] font-bold shrink-0`}><span className="hidden sm:inline">{t(lang, "products.view")}</span><IconArt name="external" size="xs" still /></a>}
          <button type="button" onClick={() => setPaused(!paused)} aria-label={t(lang, paused ? "videos.play" : "videos.pause")} className={`${OVERLAY} w-8 shrink-0`}>
            {paused ? <IconArt name="play" size="xs" still /> : <IconArt name="pause" size="xs" still />}
          </button>
        </div>
        <span key={`bar-${id}`} ref={bar} aria-hidden="true" className="absolute bottom-0 inset-x-0 h-[3px] origin-left rtl:origin-right transition-transform duration-300 ease-linear" style={{ background: "var(--theme-accent)", transform: "scaleX(0)" }} />
      </div>
      <div role="group" aria-label={t(lang, "videos.choose")} className="grid grid-cols-5 gap-1.5 p-2.5">
        {IDS.map((key) => <button key={key} type="button" aria-pressed={key === id} onClick={() => show(key)} title={name(key)} className={`${CHIP} px-1 ${key === id ? "bg-slate-200 text-slate-950 border-slate-200" : IDLE}`}><span className="truncate">{key === "persol" || key === "ai" ? t(lang, `videos.tab_${key}`) : name(key)}</span></button>)}
      </div>
      <div className="px-2.5 pb-2.5 sm:hidden"><button type="button" onClick={onLite} className={`${CHIP} ${IDLE} w-full`}><IconArt name="zap" size="xs" still />{t(lang, "videos.lite")}</button></div>
    </div>;
};

export { HeroVideos };
