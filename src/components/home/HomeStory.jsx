import { useState } from "react";
import { t } from "../../lib/lang";
import { GrowthArt } from "./HomeArt";
import { IconTabs, Panels } from "../IconTabs";

const TABS = [
  { id: "mission", art: "target" },
  { id: "vision", art: "compass" },
  { id: "values", art: "heart" }
];

function HomeStory({ lang }) {
  const [active, setActive] = useState("mission");
  return <section className="glass-panel p-6 sm:p-8 rounded-lg border border-slate-700 w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-black text-white">{t(lang, "about.title")}</h2>
          <GrowthArt className="w-24 h-20 shrink-0 text-slate-300 rtl:-scale-x-100" />
        </div>
        <ol className="border-s-2 border-slate-700 ps-5 space-y-4">
          {t(lang, "about.log").map((entry, index) => <li key={entry.title} className="relative art-step" style={{ animationDelay: `${index * 0.35}s` }}>
              <span aria-hidden="true" className="absolute -start-[1.65rem] top-1 w-2.5 h-2.5 rounded-full bg-slate-300" />
              <h3 className="text-sm font-bold text-white">{entry.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{entry.body}</p>
            </li>)}
        </ol>
      </div>

      <div className="space-y-3">
        <IconTabs tabs={TABS.map((tab) => ({ ...tab, label: t(lang, `about.${tab.id}Title`) }))} active={active} onChange={setActive} />
        <Panels items={TABS} active={active}>{({ id }) => <div className="h-full p-5 min-h-[180px] rounded-lg bg-slate-950 border border-slate-800 space-y-3">
          <p className="text-xs sm:text-sm text-slate-300 leading-loose">{t(lang, id === "values" ? "about.valuesBody" : `about.${id}`)}</p>
          {id === "values" && <ul className="flex flex-wrap gap-2">
              {t(lang, "about.values").map((value) => <li key={value} className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-slate-200">{value}</li>)}
            </ul>}
        </div>}</Panels>
      </div>
    </section>;
}

export { HomeStory };
