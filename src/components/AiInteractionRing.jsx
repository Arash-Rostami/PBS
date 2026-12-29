import { useState, useEffect } from "react";
import { t } from "../lib/lang";
import { IconArt } from "./IconArt";
const AiInteractionRing = ({
  lang,
  isActive = false,
  onRingClick
}) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((prev) => prev + 1), 2e3);
    return () => clearInterval(interval);
  }, []);
  const rotate = (key) => {
    const words = t(lang, key);
    return words[tick % words.length];
  };
  return <div
    onClick={onRingClick}
    className="relative flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-lg glass-panel border border-slate-700 overflow-hidden cursor-pointer group transition duration-(--dur-enter) hover:border-slate-300/50 hover:shadow-[0_0_30px_rgba(var(--theme-glow-rgb),0.15)]"
  >

      <div className="absolute w-52 h-52 bg-slate-600/10 rounded-full blur-3xl group-hover:bg-slate-600/20 transition pointer-events-none" />


      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center my-1">

        <div className="absolute inset-0 rounded-full border border-dashed border-slate-600/40 animate-spin-slow" />


        <div className="absolute inset-2.5 rounded-full border border-slate-600/30 animate-reverse-spin border-t-slate-300 border-r-transparent" />


        <div className={`absolute inset-5 rounded-full border-2 ${isActive ? "border-slate-200 shadow-[0_0_20px_rgba(var(--theme-glow-rgb),0.8)] animate-ping" : "border-slate-600/40 shadow-[0_0_15px_rgba(var(--theme-glow-rgb),0.2)]"} transition`} />


        <button type="button" aria-label={t(lang, "header.ai_portal")} className="cursor-pointer relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-950/90 border border-slate-600/30 flex flex-col items-center justify-center p-2 text-center shadow-[inset_0_0_20px_rgba(var(--theme-glow-rgb),0.15)] group-hover:scale-105 transition-transform">
          <span className="relative block">
            <IconArt name="ai-solutions" size="md" className="mb-0.5 animate-pulse" />
            <IconArt name="sparkles" size="xs" className="text-white absolute -top-1 -right-2 animate-bounce" />
          </span>

          <span className="text-[9px] font-mono tracking-wider text-slate-300 uppercase font-semibold">
            {t(lang, "ring.engine")}
          </span>

          <span className="text-[10px] font-bold text-white mt-0.5">
            {isActive ? <span className="text-slate-200 animate-pulse">
                {t(lang, "ring.processing")}
              </span> : <span>{t(lang, "ring.ready")}</span>}
          </span>
        </button>


        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 px-1.5 py-0.5 rounded-lg bg-slate-900 border border-slate-600/50 text-slate-200 text-[9px] font-mono shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.3)]">
          {t(lang, "ring.badge")}
        </div>
        <div className="absolute bottom-1 right-0 px-1.5 py-0.5 rounded-lg bg-slate-900 border border-slate-600/50 text-slate-200 text-[9px] font-mono shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.3)]">
          {rotate("ring.areas")}
        </div>
        <div className="absolute bottom-1 left-0 px-1.5 py-0.5 rounded-lg bg-slate-900 border border-slate-600/50 text-slate-200 text-[9px] font-mono shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.3)]">
          {rotate("ring.modes")}
        </div>
      </div>


      <div className="w-full mt-2 grid grid-cols-2 gap-2 text-center pt-2 border-t border-slate-800 font-mono text-[11px]">
        <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">
            {t(lang, "ring.inference_speed")}
          </span>
          <span className="text-slate-200 font-bold flex items-center justify-center gap-1 mt-0.5">
            <IconArt name="zap" size="xs" className="inline" />
            {t(lang, "ring.response_value")}
          </span>
        </div>

        <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-lg border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">
            {t(lang, "ring.active_agents")}
          </span>
          <span className="text-slate-200 font-bold flex items-center justify-center gap-1 mt-0.5">
            <IconArt name="activity" size="xs" className="inline" />
            {t(lang, "ring.agents_value")}
          </span>
        </div>
      </div>
    </div>;
};
export {
  AiInteractionRing
};
