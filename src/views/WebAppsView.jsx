import { t, toLocalizedDigits } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import { ProductCards } from "../components/ProductCards";
import { FeatureTicker } from "../components/FeatureTicker";
import { TabPanels } from "../components/IconTabs";
import { StepArt } from "../components/StepArt";
import { SlideHero } from "../components/SlideHero";
import { PainToGain } from "../components/PainToGain";
import { AppShowcase } from "../components/AppShowcase";
import { IntegrationFlow } from "../components/IntegrationFlow";
import { CtaBand } from "../components/CtaBand";
import { IconArt } from "../components/IconArt";
import { CARD_SCAN, PRIMARY_BUTTON } from "../lib/ui";

const TYPE_ICONS = { lock: "lock", permissions: "users", sso: "key", signing: "fingerprint", history: "clock", login: "login" };
const STACK_ICONS = ["globe", "server", "sparkles", "lock"];
const PAIN_ICONS = ["spreadsheet", "refresh", "zap"];
const GAIN_ICONS = ["target", "key", "palette", "zap", "trend", "shield", "pie", "call", "check-square"];
const EDGE_ICONS = ["bot", "document", "code", "key", "lock", "smartphone", "radio", "zap", "network", "building", "grid", "book", "download", "palette"];

const WebAppsView = ({
  lang,
  onOpenProposalModal,
  setCurrentTab
}) => {
  return <SlideCarousel>
      

      <div className="w-full space-y-4">
        <SlideHero icon="web-apps" chip={t(lang, "webapps.chip")} title={t(lang, "webapps.title")} body={t(lang, "webapps.body")}>
          <button type="button" onClick={onOpenProposalModal} className={PRIMARY_BUTTON}>
            <IconArt name="send" still className="text-slate-950" />
            <span>{t(lang, "webapps.order")}</span>
          </button>
        </SlideHero>

        <ProductCards lang={lang} />
      </div>


      <div className="w-full space-y-4">
        <AppShowcase lang={lang} />
        <FeatureTicker title={t(lang, "webapps.edgeTitle")} items={t(lang, "webapps.edge")} icons={EDGE_ICONS} />
      </div>


      <PainToGain
        questionsTitle={t(lang, "webapps.questionsTitle")}
        questions={t(lang, "webapps.questions")}
        painIcons={PAIN_ICONS}
        gainsTitle={t(lang, "webapps.benefitsTitle")}
        gains={t(lang, "webapps.benefits").map((text) => ({ text }))}
        gainIcons={GAIN_ICONS}
      />


      <section className="w-full space-y-5">
        <h2 className="text-xl sm:text-2xl font-black text-white text-center">{t(lang, "webapps.stepsTitle")}</h2>
        <ol className="stage-cards grid grid-cols-2 lg:grid-cols-4 gap-4">
          {t(lang, "webapps.steps").map((step, index) => <li key={step.title} className={`glass-panel p-5 rounded-lg border border-slate-700 space-y-3 art-step text-center ${CARD_SCAN}`} style={{ animationDelay: `${index * 0.25}s` }}>
              <StepArt step={index} className="w-full h-28" />
              <div className="flex items-center justify-center gap-2">
                <span className="icon-tile w-7 h-7 font-mono text-xs font-black">{toLocalizedDigits(index + 1, lang)}</span>
                <h3 className="text-sm font-bold text-white">{step.title}</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
            </li>)}
        </ol>
      </section>


      <IntegrationFlow lang={lang} />


      <section className="w-full space-y-4">
        <TabPanels tabs={[
    { id: "stack", art: "code", label: t(lang, "tabs.stack"), content: <div className="glass-panel p-5 rounded-lg border border-slate-800 space-y-3">
          <h2 className="text-base font-black text-white text-center">{t(lang, "webapps.stack_title")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {t(lang, "webapps.stack").map((group, index) => <div key={group.title} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-slate-500 transition space-y-2.5">
                <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
                  <div className="icon-tile p-1.5"><IconArt name={STACK_ICONS[index]} /></div>
                  <span>{group.title}</span>
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {group.items.map((item) => <li key={item} className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px] font-mono text-slate-300 hover:text-white hover:border-slate-300 hover:-translate-y-0.5 transition">
                      <bdi>{item}</bdi>
                    </li>)}
                </ul>
              </div>)}
          </div>
        </div> },
    { id: "types", art: "shield", label: t(lang, "tabs.types"), content: <div className="stage-cards grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
          {Object.entries(TYPE_ICONS).map(([id, icon]) => <div key={id} className="glass-panel p-4 rounded-lg border border-slate-800 hover:border-slate-600 transition flex items-center gap-3 group">
              <div className="icon-tile p-2 shrink-0 group-hover:scale-110 transition-transform"><IconArt name={icon} size="lg" /></div>
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-white">{t(lang, `webapps.types.${id}.title`)}</h2>
                <p className="text-xs text-slate-400 leading-relaxed">{t(lang, `webapps.types.${id}.body`)}</p>
              </div>
            </div>)}
        </div> }
  ]} />

        <CtaBand lang={lang} setCurrentTab={setCurrentTab} onOpenProposalModal={onOpenProposalModal} />
      </section>

    </SlideCarousel>;
};
export {
  WebAppsView
};
