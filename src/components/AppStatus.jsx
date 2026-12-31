import { useEffect, useState } from "react";
import { t } from "../lib/lang";
import { notify } from "../lib/toast";
import { SMALL_BUTTON } from "../lib/ui";
import { IconArt } from "./IconArt";

const CHECK_MS = 15 * 60000;

const build = async () => {
  const res = await fetch("/", { cache: "no-store" });
  return res.ok ? [...new Set((await res.text()).match(/\/_next\/static\/[^"'\\\s]+\.js/g))].sort().join() : "";
};

const AppStatus = ({ lang, theme }) => {
  const [updated, setUpdated] = useState(false);
  useEffect(() => {
    const report = (e) => notify(t(lang, `toast.${e.type}`));
    window.addEventListener("online", report);
    window.addEventListener("offline", report);
    return () => {
      window.removeEventListener("online", report);
      window.removeEventListener("offline", report);
    };
  }, [lang]);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    let first = "";
    let checkedAt = 0;
    const check = async () => {
      if (document.hidden || Date.now() - checkedAt < 60000) return;
      checkedAt = Date.now();
      const current = await build().catch(() => "");
      if (!first) first = current;
      else if (current && current !== first) setUpdated(true);
    };
    check();
    const timer = setInterval(check, CHECK_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  if (!updated) return null;
  return <div role="status" className={`fixed bottom-16 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-[70] flex items-center gap-3 whitespace-nowrap rounded-lg border p-2 ps-3 text-xs shadow-2xl animate-fadeIn ${theme === "light" ? "bg-white border-slate-300 text-slate-800" : "bg-slate-950 border-slate-700 text-slate-200"}`}>
      <span>{t(lang, "app.update_ready")}</span>
      <button type="button" onClick={() => window.location.reload()} className={SMALL_BUTTON}>{t(lang, "app.update_now")}</button>
      <button type="button" onClick={() => setUpdated(false)} aria-label={t(lang, "app.update_later")} className="p-1 cursor-pointer">
        <IconArt name="close" size="xs" still />
      </button>
    </div>;
};

export { AppStatus };
