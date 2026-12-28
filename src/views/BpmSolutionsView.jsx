import { t } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import { SlideHero } from "../components/SlideHero";
import { SystemsMap } from "../components/SystemsMap";
import { CheckPanel, StepCards } from "../components/Roadmap";
import { IconArt } from "../components/IconArt";
import { LayerPyramid } from "../components/LayerPyramid";
import { TabPanels } from "../components/IconTabs";
import { CARD_SHEEN, PRIMARY_BUTTON } from "../lib/ui";

const BENEFIT_ICONS = ["trend", "search", "smile", "zap"];
const ROADMAP_ICONS = ["compass", "search", "layers", "network", "users", "document", "refresh", "target", "trend"];

const BpmSolutionsView = ({
  lang,
  onOpenProposalModal
}) => {
  return <SlideCarousel>

      <div className="w-full space-y-4">
        <SlideHero icon="bpm-solutions" chip={t(lang, "bpm.persol_business_process_management")} title={t(lang, "bpm.streamline_automate_optimize_your")} body={t(lang, "bpm.our_bpm_bpms_solutions")}>
          <button type="button" onClick={onOpenProposalModal} className={PRIMARY_BUTTON}>
            <IconArt name="send" still className="text-slate-950" />
            <span>{t(lang, "bpm.request_bpm_deployment")}</span>
          </button>
        </SlideHero>

        <h2 className="text-base font-bold text-white text-center">{t(lang, "bpm.benefitsTitle")}</h2>
        <p className="text-xs text-slate-400 text-center">{t(lang, "bpm.benefitsIntro")}</p>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {t(lang, "bpm.benefits").map((benefit, index) => <li key={benefit} className={`art-step glass-panel p-5 rounded-lg border border-slate-700 flex flex-col items-center gap-3 text-center ${CARD_SHEEN}`} style={{ animationDelay: `${index * 0.2}s` }}>
              <IconArt name={BENEFIT_ICONS[index]} size="xl" />
              <span className="text-xs font-bold text-white leading-relaxed">{benefit}</span>
            </li>)}
        </ul>
      </div>


      <SystemsMap lang={lang} />


      <section className="w-full space-y-4">
        <h2 className="text-xl font-black text-white text-center">{t(lang, "bpm.whyTitle")}</h2>
        <LayerPyramid layers={t(lang, "bpm.layers")} points={t(lang, "bpm.why")} />
      </section>


      <section className="w-full space-y-4">
        <TabPanels tabs={[
    { id: "steps", art: "compass", label: t(lang, "tabs.steps"), content: <StepCards lang={lang} title={t(lang, "bpm.roadmapTitle")} steps={t(lang, "bpm.roadmap")} icons={ROADMAP_ICONS} /> },
    { id: "service", art: "check-square", label: t(lang, "tabs.service"), content: <CheckPanel title={t(lang, "bpm.featuresTitle")} intro={t(lang, "bpm.featuresIntro")} items={t(lang, "bpm.features")} icons={["users", "network", "document", "partnership", "target", "refresh", "filter", "layers"]} /> }
  ]} />
      </section>

    </SlideCarousel>;
};
export {
  BpmSolutionsView
};
