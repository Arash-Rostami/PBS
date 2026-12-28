import { IconArt } from "../IconArt";
import { CheckItem } from "../CheckItem";
import { pickLang, t, withText } from "../../lib/lang";
import { MAIN_SERVICES } from "../../data/persolContent";

function HomeServices({ lang, setCurrentTab, onOpenProposalModal }) {
  const arrow = pickLang(lang, "arrow-up-left", "arrow-up-right");
  return <section className="w-full space-y-5">
      <h2 className="text-xl sm:text-2xl font-black text-white text-center">{t(lang, "home.services_along_digital_transformation")}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {withText(lang, "content.services", MAIN_SERVICES).map((service) => {
    return <div key={service.id} className="glass-panel p-5 rounded-lg border border-slate-600/25 hover:border-slate-300/60 transition flex flex-col gap-3 group">
              <div className="icon-tile p-2 w-fit group-hover:border-slate-300 transition-colors">
                <IconArt name={service.id} size="xl" />
              </div>
              <h3 className="text-base font-bold text-white">{service.title}</h3>
              <p className="text-xs font-bold text-slate-300 leading-relaxed">{service.subtitle}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{service.shortDesc}</p>
              <ul className="space-y-1.5">
                {service.highlights.map((item) => <CheckItem key={item}>{item}</CheckItem>)}
              </ul>
              <div className="pt-3 mt-auto border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => setCurrentTab(service.tabKey)} aria-label={`${t(lang, "home.view_full_service_specs")}: ${service.title}`} className="text-xs font-bold text-slate-200 flex items-center gap-1 py-1 cursor-pointer">
                  <span>{t(lang, "home.details")}</span>
                  <IconArt name={arrow} still className="text-slate-300" />
                </button>
                <button type="button" onClick={onOpenProposalModal} className="text-xs py-1.5 px-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 font-semibold cursor-pointer">
                  {t(lang, "home.get_proposal")}
                </button>
              </div>
            </div>;
  })}
      </div>
    </section>;
}

export { HomeServices };
