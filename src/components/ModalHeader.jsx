import { IconArt } from "./IconArt";
import { t } from "../lib/lang";

const HeaderButton = ({ icon, label, onClick }) => <button type="button" aria-label={label} title={label} onClick={onClick} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shrink-0">
    <IconArt name={icon} size="md" still />
  </button>;

const CloseButton = ({ onClose, lang, label = "proposal.close" }) => <HeaderButton icon="close" label={t(lang, label)} onClick={onClose} />;

const ModalHeader =({ icon, title, subtitle, onClose, lang, children }) => <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-600/20 mb-5 shrink-0">
    <div className="flex items-center gap-2">
      <div className="icon-tile p-2">
        <IconArt name={icon} size="md" />
      </div>
      <div>
        <h2 className="text-base font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </div>
    <div className="flex items-center gap-2">
      {children}
      <CloseButton onClose={onClose} lang={lang} />
    </div>
  </div>;

export { CloseButton, HeaderButton, ModalHeader };
