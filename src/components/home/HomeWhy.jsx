import { IconArt } from "../IconArt";
import { t, withText } from "../../lib/lang";
import { CORE_VALUES } from "../../data/persolContent";

const ICONS = { Target: "target", Handshake: "partnership", Layers: "layers", Globe: "globe" };

function HomeWhy({ lang }) {
  return <section className="w-full space-y-5">
      <h2 className="text-xl sm:text-2xl font-black text-white text-center">{t(lang, "home.why_us")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {withText(lang, "content.values", CORE_VALUES).map((value) => {
    return <div key={value.id} className="glass-panel p-5 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition group">
              <div className="icon-tile p-3 w-fit mb-3 group-hover:scale-110 transition-transform">
                <IconArt name={ICONS[value.icon]} size="xl" />
              </div>
              <h3 className="text-sm font-bold text-white mb-2">{value.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{value.desc}</p>
            </div>;
  })}
      </div>
      <ul className="glass-panel p-4 rounded-lg border border-slate-800 flex flex-wrap justify-center gap-2">
        {t(lang, "about.why").map((item) => <li key={item} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">
            <IconArt name="check-circle" size="xs" still className="text-slate-400" />
            <span>{item}</span>
          </li>)}
      </ul>
    </section>;
}

export { HomeWhy };
