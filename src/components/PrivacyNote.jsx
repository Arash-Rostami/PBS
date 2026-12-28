import { t } from "../lib/lang";
import { IconArt } from "./IconArt";

function PrivacyNote({ lang, note = "note" }) {
  return <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
      <IconArt name="lock" size="xs" still />
      <span>{t(lang, `privacy.${note}`)}</span>
    </p>;
}

export { PrivacyNote };
