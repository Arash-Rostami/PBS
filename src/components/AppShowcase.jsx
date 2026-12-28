import { IconArt } from "./IconArt";
import { t } from "../lib/lang";
import { CARD_SHEEN } from "../lib/ui";

const ICONS = ["database", "layers", "document", "filter", "grid", "share", "check-square", "clock", "book"];

function AppShowcase({ lang }) {
  return <section className="w-full space-y-5">
      <h2 className="text-xl sm:text-2xl font-black text-white text-center">{t(lang, "apps.title")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {t(lang, "apps.features").map((feature, i) => <div key={feature.name} className={`art-step glass-panel p-4 rounded-lg border border-slate-700 flex items-start gap-3 ${CARD_SHEEN}`} style={{ animationDelay: `${i * 0.2}s` }}>
            <div className="icon-tile p-2 shrink-0"><IconArt name={ICONS[i]} size="lg" /></div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">{feature.name}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{feature.desc}</p>
            </div>
          </div>)}
      </div>
    </section>;
}

export { AppShowcase };
