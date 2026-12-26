import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { t } from "../lib/lang";
import { copyText } from "../lib/clipboard";

const CopyButton = ({ value, lang }) => {
  const [copied, setCopied] = useState("");
  const copy = async () => await copyText(value) && setCopied(value);

  return <button type="button" onClick={copy} aria-label={t(lang, "admin.copy")} title={t(lang, "admin.copy")} className="inline-flex align-middle p-[5px] -m-[5px] rounded-lg text-slate-400 hover:text-white cursor-pointer">
      {copied === value ? <Check className="w-3.5 h-3.5 os-packet-in" /> : <Copy className="w-3.5 h-3.5" />}
      <span role="status" className="sr-only">{copied === value ? t(lang, "a11y.copied") : ""}</span>
    </button>;
};

export { CopyButton };
