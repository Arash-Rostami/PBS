import { t } from "../lib/lang";
import { CheckPanel, Roadmap } from "../components/Roadmap";
import { SlideCarousel } from "../components/SlideCarousel";
import { SlideHero } from "../components/SlideHero";
import { ProductCards } from "../components/ProductCards";
import { FeatureTicker } from "../components/FeatureTicker";
import { PainToGain } from "../components/PainToGain";
import { IconArt } from "../components/IconArt";
import { GrowthArt } from "../components/home/HomeArt";
import dynamic from "next/dynamic";
import { DashboardTabs } from "../components/DashboardTabs";
import { TabPanels } from "../components/IconTabs";
import { PRIMARY_BUTTON } from "../lib/ui";
const DataCharts = dynamic(() => import("../components/DataCharts").then((m) => m.DataCharts), {
  loading: () => <div className="h-[28rem]" />
});

const WHY_ICONS = ["layers", "clock", "search", "target"];
const PAIN_ICONS = ["clock", "network", "database", "users"];
const BEYOND_ICONS = ["database", "refresh", "target", "network"];
const ROADMAP_ICONS = ["search", "target", "refresh", "database", "network", "dashboard", "check-circle", "share", "users"];
const SOURCES = [
  { icon: "database", name: "SQL Server / Oracle / MySQL / SAP", key: "bi.source_databases" },
  { icon: "spreadsheet", name: "Excel & CSV", key: "bi.source_files" },
  { icon: "globe", name: "REST API", key: "bi.source_apis" },
  { icon: "pie", name: "Power BI / Tableau / Qlik", key: "bi.source_outputs" }
];
const TOOLS = ["Power BI", "DAX", "Power BI 365", "Tableau", "Qlik", "SQL Server", "Oracle", "MySQL", "SAP"];
const TOOL_ICONS = ["pie", "code", "globe", "trend", "bi-solutions", "database", "database", "database", "layers"];

const BiSolutionsView = ({
  lang,
  onOpenProposalModal
}) => {
  return <SlideCarousel>

      <div className="w-full space-y-4">
        <SlideHero icon="bi-solutions" chip={t(lang, "bi.persol_enterprise_bi_engine")} title={t(lang, "bi.hero_title")} body={t(lang, "bi.persol_bi_system_seamlessly")}>
          <button type="button" onClick={onOpenProposalModal} className={PRIMARY_BUTTON}>
            <IconArt name="send" still className="text-slate-950" />
            <span>{t(lang, "bi.request_bi_demo_proposal")}</span>
          </button>
        </SlideHero>
        <ProductCards lang={lang} prefix="bi" />
        <GrowthArt className="w-40 h-32 mx-auto" />
      </div>


      <section className="space-y-4 w-full">
        <div>
          <span className="text-xs font-mono text-slate-400 uppercase font-bold">{t(lang, "bi.live_dashboard_preview")}</span>
          <h2 className="text-xl font-black text-white">{t(lang, "bi.live_analytics_enterprise_trends")}</h2>
        </div>
        <DataCharts lang={lang} />
      </section>


      <section className="space-y-4 w-full">
        <h2 className="text-xl font-black text-white text-center">{t(lang, "bi.dashboardsTitle")}</h2>
        <DashboardTabs lang={lang} />
      </section>


      <PainToGain
        questionsTitle={t(lang, "bi.questionsTitle")}
        questions={t(lang, "bi.questions")}
        painIcons={PAIN_ICONS}
        gainsTitle={t(lang, "bi.whyTitle")}
        gains={t(lang, "bi.why").map(({ title, desc }) => ({ title, text: desc }))}
        gainIcons={WHY_ICONS}
      />


      <section className="w-full">
        <TabPanels tabs={[
    { id: "roadmap", art: "compass", label: t(lang, "tabs.roadmap"), content: <>
            <Roadmap lang={lang} title={t(lang, "bi.roadmapTitle")} steps={t(lang, "bi.roadmap")} icons={ROADMAP_ICONS} />
            <FeatureTicker title={t(lang, "bi.beyondTitle")} items={t(lang, "bi.beyond")} icons={BEYOND_ICONS} />
          </> },
    { id: "features", art: "check-square", label: t(lang, "tabs.features"), content: <>
        <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-3">
        <CheckPanel row title={t(lang, "bi.featuresTitle")} items={t(lang, "bi.features")} icons={["database", "filter", "smartphone", "users", "lock", "book", "document", "building"]} />
        <div className="glass-panel p-4 rounded-lg border border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">{t(lang, "bi.data_integration_warehouse_architecture")}</h3>
              <p className="text-[11px] text-slate-400 mt-1">{t(lang, "bi.seamless_etl_pipeline_connecting")}</p>
            </div>
            <button type="button" onClick={onOpenProposalModal} className="py-2 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold cursor-pointer shrink-0">{t(lang, "bi.data_architecture_consultation")}</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SOURCES.map((source) => <div key={source.key} className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 text-start">
                <IconArt name={source.icon} size="md" />
                <div className="min-w-0">
                  <h4 dir="ltr" className="text-[11px] font-bold text-white">{source.name}</h4>
                  <p className="text-[10px] text-slate-400">{t(lang, source.key)}</p>
                </div>
              </div>)}
          </div>
        </div>
        </div>

        <FeatureTicker title={t(lang, "bi.toolsTitle")} items={TOOLS} icons={TOOL_ICONS} />
          </> }
  ]} />
      </section>

    </SlideCarousel>;
};
export {
  BiSolutionsView
};
