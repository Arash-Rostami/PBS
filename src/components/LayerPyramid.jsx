import { IconArt } from "./IconArt";
import { CardLine } from "./CardLine";
import { CARD_SCAN } from "../lib/ui";

const ICONS = ["target", "database", "bpm-solutions", "server"];
const WIDTHS = ["lg:w-[64%]", "lg:w-[76%]", "lg:w-[88%]", "lg:w-full"];
const FOCUS = 2;
const POINT_ICONS = ["network", "users", "database", "fingerprint", "server", "target", "alert", "refresh", "trend", "share"];

function LayerPyramid({ layers, points }) {
  return <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4 items-center">
      <ol className="flex flex-col items-center">
        {layers.map(({ title, items }, index) => <li key={title} className={`art-step w-full ${WIDTHS[index]} flex flex-col items-center`} style={{ animationDelay: `${index * 0.25}s` }}>
            {index > 0 && <IconArt name="chevron-down" size="sm" className="text-slate-500" />}
            <div className={`group relative overflow-hidden w-full p-3 rounded-lg border space-y-2 text-center ${CARD_SCAN} ${index === FOCUS ? "border-slate-300 bg-[var(--theme-accent-soft)] shadow-[0_0_24px_rgba(var(--theme-glow-rgb),0.35)]" : "border-slate-700 bg-slate-950"}`}>
              <CardLine hover />
              <h3 className="flex items-center justify-center gap-2 text-sm font-bold text-white">
                <span className="icon-tile w-8 h-8 group-hover:scale-110 transition-transform"><IconArt name={ICONS[index]} size="md" /></span>
                <span>{title}</span>
              </h3>
              <ul className="flex flex-wrap justify-center gap-1.5">
                {items.map((item, i) => <li key={item} className={`px-2.5 py-1 rounded-lg border text-[11px] transition ${index === FOCUS && i === 0 ? "bg-slate-200 text-slate-950 border-white font-bold animate-pulse" : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-400 hover:bg-[var(--theme-accent-soft)]"}`}>{item}</li>)}
              </ul>
            </div>
          </li>)}
      </ol>
      <ul className="space-y-1.5">
        {points.map((point, index) => <li key={point} className="art-step" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="glass-panel flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-800 text-xs text-slate-200 transition hover:border-slate-400 hover:bg-[var(--theme-accent-soft)] hover:-translate-x-1">
              <IconArt name={POINT_ICONS[index]} size="sm" />
              <span>{point}</span>
            </div>
          </li>)}
      </ul>
    </div>;
}

export { LayerPyramid };
