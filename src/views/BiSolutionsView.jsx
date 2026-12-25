import { useState } from "react";
import { pickLang, t, withText } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import {
  BarChart3,
  TrendingUp,
  Database,
  PieChart,
  Download,
  Send,
  Activity,
  FileSpreadsheet,
  Globe
} from "lucide-react";
import { DataCharts } from "../components/DataCharts";
import { BI_FEATURES } from "../data/persolContent";
const BiSolutionsView = ({
  lang,
  onOpenProposalModal,
  onOpenCatalogModal
}) => {
  const [selectedDomain, setSelectedDomain] = useState("finance");
  return <SlideCarousel>
      

      <section className="relative glass-panel p-6 sm:p-8 rounded-xl border border-slate-700 overflow-hidden w-full">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600" />
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-slate-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono">
            <BarChart3 className="w-4 h-4 text-slate-300 animate-pulse" />
            <span>{t(lang, "bi.persol_enterprise_bi_engine")}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
            {t(lang, "bi.hero_title")}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed hover-electric-vibrate font-sans">
            {t(lang, "bi.persol_bi_system_seamlessly")}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
    onClick={onOpenProposalModal}
    className="py-3 px-6 rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 hover:from-white hover:to-slate-200 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md cursor-pointer"
  >
              <Send className="w-4 h-4 text-slate-950" />
              <span>{t(lang, "bi.request_bi_demo_proposal")}</span>
            </button>

            <button
    onClick={onOpenCatalogModal}
    className="py-3 px-6 rounded-xl bg-slate-900 text-slate-200 hover:text-white border border-slate-700 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
  >
              <Download className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "bi.download_bi_catalog")}</span>
            </button>
          </div>
        </div>
      </section>


      <section className="space-y-4 w-full">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-400 uppercase font-bold">
              {t(lang, "bi.live_dashboard_preview")}
            </span>
            <h3 className="text-xl font-black text-white">
              {t(lang, "bi.live_analytics_enterprise_trends")}
            </h3>
          </div>
        </div>

        <DataCharts lang={lang} />
      </section>


      <section className="space-y-6 w-full">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase font-bold">
            {t(lang, "bi.bi_domain_modules")}
          </span>
          <h3 className="text-xl font-black text-white">
            {t(lang, "bi.tailored_bi_solutions_across")}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {withText(lang, "content.bi", BI_FEATURES).slice(0, 2).map((item) => <div
    key={item.id}
    className="glass-panel p-6 rounded-xl border border-slate-800 hover:border-slate-600 transition-all space-y-4 group h-[340px] flex flex-col justify-between"
  >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 group-hover:scale-110 transition-transform">
                  {item.id === "finance" && <TrendingUp className="w-5 h-5 text-slate-300" />}
                  {item.id === "sales" && <BarChart3 className="w-5 h-5 text-slate-300" />}
                  {item.id === "hr" && <Activity className="w-5 h-5 text-purple-400" />}
                  {item.id === "supply" && <Database className="w-5 h-5 text-amber-400" />}
                </div>

                <span className="text-[10px] font-mono bg-slate-900 px-2.5 py-1 rounded-lg text-slate-400 border border-slate-800">
                  READY MODULE
                </span>
              </div>

              <div>
                <h4 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed hover-electric-vibrate line-clamp-3">
                  {item.desc}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 font-mono text-xs mt-auto">
                {item.metrics.map((m, idx) => <div key={idx} className="bg-slate-950/60 p-2 rounded-xl border border-slate-900">
                    <span className="text-[10px] text-slate-500 block">{m.label}</span>
                    <span className="text-slate-200 font-bold">{m.value}</span>
                  </div>)}
              </div>
            </div>)}
        </div>
      </section>


      <section className="space-y-6 w-full">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase font-bold">
            {t(lang, "bi.bi_domain_modules_cont")}
          </span>
          <h3 className="text-xl font-black text-white">
            {t(lang, "bi.tailored_bi_solutions_across")}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {withText(lang, "content.bi", BI_FEATURES).slice(2, 4).map((item) => <div
    key={item.id}
    className="glass-panel p-6 rounded-xl border border-slate-800 hover:border-slate-600 transition-all space-y-4 group h-[340px] flex flex-col justify-between"
  >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 group-hover:scale-110 transition-transform">
                  {item.id === "finance" && <TrendingUp className="w-5 h-5 text-slate-300" />}
                  {item.id === "sales" && <BarChart3 className="w-5 h-5 text-slate-300" />}
                  {item.id === "hr" && <Activity className="w-5 h-5 text-purple-400" />}
                  {item.id === "supply" && <Database className="w-5 h-5 text-amber-400" />}
                </div>

                <span className="text-[10px] font-mono bg-slate-900 px-2.5 py-1 rounded-lg text-slate-400 border border-slate-800">
                  READY MODULE
                </span>
              </div>

              <div>
                <h4 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">
                  {item.title}
                </h4>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed hover-electric-vibrate line-clamp-3">
                  {item.desc}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 font-mono text-xs mt-auto">
                {item.metrics.map((m, idx) => <div key={idx} className="bg-slate-950/60 p-2 rounded-xl border border-slate-900">
                    <span className="text-[10px] text-slate-500 block">{m.label}</span>
                    <span className="text-slate-200 font-bold">{m.value}</span>
                  </div>)}
              </div>
            </div>)}
        </div>
      </section>


      <section className="glass-panel p-6 sm:p-8 rounded-xl border border-slate-800 space-y-6 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white">
              {t(lang, "bi.data_integration_warehouse_architecture")}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {t(lang, "bi.seamless_etl_pipeline_connecting")}
            </p>
          </div>

          <button
    onClick={onOpenProposalModal}
    className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold cursor-pointer shrink-0"
  >
            {t(lang, "bi.data_architecture_consultation")}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <Database className="w-6 h-6 text-slate-300 mx-auto" />
            <h5 className="text-xs font-bold text-white">SQL / Oracle / Postgres</h5>
            <p className="text-[10px] text-slate-400">{t(lang, "bi.source_databases")}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <FileSpreadsheet className="w-6 h-6 text-slate-300 mx-auto" />
            <h5 className="text-xs font-bold text-white">Excel & CSV Pipelines</h5>
            <p className="text-[10px] text-slate-400">{t(lang, "bi.source_files")}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <Globe className="w-6 h-6 text-slate-300 mx-auto" />
            <h5 className="text-xs font-bold text-white">REST & GraphQL APIs</h5>
            <p className="text-[10px] text-slate-400">{t(lang, "bi.source_apis")}</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <PieChart className="w-6 h-6 text-slate-300 mx-auto" />
            <h5 className="text-xs font-bold text-white">Power BI & Tableau</h5>
            <p className="text-[10px] text-slate-400">{t(lang, "bi.source_outputs")}</p>
          </div>
        </div>
      </section>

    </SlideCarousel>;
};
export {
  BiSolutionsView
};
