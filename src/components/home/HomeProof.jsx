import { t, withText } from "../../lib/lang";
import { PERSOL_CLIENTS, PERSOL_METRICS } from "../../data/persolContent";
import { CountUp } from "../CountUp";
import { IconArt } from "../IconArt";
import { TabPanels } from "../IconTabs";
import { PRIMARY_BUTTON } from "../../lib/ui";

const ICONS = { users: "users", projects: "projects", dashboards: "dashboard", services: "ai-solutions" };

const JOURNEY_ICONS = ["check-square", "refresh", "sparkles"];

function HomeProof({ lang, onOpenProposalModal }) {
  const stats = <div className="space-y-3">
        <h2 className="text-base font-bold text-white text-center">{t(lang, "home.key_enterprise_metrics_telemetry")}</h2>
        <div className="stage-cards grid grid-cols-2 md:grid-cols-4 gap-4">
          {withText(lang, "content.metrics", PERSOL_METRICS).map((metric) => {
    return <div key={metric.id} className="glass-panel p-4 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition group">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-slate-300">{metric.label}</span>
                  <span className="icon-tile p-1.5">
                    <IconArt name={ICONS[metric.id]} size="lg" />
                  </span>
                </div>
                <span className="text-2xl sm:text-3xl font-black text-white font-['Orbitron',sans-serif]">
                  <CountUp to={metric.value} lang={lang} />
                </span>
                <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">{metric.subtext}</p>
              </div>;
  })}
        </div>
      </div>;

  const clients = <div className="glass-panel p-6 rounded-lg border border-slate-600/20">
        <div className="text-center mb-5">
          <h2 className="text-base font-bold text-white">{t(lang, "home.partner_organizations_clients")}</h2>
          <p className="text-xs text-slate-400 mt-1">{t(lang, "home.proudly_partner_of_enterprise")}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {withText(lang, "content.clients", PERSOL_CLIENTS, "logoTag").map((client) => <div key={client.logoTag} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-center hover:border-slate-600/40 transition">
              {client.logo ? <div className="h-12 mb-1.5 rounded-lg bg-white p-1.5 flex items-center justify-center">
                  <img src={client.logo} alt="" loading="lazy" className="max-h-full max-w-full object-contain" />
                </div> : <div aria-hidden="true" className="h-12 mb-1.5 rounded-lg bg-slate-800 text-slate-200 font-mono text-xs font-bold flex items-center justify-center border border-slate-700">
                  {client.logoTag}
                </div>}
              <span className="text-xs font-bold text-slate-200 block">{client.name}</span>
            </div>)}
        </div>
      </div>;

  const journey = <div className="glass-panel p-6 rounded-lg border border-slate-600/20 space-y-4 text-center">
          <h3 className="text-sm font-bold text-white">{t(lang, "home.journeyTitle")}</h3>
          <ol className="flex flex-col sm:flex-row items-center justify-center gap-2">
            {t(lang, "home.journey").map((stage, index) => <li key={stage} className="art-step flex flex-col sm:flex-row items-center gap-2" style={{ animationDelay: `${index * 0.3}s` }}>
                {index > 0 && <IconArt name={lang === "fa" ? "chevron-left" : "chevron-right"} size="xs" className="art-beat rotate-90 sm:rotate-0 rtl:-rotate-90 sm:rtl:rotate-0" />}
                <span className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white transition hover:border-slate-300 hover:bg-[var(--theme-accent-soft)]">
                  <IconArt name={JOURNEY_ICONS[index]} size="md" />
                  {stage}
                </span>
              </li>)}
          </ol>
          <ul className="flex justify-center gap-2 text-[11px] text-slate-400">
            {t(lang, "home.journeySupport").map((item) => <li key={item} className="px-3 py-1 rounded-lg border border-dashed border-slate-700">{item}</li>)}
          </ul>
          <button type="button" onClick={onOpenProposalModal} className={`${PRIMARY_BUTTON} mx-auto`}>
            <IconArt name="send" still className="text-slate-950" />
            <span>{t(lang, "home.request_project")}</span>
          </button>
      </div>;

  return <section className="w-full space-y-6">
      {stats}
      <TabPanels tabs={[
    { id: "clients", art: "building", label: t(lang, "tabs.clients"), content: clients },
    { id: "journey", art: "compass", label: t(lang, "tabs.journey"), content: journey }
  ]} />
    </section>;
}

export { HomeProof };
