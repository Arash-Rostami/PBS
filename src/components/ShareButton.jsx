import { useState } from "react";
import { IconArt } from "./IconArt";
import { t } from "../lib/lang";
import { viewMeta, viewUrl } from "../lib/views";
import { copyText } from "../lib/clipboard";
import { HOLD_WIDTH } from "../lib/ui";
import { notify } from "../lib/toast";

const ShareButton = ({ view, lang, className }) => {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const link = new URL(viewUrl(view), window.location.origin);
    const slide = new URLSearchParams(window.location.search).get("slide");
    if (Number(slide) > 1) link.searchParams.set("slide", slide);
    const url = link.href;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        return await navigator.share({ title: viewMeta(view, lang).title, url });
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }
    if (!await copyText(url)) return;
    setCopied(true);
    notify(t(lang, "header.link_copied"));
    setTimeout(() => setCopied(false), 2000);
  };
  const label = t(lang, copied ? "header.link_copied" : "header.share");
  return <button type="button" onClick={share} className={className} title={label} aria-label={label}>
      <IconArt name={copied ? "check" : "share"} size="xs" still className="opacity-85" />
      <span className={`hidden lg:inline-flex text-[11px] font-bold ${HOLD_WIDTH}`} data-alt={t(lang, copied ? "header.share" : "header.link_copied")} aria-live="polite">{label}</span>
    </button>;
};

export { ShareButton };
