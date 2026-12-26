import { useState } from "react";
import { t } from "../lib/lang";
import { Fingerprint, ShieldCheck, Radio, CheckCircle2 } from "lucide-react";
import { useSecure } from "./ClientOnly";
const BiometricSecurityBadge = ({ lang }) => {
  const secure = useSecure();
  const [isScanning, setIsScanning] = useState(false);
  const [verified, setVerified] = useState(true);
  const handleReScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setVerified(true);
    }, 1500);
  };
  return <div className="glass-panel p-2.5 sm:p-3 rounded-lg border border-slate-700 relative overflow-hidden group">

      {isScanning && <div className="absolute inset-0 bg-slate-400/10 pointer-events-none animate-pulse" />}

      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">

          <button
    onClick={handleReScan}
    title={t(lang, "badge.rescan")}
    className="relative p-2 rounded-lg bg-slate-900/90 border border-slate-600 text-slate-200 hover:border-slate-400 hover:shadow-[0_0_15px_rgba(226,232,240,0.3)] transition cursor-pointer shrink-0"
  >
            <Fingerprint className={`w-5 h-5 ${isScanning ? "animate-bounce text-white" : "text-slate-200"}`} />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-slate-300 animate-ping" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono tracking-wider text-slate-200 uppercase font-semibold">
                {t(lang, "badge.title")}
              </span>
              {secure && <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                <ShieldCheck className="w-3 h-3 text-slate-300" />
                256-BIT SSL
              </span>}
            </div>
            
            <p className="text-[11px] text-slate-300 mt-0.5 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3 h-3 text-slate-300 shrink-0" />
              <span className="sm:truncate">{t(lang, secure ? "badge.verified" : "badge.session")}</span>
            </p>
          </div>
        </div>


        <div className="hidden sm:flex items-center gap-2 text-right dir-ltr font-mono text-[10px] text-slate-400 bg-slate-950/60 px-2.5 py-1 rounded-lg border border-slate-800 shrink-0">
          <div className="flex flex-col items-end">
            <span className="text-slate-300 font-bold flex items-center gap-1">
              <Radio className="w-3 h-3 animate-pulse text-slate-300" />
              {t(lang, "badge.link")}
            </span>
            <span dir="ltr" className="text-slate-400 text-[9px]">{secure ? "HTTPS / TLS" : "HTTP"}</span>
          </div>
        </div>
      </div>
    </div>;
};
export {
  BiometricSecurityBadge
};
