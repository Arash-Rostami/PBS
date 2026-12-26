import { X } from "lucide-react";
import { t } from "../lib/lang";

const CloseButton = ({ onClose, lang, label = "proposal.close" }) => <button type="button" aria-label={t(lang, label)} title={t(lang, label)} onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shrink-0">
    <X className="w-5 h-5" />
  </button>;

const ModalHeader =({ Icon, title, subtitle, onClose, lang }) => <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-600/20 mb-5 shrink-0">
    <div className="flex items-center gap-2">
      <div className="p-2 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-600/40">
        <Icon className="w-5 h-5 text-slate-300" />
      </div>
      <div>
        <h2 className="text-base font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>
    </div>
    <CloseButton onClose={onClose} lang={lang} />
  </div>;

export { CloseButton, ModalHeader };
