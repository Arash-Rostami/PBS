import { useState, useEffect } from "react";
import { t } from "../lib/lang";
import { Calendar, Clock } from "lucide-react";
const SystemClock = ({ lang, theme }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setNow( new Date());
    }, 1e3);
    return () => clearInterval(timer);
  }, []);
  const locale = t(lang, "clock.locale");
  const formattedDate = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  }).format(now);
  const formattedTime = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(now);
  const fullTitle = `${new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeStyle: "medium"
  }).format(now)}`;
  return <div
    dir="ltr"
    title={fullTitle}
    className={`flex items-center gap-2 px-2 sm:px-2.5 py-1 rounded-lg border text-[11px] font-mono tabular-nums transition-colors select-none shrink-0 ${theme === "light" ? "bg-white/90 border-slate-300 text-slate-800 shadow-xs" : "bg-slate-950/70 border-slate-700/80 text-slate-200"}`}
  >
      <div className="hidden sm:flex items-center gap-1.5">
        <Calendar className={`w-3 h-3 shrink-0 ${theme === "light" ? "text-slate-600" : "text-slate-400"}`} />
        <span dir={t(lang, "clock.dir")} className="whitespace-nowrap">{formattedDate}</span>
      </div>

      <span
    aria-hidden="true"
    className={`hidden sm:inline opacity-40 ${theme === "light" ? "text-slate-500" : "text-slate-500"}`}
  >
        |
      </span>

      <div className="flex items-center gap-1.5 font-bold">
        <Clock className={`w-3 h-3 shrink-0 ${theme === "light" ? "text-slate-700" : "text-slate-300"}`} />
        <span className="whitespace-nowrap tracking-wide">
          {formattedTime}
        </span>
      </div>
    </div>;
};
export {
  SystemClock
};
