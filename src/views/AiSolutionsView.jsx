import { useState } from "react";
import { t, toLocalizedDigits, withText } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import { SlideHero } from "../components/SlideHero";
import { ProductCards } from "../components/ProductCards";
import { PainToGain } from "../components/PainToGain";
import { FeatureTicker } from "../components/FeatureTicker";
import { Panels, TabPanels } from "../components/IconTabs";
import { StepArt } from "../components/StepArt";
import { RobotArt } from "../components/home/HomeArt";
import { IconArt } from "../components/IconArt";
import { CardLine } from "../components/CardLine";
import { CheckItem } from "../components/CheckItem";
import { CARD_SHEEN, PRIMARY_BUTTON, SECONDARY_BUTTON } from "../lib/ui";
import {
  AI_AGENT_BENEFITS,
  AI_ADVANTAGES_14,
  AI_IMPLEMENTATION_STEPS
} from "../data/persolContent";

const PAIN_ICONS = ["target", "trend", "send", "call", "search", "database"];
const GAIN_ICONS = ["clock", "smile", "trend-down", "zap"];
const GROUPS = { speed: "zap", cost: "trend", quality: "target", security: "shield" };
const TECH_ICONS = ["network", "bot","search", "document", "code", "server", "database", "code", "zap", "key", "network"];

const AiSolutionsView = ({
  lang,
  onOpenAiPortal,
  onOpenProposalModal
}) => {
  const [activeStep, setActiveStep] = useState(1);
  const advantages = withText(lang, "content.advantages", AI_ADVANTAGES_14);
  const steps = withText(lang, "content.steps", AI_IMPLEMENTATION_STEPS, "stepNumber");
  return <SlideCarousel>

      <div className="w-full space-y-4">
        <SlideHero icon="ai-solutions" chip={t(lang, "ai.persol_enterprise_ai_agents")} title={t(lang, "ai.experience_smarter_decision_making")} body={t(lang, "ai.our_ai_solutions_go")}>
          <button type="button" onClick={onOpenAiPortal} className={PRIMARY_BUTTON}>
            <IconArt name="bot" still className="text-slate-950" />
            <span>{t(lang, "ai.test_live_ai_agent")}</span>
          </button>
          <button type="button" onClick={onOpenProposalModal} className={SECONDARY_BUTTON}>
            <IconArt name="send" still className="text-slate-300" />
            <span>{t(lang, "ai.request_agent_deployment")}</span>
          </button>
        </SlideHero>
        <ProductCards lang={lang} prefix="ai" onRequest={onOpenProposalModal} />
      </div>


      <PainToGain
        questionsTitle={t(lang, "ai.questionsTitle")}
        questions={t(lang, "ai.questions")}
        painIcons={PAIN_ICONS}
        gainsTitle={t(lang, "ai.primary_benefits_of_enterprise")}
        gains={withText(lang, "content.benefits", AI_AGENT_BENEFITS).map(({ title, desc }) => ({ title, text: desc }))}
        gainIcons={GAIN_ICONS}
      />


      <section className="w-full">
        <TabPanels tabs={[
    { id: "offers", art: "bot", label: t(lang, "tabs.offers"), content: <>
        <h2 className="text-base font-bold text-white text-center">{t(lang, "ai.typesTitle")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {t(lang, "ai.types").map((type, index) => <div key={type.id} className={`art-step glass-panel p-4 rounded-lg border border-slate-700 space-y-2 ${CARD_SHEEN}`} style={{ animationDelay: `${index * 0.2}s` }}>
              <CardLine />
              <div className="flex items-center gap-3">
                {type.id === "agent" ? <RobotArt className="h-14 w-14 shrink-0" /> : <IconArt name={type.id === "automation" ? "network" : "bot"} className="h-14 w-14" />}
                <div>
                  <h3 className="text-sm font-bold text-white">{type.name}</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{type.desc}</p>
                </div>
              </div>
              <ul className="space-y-1 pt-2 border-t border-slate-800">
                {type.points.map((point) => <CheckItem key={point}>{point}</CheckItem>)}
              </ul>
            </div>)}
        </div>

          </> },
    { id: "advantages", art: "zap", label: t(lang, "tabs.advantages"), content: <>
        <h2 className="text-base font-bold text-white text-center">{t(lang, "ai.advantagesTitle")}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(GROUPS).map(([category, icon]) => <div key={category} className="glass-panel p-3 rounded-lg border border-slate-700 hover:border-slate-400 transition space-y-2">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                <span className="icon-tile p-1"><IconArt name={icon} size="md" /></span>
                <h3 className="text-xs font-bold text-white">{t(lang, `ai.${category}`)}</h3>
              </div>
              <ul className="space-y-1.5">
                {advantages.filter((item) => item.category === category).map((item) => <li key={item.id} className="text-[11px] text-slate-400 leading-relaxed">
                    <b className="block text-slate-200">{item.title}</b>{item.desc}
                  </li>)}
              </ul>
            </div>)}
        </div>
          </> }
  ]} />
      </section>


      <section className="glass-panel p-5 sm:p-6 rounded-lg border border-slate-700 space-y-4 w-full">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-mono text-slate-300 uppercase font-bold">{t(lang, "ai.implementation_roadmap")}</span>
          <h2 className="text-xl font-black text-white">{t(lang, "ai.4_step_ai_implementation")}</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {steps.map((item, index) => <button type="button" key={item.stepNumber} aria-pressed={activeStep === item.stepNumber} onClick={() => setActiveStep(item.stepNumber)} className={`p-3 rounded-lg border transition text-center cursor-pointer hover:-translate-y-1 ${activeStep === item.stepNumber ? "border-slate-300 bg-[var(--theme-accent-soft)]" : "border-slate-800 hover:border-slate-500"}`}>
              <StepArt step={index} className="w-full h-20" />
              <span className="block text-xs font-bold text-white mt-1">{toLocalizedDigits(item.stepNumber, lang)}. {item.title}</span>
            </button>)}
        </div>

        <Panels items={steps.map((item) => ({ ...item, id: item.stepNumber }))} active={activeStep}>{(step) => <div className="h-full bg-slate-950/80 p-4 rounded-lg border border-slate-800 space-y-3">
          <p className="text-xs text-slate-200 text-center">{step.desc}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-slate-800">
            {step.subItems.map((sub) => <div key={sub} className="flex items-center gap-2 text-xs text-slate-300">
                <IconArt name="check-circle" size="xs" still />
                <span>{sub}</span>
              </div>)}
          </div>
        </div>}</Panels>

        <FeatureTicker title={t(lang, "ai.techTitle")} items={t(lang, "ai.tech")} icons={TECH_ICONS} />
      </section>

    </SlideCarousel>;
};
export {
  AiSolutionsView
};
