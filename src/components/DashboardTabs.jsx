import { useState } from "react";
import { IconTabs, Panels } from "./IconTabs";
import { IconArt } from "./IconArt";
import { t } from "../lib/lang";

const LOOKS = {
  sales: { art: "bi-solutions", cue: "zap" },
  finance: { art: "trend", cue: "search" },
  supply: { art: "database", cue: "clock" },
  projects: { art: "projects", cue: "target" },
  control: { art: "shield", cue: "check-circle" }
};

function Gauge() {
  return <svg aria-hidden="true" viewBox="0 0 120 70" fill="none" className="w-40 text-slate-600">
      <path d="M12 62 A48 48 0 0 1 108 62" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
      <path d="M12 62 A48 48 0 0 1 94 28" stroke="rgb(var(--theme-glow-rgb))" strokeWidth="10" strokeLinecap="round" pathLength="1" className="art-draw art-loop" />
      <path d="M60 62 V24" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="art-needle text-slate-200" />
      <circle cx="60" cy="62" r="5" className="fill-slate-200" />
    </svg>;
}

function DashboardTabs({ lang }) {
  const dashboards = t(lang, "bi.dashboards");
  const [activeId, setActiveId] = useState(dashboards[0].id);
  return <div className="space-y-3">
      <IconTabs tabs={dashboards.map(({ id, label }) => ({ id, label, art: LOOKS[id].art }))} active={activeId} onChange={setActiveId} className="grid-cols-2 sm:grid-cols-5" />
      <Panels items={dashboards} active={activeId}>{(active) => <div className="h-full glass-panel p-5 rounded-lg border border-slate-700 grid grid-cols-1 md:grid-cols-[1fr_3fr] gap-5 items-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <Gauge />
          <IconArt name={LOOKS[active.id].cue} size="xl" />
          <p className="text-sm font-black text-white">{active.tagline}</p>
        </div>
        <div className="space-y-3">
          <h3 className="text-base font-bold text-white">{active.lead}</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {active.reports.map((report, index) => <li key={report} className="art-step" style={{ animationDelay: `${index * 0.06}s` }}>
                <div className="h-full flex items-start gap-2 px-3 py-2 rounded-lg border border-slate-800 bg-slate-950 text-[11px] text-slate-300 leading-relaxed transition hover:border-slate-500 hover:bg-[var(--theme-accent-soft)]">
                  <IconArt name="check-circle" size="xs" still className="mt-0.5" />
                  <span>{report}</span>
                </div>
              </li>)}
          </ul>
          {active.closing && <p className="text-xs font-bold text-slate-200 text-center">{active.closing}</p>}
        </div>
      </div>}</Panels>
    </div>;
}

export { DashboardTabs };
