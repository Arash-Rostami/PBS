import { useState } from "react";
import { pickLang, t, withText } from "../lib/lang";
import { FolderCheck, CheckCircle2, Filter, Send } from "lucide-react";
import { SlideCarousel } from "../components/SlideCarousel";
import { PERSOL_PROJECTS } from "../data/persolContent";
const ProjectsView = ({ lang, onOpenProposalModal }) => {
  const [filterTag, setFilterTag] = useState("all");
  const projects = withText(lang, "content.projects", PERSOL_PROJECTS);
  const filteredProjects = filterTag === "all" ? projects : projects.filter((p) => p.tags.includes(filterTag));
  const chunkArray = (arr, size) => {
    return Array.from(
      { length: Math.ceil(arr.length / size) },
      (v, i) => arr.slice(i * size, i * size + size)
    );
  };
  const projectChunks = chunkArray(filteredProjects, 4);
  return <SlideCarousel>
      

      <div className="w-full space-y-6">
        <div className="glass-panel p-6 sm:p-8 rounded-lg border border-slate-600/30 space-y-3 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-600/15 text-slate-200 text-xs font-mono border border-slate-300/30">
            <FolderCheck className="w-4 h-4 text-slate-300" />
            <span>{t(lang, "projects.persol_business_portfolio")}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {t(lang, "projects.active_completed_enterprise_projects")}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed hover-electric-vibrate">
            {t(lang, "projects.explore_our_track_record")}
          </p>

          <div className="pt-2 flex flex-wrap gap-2">
            <button
    onClick={onOpenProposalModal}
    className="py-2.5 px-5 rounded-lg bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.3)] cursor-pointer"
  >
              <Send className="w-3.5 h-3.5 text-slate-950" />
              <span>{t(lang, "projects.request_new_project_deployment")}</span>
            </button>
          </div>
        </div>


        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-300 inline" />
            {t(lang, "projects.filter_by_tech_stack")}
          </span>

          {["all", "Power BI", "Gemini AI", "React", "BPM"].map((tag) => <button
    key={tag}
    aria-pressed={filterTag === tag}
    onClick={() => setFilterTag(tag)}
    className={`px-3 py-1 rounded-lg transition cursor-pointer ${filterTag === tag ? "bg-slate-200 text-slate-950 font-bold shadow-[0_0_10px_rgba(255,255,255,0.4)]" : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"}`}
  >
              {tag === "all" ? t(lang, "projects.all_projects"): tag}
            </button>)}
        </div>
      </div>


      {projectChunks.map((chunk, chunkIdx) => <div key={chunkIdx} className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          {chunk.map((proj) => <div
    key={proj.id}
    className="glass-panel p-6 rounded-lg border border-slate-600/25 hover:border-slate-300/50 transition flex flex-col justify-between space-y-4 group"
  >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-600/10 text-slate-200 border border-slate-600/30">
                    {proj.category}
                  </span>

                  <span className="flex items-center gap-1.5 text-[11px] text-slate-300 bg-slate-600/10 px-2 py-0.5 rounded-lg border border-slate-600/30 font-bold">
                    <CheckCircle2 className="w-3 h-3 text-slate-300" />
                    {proj.status}
                  </span>
                </div>

                <h2 className="text-base font-bold text-white group-hover:text-slate-200 transition-colors line-clamp-2">
                  {proj.title}
                </h2>

                <div className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                  <span>{t(lang, "projects.client")}</span>
                  <span className="text-white font-bold">{proj.client}</span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate line-clamp-3">
                  {proj.desc}
                </p>


                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>{t(lang, "projects.deployment_phase_progress")}</span>
                    <span className="text-slate-200 font-bold">{proj.completionRate}%</span>
                  </div>
                  <div role="progressbar" aria-label={t(lang, "projects.deployment_phase_progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={parseInt(proj.completionRate, 10)} className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                    <div
    className="h-full bg-gradient-to-r from-slate-600 to-slate-400 shadow-[0_0_8px_rgba(255,255,255,0.6)]"
    style={{ width: `${proj.completionRate}%` }}
  />
                  </div>
                </div>
              </div>


              <div className="pt-3 border-t border-slate-800 flex flex-wrap gap-1.5 mt-auto">
                {proj.tags.map((t, idx) => <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-900 text-slate-400 border border-slate-800">
                    #{t}
                  </span>)}
              </div>
            </div>)}
        </div>)}

    </SlideCarousel>;
};
export {
  ProjectsView
};
