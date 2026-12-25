import { useState } from "react";
import { X, Download, CheckCircle2, Mail } from "lucide-react";
import { t } from "../lib/lang";
import { ModalFrame } from "./ModalFrame";

const CatalogModal = ({ isOpen, onClose, lang }) => {
  const [email, setEmail] = useState("");
  const [downloadSent, setDownloadSent] = useState(false);
  const [error, setError] = useState("");
  const handleDownload = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setError("");
    try {
      const res = await fetch("/api/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t(lang, "catalog.send_failed"));
        return;
      }
      setDownloadSent(true);
    } catch {
      setError(t(lang, "catalog.send_failed"));
    }
  };
  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={onClose}
      panelClassName="w-full max-w-md glass-panel p-6 rounded-lg border border-slate-600/40 shadow-[0_0_50px_rgba(255,255,255,0.25)] relative overflow-hidden text-xs"
    >
      <div className="flex items-center justify-between pb-3 border-b border-slate-600/20 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-slate-600/20 text-slate-200 border border-slate-600/40">
            <Download className="w-5 h-5 text-slate-300" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              {t(lang, "catalog.title")}
            </h3>
            <p className="text-[11px] text-slate-400">
              {t(lang, "catalog.subtitle")}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
      {downloadSent ? (
        <div className="text-center py-6 space-y-3 os-packet-in">
          <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto animate-bounce" />
          <h4 className="text-sm font-bold text-white">
            {t(lang, "catalog.ready_title")}
          </h4>
          <p className="text-slate-300 text-[11px]">
            {t(lang, "catalog.ready_body")}
          </p>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              alert(t(lang, "catalog.downloading"));
            }}
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg bg-slate-200 text-slate-950 font-bold hover:bg-white transition-all cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)]"
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>{t(lang, "catalog.download_direct")}</span>
          </a>
        </div>
      ) : (
        <form onSubmit={handleDownload} className="space-y-4">
          <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 leading-relaxed hover-electric-vibrate text-slate-300 text-[11px]">
            {t(lang, "catalog.body")}
          </div>
          <div>
            <label className="block text-slate-300 mb-1 font-medium">{t(lang, "catalog.email_label")}</label>
            <div className="relative">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full py-2.5 px-3 pr-9 rounded-lg bg-slate-950 text-white border border-slate-800 focus:border-slate-300 focus:outline-none"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
          {error ? <p className="text-slate-300 text-[11px]">{error}</p> : null}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-slate-200 hover:bg-white text-slate-950 font-bold flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(255,255,255,0.3)]"
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>{t(lang, "catalog.submit")}</span>
          </button>
        </form>
      )}
    </ModalFrame>
  );
};

export { CatalogModal };
