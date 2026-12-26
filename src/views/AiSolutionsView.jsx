import { useState } from "react";
import { pickLang, t, withText } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import {
  Bot,
  Clock,
  Smile,
  TrendingDown,
  Zap,
  CheckCircle2,
  Cpu,
  Send
} from "lucide-react";
import {
  AI_AGENT_BENEFITS,
  AI_ADVANTAGES_14,
  AI_IMPLEMENTATION_STEPS
} from "../data/persolContent";
const AiSolutionsView = ({
  lang,
  onOpenAiPortal,
  onOpenProposalModal
}) => {
  const [activeStep, setActiveStep] = useState(1);
  const [filterCat, setFilterCat] = useState("all");
  const filteredAdvantages = filterCat === "all" ? withText(lang, "content.advantages", AI_ADVANTAGES_14) : withText(lang, "content.advantages", AI_ADVANTAGES_14).filter((a) => a.category === filterCat);
  return <SlideCarousel>
      

      <section className="relative glass-panel p-8 rounded-lg border border-slate-600/30 overflow-hidden w-full">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-600 via-slate-400 to-slate-200" />
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-slate-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-600/15 border border-slate-300/30 text-slate-200 text-xs font-mono">
            <Cpu className="w-4 h-4 text-slate-300 animate-pulse" />
            <span>{t(lang, "ai.persol_enterprise_ai_agents")}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
            {t(lang, "ai.experience_smarter_decision_making")}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed hover-electric-vibrate font-sans">
            {t(lang, "ai.our_ai_solutions_go")}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
    onClick={onOpenAiPortal}
    className="py-3 px-6 rounded-lg bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.3)] cursor-pointer"
  >
              <Bot className="w-4 h-4 text-slate-950" />
              <span>{t(lang, "ai.test_live_ai_agent")}</span>
            </button>

            <button
    onClick={onOpenProposalModal}
    className="py-3 px-6 rounded-lg bg-slate-900 text-slate-200 hover:text-slate-200 border border-slate-700 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
  >
              <Send className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "ai.request_agent_deployment")}</span>
            </button>
          </div>
        </div>
      </section>


      <section className="space-y-4 w-full">
        <div className="text-center max-w-xl mx-auto">
          <span className="text-xs font-mono text-slate-300 uppercase font-bold">
            {t(lang, "ai.smart_agent_core_benefits")}
          </span>
          <h2 className="text-xl font-black text-white mt-1">
            {t(lang, "ai.primary_benefits_of_enterprise")}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {withText(lang, "content.benefits", AI_AGENT_BENEFITS).map((benefit) => <div
    key={benefit.id}
    className="glass-panel p-5 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition hover:shadow-[0_8px_30px_rgba(255,255,255,0.15)] group"
  >
              <div className="p-3 rounded-lg bg-slate-600/15 text-slate-200 border border-slate-300/30 w-fit mb-3 group-hover:scale-110 transition-transform">
                {benefit.id === 1 && <Clock className="w-6 h-6 text-slate-300" />}
                {benefit.id === 2 && <Smile className="w-6 h-6 text-slate-300" />}
                {benefit.id === 3 && <TrendingDown className="w-6 h-6 text-slate-300" />}
                {benefit.id === 4 && <Zap className="w-6 h-6 text-slate-300" />}
              </div>

              <h3 className="text-sm font-bold text-white mb-1.5 group-hover:text-slate-200 transition-colors">
                {benefit.title}
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate font-sans">
                {benefit.desc}
              </p>
            </div>)}
        </div>
      </section>


      <section className="space-y-4 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-slate-300 uppercase font-bold">
              {t(lang, "ai.14_key_ai_advantages")}
            </span>
            <h2 className="text-xl font-black text-white mt-1">
              {t(lang, "ai.14_strategic_advantages_of")}
            </h2>
          </div>


          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-xs font-mono">
            <button
    aria-pressed={filterCat === "all"}
    onClick={() => setFilterCat("all")}
    className={`px-3 py-1 rounded-lg cursor-pointer transition ${filterCat === "all" ? "bg-slate-200 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
  >
              {t(lang, "ai.all")}
            </button>
            <button
    aria-pressed={filterCat === "speed"}
    onClick={() => setFilterCat("speed")}
    className={`px-3 py-1 rounded-lg cursor-pointer transition ${filterCat === "speed" ? "bg-slate-200 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
  >
              {t(lang, "ai.speed")}
            </button>
            <button
    aria-pressed={filterCat === "cost"}
    onClick={() => setFilterCat("cost")}
    className={`px-3 py-1 rounded-lg cursor-pointer transition ${filterCat === "cost" ? "bg-slate-200 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
  >
              {t(lang, "ai.cost")}
            </button>
            <button
    aria-pressed={filterCat === "quality"}
    onClick={() => setFilterCat("quality")}
    className={`px-3 py-1 rounded-lg cursor-pointer transition ${filterCat === "quality" ? "bg-slate-200 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
  >
              {t(lang, "ai.quality")}
            </button>
            <button
    aria-pressed={filterCat === "security"}
    onClick={() => setFilterCat("security")}
    className={`px-3 py-1 rounded-lg cursor-pointer transition ${filterCat === "security" ? "bg-slate-200 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
  >
              {t(lang, "ai.security")}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredAdvantages.slice(0, 8).map((adv) => <div
    key={adv.id}
    className="glass-panel p-3 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition group"
  >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-mono font-bold text-slate-300 bg-slate-600/10 px-2 py-0.5 rounded-lg border border-slate-600/30">
                  ADV-{adv.id.toString().padStart(2, "0")}
                </span>
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 opacity-60 group-hover:opacity-100 transition-opacity" />
              </div>

              <h3 className="text-xs font-bold text-white mb-0.5 group-hover:text-slate-200 transition-colors line-clamp-2">
                {adv.title}
              </h3>

              <p className="text-[10px] text-slate-300 leading-snug font-sans line-clamp-3">
                {adv.desc}
              </p>
            </div>)}
        </div>
      </section>


      {filteredAdvantages.length > 8 && <section className="space-y-4 w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-slate-300 uppercase font-bold">
                {t(lang, "ai.14_key_ai_advantages_2")}
              </span>
              <h2 className="text-xl font-black text-white mt-1">
                {t(lang, "ai.14_strategic_advantages_of")}
              </h2>
            </div>


            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-xs font-mono opacity-50 pointer-events-none">
              <span className="px-3 py-1 rounded-lg transition bg-slate-200 text-slate-950 font-bold">
                {t(lang, "ai.continued")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredAdvantages.slice(8, 16).map((adv) => <div
    key={adv.id}
    className="glass-panel p-3 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition group"
  >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[9px] font-mono font-bold text-slate-300 bg-slate-600/10 px-2 py-0.5 rounded-lg border border-slate-600/30">
                    ADV-{adv.id.toString().padStart(2, "0")}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>

                <h3 className="text-xs font-bold text-white mb-0.5 group-hover:text-slate-200 transition-colors line-clamp-2">
                  {adv.title}
                </h3>

                <p className="text-[10px] text-slate-300 leading-snug font-sans line-clamp-3">
                  {adv.desc}
                </p>
              </div>)}
          </div>
        </section>}


      <section className="glass-panel p-6 sm:p-8 rounded-lg border border-slate-600/30 space-y-6 w-full">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-mono text-slate-300 uppercase font-bold">
            {t(lang, "ai.implementation_roadmap")}
          </span>
          <h2 className="text-xl font-black text-white">
            {t(lang, "ai.4_step_ai_implementation")}
          </h2>
        </div>


        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {withText(lang, "content.steps", AI_IMPLEMENTATION_STEPS, "stepNumber").map((step) => <button
    key={step.stepNumber}
    aria-pressed={activeStep === step.stepNumber}
    onClick={() => setActiveStep(step.stepNumber)}
    className={`p-3 rounded-lg border transition text-right cursor-pointer ${activeStep === step.stepNumber ? "bg-slate-600/20 border-slate-300 text-slate-100 shadow-[0_0_15px_rgba(255,255,255,0.3)]" : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white"}`}
  >
              <span className="block text-[10px] font-mono text-slate-300 font-bold">
                STEP 0{step.stepNumber}
              </span>
              <span className="block text-xs font-bold text-white mt-0.5">
                {step.title}
              </span>
            </button>)}
        </div>


        {withText(lang, "content.steps", AI_IMPLEMENTATION_STEPS, "stepNumber").filter((s) => s.stepNumber === activeStep).map((step) => <div key={step.stepNumber} className="bg-slate-950/80 p-6 rounded-lg border border-slate-600/20 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-600/20 border border-slate-300 text-slate-200 font-mono font-bold text-base flex items-center justify-center shrink-0">
                0{step.stepNumber}
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-200">
                  {step.desc}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              {step.subItems.map((sub, idx) => <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>{sub}</span>
                </div>)}
            </div>
          </div>)}
      </section>

    </SlideCarousel>;
};
export {
  AiSolutionsView
};
