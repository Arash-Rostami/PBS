import { useState, useEffect } from "react";
import { t } from "../lib/lang";
import { Cpu, Activity, Zap, Sparkles } from "lucide-react";
const AiInteractionRing = ({
  lang,
  isActive = false,
  onRingClick
}) => {
  const [throughput, setThroughput] = useState(850);
  const [agentLoad, setAgentLoad] = useState(42);
  useEffect(() => {
    const interval = setInterval(() => {
      setThroughput((prev) => Math.min(990, Math.max(780, prev + (Math.floor(Math.random() * 21) - 10))));
      setAgentLoad((prev) => Math.min(85, Math.max(30, prev + (Math.floor(Math.random() * 9) - 4))));
    }, 2e3);
    return () => clearInterval(interval);
  }, []);
  return <div
    onClick={onRingClick}
    className="relative flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-xl glass-panel border border-slate-700 overflow-hidden cursor-pointer group transition-all duration-500 hover:border-slate-300/50 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]"
  >

      <div className="absolute w-52 h-52 bg-slate-600/10 rounded-full blur-3xl group-hover:bg-slate-600/20 transition-all pointer-events-none" />


      <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center my-1">

        <div className="absolute inset-0 rounded-full border border-dashed border-slate-600/40 animate-spin-slow" />


        <div className="absolute inset-2.5 rounded-full border border-slate-600/30 animate-reverse-spin border-t-slate-300 border-r-transparent" />


        <div className={`absolute inset-5 rounded-full border-2 ${isActive ? "border-slate-200 shadow-[0_0_20px_rgba(255,255,255,0.8)] animate-ping" : "border-slate-600/40 shadow-[0_0_15px_rgba(255,255,255,0.2)]"} transition-all`} />


        <div className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-950/90 border border-slate-600/30 flex flex-col items-center justify-center p-2 text-center shadow-[inset_0_0_20px_rgba(255,255,255,0.15)] group-hover:scale-105 transition-transform">
          <div className="relative">
            <Cpu className="w-6 h-6 text-slate-200 mb-0.5 animate-pulse" />
            <Sparkles className="w-3 h-3 text-white absolute -top-1 -right-2 animate-bounce" />
          </div>

          <span className="text-[9px] font-mono tracking-wider text-slate-300 uppercase font-semibold">
            PERSOL AI ENGINE
          </span>

          <span className="text-[10px] font-bold text-white mt-0.5">
            {isActive ? <span className="text-slate-200 animate-pulse">
                {t(lang, "ring.processing")}
              </span> : <span>{t(lang, "ring.ready")}</span>}
          </span>
        </div>


        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1.5 px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-600/50 text-slate-200 text-[9px] font-mono shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          99.8% ACC
        </div>
        <div className="absolute bottom-1 right-0 px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-600/50 text-slate-200 text-[9px] font-mono shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          {throughput} MB/s
        </div>
        <div className="absolute bottom-1 left-0 px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-600/50 text-slate-200 text-[9px] font-mono shadow-[0_0_10px_rgba(255,255,255,0.3)]">
          {agentLoad}% LOAD
        </div>
      </div>


      <div className="w-full mt-2 grid grid-cols-2 gap-2 text-center pt-2 border-t border-slate-800 font-mono text-[11px]">
        <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">
            {t(lang, "ring.inference_speed")}
          </span>
          <span className="text-slate-200 font-bold flex items-center justify-center gap-1 mt-0.5">
            <Zap className="w-3 h-3 text-slate-300 inline" />
            12.4 ms / token
          </span>
        </div>

        <div className="bg-slate-900/60 p-1.5 sm:p-2 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 block font-sans">
            {t(lang, "ring.active_agents")}
          </span>
          <span className="text-slate-200 font-bold flex items-center justify-center gap-1 mt-0.5">
            <Activity className="w-3 h-3 text-slate-300 inline" />
            4 Active Agents
          </span>
        </div>
      </div>
    </div>;
};
export {
  AiInteractionRing
};
