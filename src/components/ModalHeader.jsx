import { IconArt } from "./IconArt";
import { t } from "../lib/lang";

const CloseButton = ({ onClose, lang, label = "proposal.close" }) => <button type="button" aria-label={t(lang, label)} title={t(lang, label)} onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shrink-0">
    <IconArt name="close" size="md" still />
  </button>;

const ModalHeader =({ icon, title, subtitle, onClose, lang }) => <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-600/20 mb-5 shrink-0">
    <div className="flex items-center gap-2">
      <div className="icon-tile p-2">
        <IconArt name={icon} size="md" />
      </div>
      <div>
        <h2 className="text-base font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </div>
    <CloseButton onClose={onClose} lang={lang} />
  </div>;

export { CloseButton, ModalHeader };
