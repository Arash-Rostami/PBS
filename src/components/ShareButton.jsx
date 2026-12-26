import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { t } from "../lib/lang";
import { viewMeta, viewUrl } from "../lib/views";
import { copyText } from "../lib/clipboard";
import { HOLD_WIDTH } from "../lib/ui";

const ShareButton = ({ view, lang, className }) => {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = new URL(viewUrl(view), window.location.origin).href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        return await navigator.share({ title: viewMeta(view, lang).title, url });
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }
    if (!await copyText(url)) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const Icon = copied ? Check : Share2;
  const label = t(lang, copied ? "header.link_copied" : "header.share");
  return <button type="button" onClick={share} className={className} title={label} aria-label={label}>
      <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" />
      <span className={`hidden lg:inline-flex text-[11px] font-bold ${HOLD_WIDTH}`} data-alt={t(lang, copied ? "header.share" : "header.link_copied")} aria-live="polite">{label}</span>
    </button>;
};

export { ShareButton };
