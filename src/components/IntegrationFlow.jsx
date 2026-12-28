import { CheckItem } from "./CheckItem";
import { t } from "../lib/lang";

const Column = ({ label, items }) => <div className="space-y-2">
    <span className="block text-[11px] font-mono text-slate-400 text-center">{label}</span>
    {items.map((item) => <div key={item} className="p-3 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-slate-200 text-center">
        {item}
      </div>)}
  </div>;

const Wire = () => <div aria-hidden="true" className="wire-flow h-6 w-0.5 sm:h-0.5 sm:w-full mx-auto text-slate-400" />;

function IntegrationFlow({ lang }) {
  return <section className="glass-panel p-6 sm:p-8 rounded-lg border border-slate-800 space-y-5 w-full">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-mono text-slate-400 uppercase font-bold">{t(lang, "integration.chip")}</span>
        <h2 className="text-xl font-black text-white">{t(lang, "integration.title")}</h2>
        <p className="text-xs text-slate-400 leading-relaxed">{t(lang, "integration.body")}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_4rem_auto_4rem_1fr] items-center gap-2">
        <Column label={t(lang, "integration.sourcesLabel")} items={t(lang, "integration.sources")} />
        <Wire />
        <div dir="ltr" className="mx-auto w-20 h-20 rounded-lg bg-slate-200 text-slate-950 flex items-center justify-center font-mono text-lg font-black shadow-[0_0_25px_rgba(var(--theme-glow-rgb),0.35)]">
          API
        </div>
        <Wire />
        <Column label={t(lang, "integration.targetsLabel")} items={t(lang, "integration.targets")} />
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-slate-800">
        {t(lang, "integration.goals").map((goal) => <CheckItem key={goal} tone="text-slate-400">{goal}</CheckItem>)}
      </ul>
    </section>;
}

export { IntegrationFlow };
