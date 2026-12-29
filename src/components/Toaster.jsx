import { useEffect, useState } from "react";
import { IconArt } from "./IconArt";
import { TOAST_EVENT } from "../lib/toast";

const Toaster = () => {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    let timer;
    const show = (e) => {
      clearTimeout(timer);
      setToast({ text: e.detail, at: Date.now() });
      timer = setTimeout(() => setToast(null), 2600);
    };
    window.addEventListener(TOAST_EVENT, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(TOAST_EVENT, show);
    };
  }, []);
  return <div aria-live="polite" className="fixed bottom-16 end-4 z-[70] pointer-events-none">
      {toast && <div key={toast.at} className="os-packet-in relative overflow-hidden flex items-center gap-3 min-w-60 max-w-[calc(100vw-2rem)] p-2.5 pe-5 rounded-lg border border-slate-600/40 glass-panel shadow-xl">
          <span className="size-8 shrink-0 rounded-lg bg-slate-200 text-slate-950 flex items-center justify-center"><IconArt name="check-circle" size="xs" still /></span>
          <p className="text-xs font-bold text-slate-100">{toast.text}</p>
          <span aria-hidden="true" className="toast-time absolute bottom-0 inset-x-0 h-[3px] origin-left rtl:origin-right" />
        </div>}
    </div>;
};

export { Toaster };
