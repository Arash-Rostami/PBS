import { useState } from "react";
import { pickLang, t } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import {
  GitMerge,
  CheckSquare,
  Zap,
  Send,
  Download
} from "lucide-react";
const BpmSolutionsView = ({
  lang,
  onOpenProposalModal,
  onOpenCatalogModal
}) => {
  const [activeProcessStep, setActiveProcessStep] = useState(1);
  const processSteps = t(lang, "content.processSteps");
  const benefits = t(lang, "content.bpmBenefits");
  const activeStepText = processSteps[activeProcessStep - 1];
  return <SlideCarousel>
      

      <section className="relative glass-panel p-6 sm:p-8 rounded-xl border border-slate-700 overflow-hidden w-full">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600" />
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-slate-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono">
            <GitMerge className="w-4 h-4 text-slate-300 animate-pulse" />
            <span>{t(lang, "bpm.persol_business_process_management")}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
            {t(lang, "bpm.streamline_automate_optimize_your")}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed hover-electric-vibrate font-sans">
            {t(lang, "bpm.our_bpm_bpms_solutions")}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
    onClick={onOpenProposalModal}
    className="py-3 px-6 rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 hover:from-white hover:to-slate-200 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md cursor-pointer"
  >
              <Send className="w-4 h-4 text-slate-950" />
              <span>{t(lang, "bpm.request_bpm_deployment")}</span>
            </button>

            <button
    onClick={onOpenCatalogModal}
    className="py-3 px-6 rounded-xl bg-slate-900 text-slate-200 hover:text-white border border-slate-700 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
  >
              <Download className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "bpm.download_bpm_manual")}</span>
            </button>
          </div>
        </div>
      </section>


      <section className="glass-panel p-6 sm:p-8 rounded-xl border border-slate-800 space-y-6 w-full">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase font-bold">
            {t(lang, "bpm.bpm_deployment_lifecycle")}
          </span>
          <h3 className="text-xl font-black text-white">
            {t(lang, "bpm.4_steps_to_complete")}
          </h3>
        </div>


        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {processSteps.map((s, i) => <button
    key={i}
    onClick={() => setActiveProcessStep(i + 1)}
    className={`p-4 rounded-xl border transition-all text-right cursor-pointer ${activeProcessStep === i + 1 ? "bg-slate-800 border-slate-500 text-white shadow-lg" : "bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200"}`}
  >
              <span className="text-[10px] font-mono opacity-60 block">STEP 0{i + 1}</span>
              <h4 className="text-xs font-bold mt-1">{s.title}</h4>
            </button>)}
        </div>


        <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 space-y-3 font-sans">
          <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
            <CheckSquare className="w-4 h-4 text-slate-300" />
            <span>{activeStepText.title}</span>
          </div>
          <p className="text-xs leading-relaxed hover-electric-vibrate text-slate-400">
            {activeStepText.desc}
          </p>
        </div>
      </section>


      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {benefits.slice(0, 2).map((b, idx) => <div
    key={idx}
    className="glass-panel p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3 h-[180px] flex flex-col justify-center"
  >
            <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{b.title}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed hover-electric-vibrate line-clamp-3">
              {b.desc}
            </p>
          </div>)}
      </section>


      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {benefits.slice(2, 4).map((b, idx) => <div
    key={idx}
    className="glass-panel p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3 h-[180px] flex flex-col justify-center"
  >
            <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
              <Zap className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{b.title}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed hover-electric-vibrate line-clamp-3">
              {b.desc}
            </p>
          </div>)}
      </section>

    </SlideCarousel>;
};
export {
  BpmSolutionsView
};
