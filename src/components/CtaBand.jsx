import { IconArt } from "./IconArt";
import { t } from "../lib/lang";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "../lib/ui";

function CtaButtons({ lang, setCurrentTab, onOpenProposalModal }) {
  return <>
      <button type="button" onClick={onOpenProposalModal} className={PRIMARY_BUTTON}>
        <IconArt name="send" size="md" />
        <span>{t(lang, "home.get_proposal")}</span>
      </button>
      <button type="button" onClick={() => setCurrentTab("contact")} className={SECONDARY_BUTTON}>
        <IconArt name="call" size="md" />
        <span>{t(lang, "content.nav.contact.label")}</span>
      </button>
    </>;
}

function CtaBand({ lang, setCurrentTab, onOpenProposalModal, children }) {
  return <div className="glass-panel p-6 rounded-lg border border-slate-600/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {children}
        <div className="space-y-1">
          <h2 className="text-base font-bold text-white">{t(lang, "home.cta_title")}</h2>
          <p className="text-xs text-slate-400">{t(lang, "home.cta_body")}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
        <CtaButtons lang={lang} setCurrentTab={setCurrentTab} onOpenProposalModal={onOpenProposalModal} />
      </div>
    </div>;
}

export { CtaBand, CtaButtons };
