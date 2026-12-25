import { Info, Send } from "lucide-react";
import { pickLang, t, withText } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import { CORE_VALUES } from "../data/persolContent";
const AboutView = ({ lang, onOpenProposalModal }) => {
  return <SlideCarousel>
      

      <div className="glass-panel p-6 sm:p-10 rounded-xl border border-slate-600/30 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-600/15 text-slate-200 text-xs font-mono border border-slate-300/30">
          <Info className="w-4 h-4 text-slate-300" />
          <span>{t(lang, "about.chip")}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
          {t(lang, "about.title")}
        </h1>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed hover-electric-vibrate max-w-3xl font-sans">
          {t(lang, "about.body")}
        </p>

        <div className="pt-2">
          <button
    onClick={onOpenProposalModal}
    className="py-2.5 px-5 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.3)] cursor-pointer"
  >
            <Send className="w-3.5 h-3.5 text-slate-950" />
            <span>{t(lang, "about.proposal")}</span>
          </button>
        </div>
      </div>


      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">
          {t(lang, "about.values_title")}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {withText(lang, "content.values", CORE_VALUES).map((val) => <div key={val.id} className="glass-panel p-5 rounded-xl border border-slate-600/20 space-y-2">
              <h4 className="text-sm font-bold text-slate-200">
                {val.title}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate font-sans">
                {val.desc}
              </p>
            </div>)}
        </div>
      </div>

    </SlideCarousel>;
};
export {
  AboutView
};
