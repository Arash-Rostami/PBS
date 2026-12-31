import { t } from "../../lib/lang";
import { RobotArt } from "./HomeArt";
import { CtaBand } from "../CtaBand";
import { IconArt } from "../IconArt";

const ROLE_ICONS = ["projects", "network", "users", "ai-solutions", "code", "bpm-solutions", "trend", "database", "call", "partnership"];

function HomeTeam({ lang, setCurrentTab, onOpenProposalModal }) {
  return <section className="w-full space-y-4">
      <div className="glass-panel p-6 rounded-lg border border-slate-800 space-y-5">
        <h2 className="text-xl font-black text-white text-center">{t(lang, "about.teamTitle")}</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {t(lang, "about.team").map((member, index) => <li key={member.name} className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-500 hover:-translate-y-1 transition text-center space-y-2">
              <span aria-hidden="true" className="icon-tile mx-auto w-11 h-11"><IconArt name={ROLE_ICONS[index]} size="lg" /></span>
              <h3 className="text-xs font-bold text-white">{member.name}</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">{member.role}</p>
            </li>)}
        </ul>
      </div>

      <CtaBand lang={lang} setCurrentTab={setCurrentTab} onOpenProposalModal={onOpenProposalModal}>
        <RobotArt className="w-20 h-20 shrink-0 text-slate-200" />
      </CtaBand>
    </section>;
}

export { HomeTeam };
