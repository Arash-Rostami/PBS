import { useEffect, useState } from "react";
import { IconArt } from "./IconArt";
import { Panels } from "./IconTabs";
import { t } from "../lib/lang";

const PLACES = [
  "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10",
  "absolute top-0 start-0",
  "absolute top-0 end-0",
  "absolute bottom-0 start-0",
  "absolute bottom-0 end-0"
];
const POINTS = [null, "18 14", "82 14", "18 86", "82 86"];
const ICONS = { bpm: "bpm-solutions", erp: "layers", pm: "projects", qms: "shield", rm: "alert" };

function SystemsMap({ lang }) {
  const [activeId, setActiveId] = useState("bpm");
  const [isWide, setIsWide] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const nodes = t(lang, "systems.nodes");
  const nodeButton = (node, place, size) => <button
    key={node.id}
    type="button"
    aria-pressed={activeId === node.id}
    onClick={() => setActiveId(node.id)}
    className={`${place} ${size} rounded-lg border flex flex-col items-center justify-center gap-1 px-1 text-center transition cursor-pointer ${node.id === activeId ? "bg-slate-800 text-white border-slate-200 shadow-[0_0_24px_rgba(var(--theme-glow-rgb),0.45)]" : "bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-400 hover:bg-[var(--theme-accent-soft)]"}`}
  >
    <IconArt name={ICONS[node.id]} size="lg" still={node.id !== activeId} />
    <span dir="ltr" className="text-sm font-black font-mono">{node.short}</span>
    <span className="text-[11px] font-bold leading-tight">{node.name}</span>
  </button>;
  return <section className="glass-panel p-4 sm:p-5 rounded-lg border border-slate-800 space-y-3 w-full">
      <div className="text-center max-w-2xl mx-auto space-y-1">
        <span className="text-xs font-mono text-slate-400 uppercase font-bold">{t(lang, "systems.chip")}</span>
        <h2 className="text-xl font-black text-white">{t(lang, "systems.title")}</h2>
        <p className="text-xs text-slate-400 leading-relaxed">{t(lang, "systems.intro")}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-4 items-center">
        {isWide ? <div className="relative h-72">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full rtl:-scale-x-100">
            {nodes.map((node, i) => i > 0 && <path key={node.id} d={`M50 50 L${POINTS[i]}`} fill="none" stroke="currentColor" strokeWidth={node.id === activeId ? 3 : 1.5} vectorEffect="non-scaling-stroke" className={`art-flow ${node.id === activeId || activeId === "bpm" ? "text-slate-200" : "text-slate-600"}`} />)}
          </svg>
          {nodes.map((node, i) => nodeButton(node, PLACES[i], i === 0 ? "w-32 sm:w-36 h-28" : "w-28 sm:w-32 h-24"))}
        </div> : <div className="grid grid-cols-2 gap-2">
          {nodes.map((node) => nodeButton(node, "", "p-3"))}
        </div>}

        <Panels items={nodes} active={activeId}>{(active) => <div className="h-full rounded-lg bg-slate-950 border border-slate-800 p-4 space-y-2">
          <div className="flex items-center gap-3 pb-2 border-b border-slate-800">
            <span className="icon-tile w-11 h-11"><IconArt name={ICONS[active.id]} size="lg" /></span>
            <h3 className="text-base font-bold text-white">{active.name}</h3>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{active.desc}</p>
          {active.items.length ? <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {active.items.map((item, index) => <li key={item} className="art-step" style={{ animationDelay: `${index * 0.08}s` }}>
                <div className="h-full flex items-start gap-2 px-2.5 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-300 transition hover:border-slate-500 hover:bg-[var(--theme-accent-soft)]">
                  <IconArt name="check-circle" size="xs" still className="mt-0.5 text-slate-400" />
                  <span>{item}</span>
                </div>
              </li>)}
          </ul> : <div className="flex justify-center py-6">
            <IconArt name={ICONS[active.id]} size="xl" className="scale-[2]" />
          </div>}
        </div>}</Panels>
      </div>
    </section>;
}

export { SystemsMap };
