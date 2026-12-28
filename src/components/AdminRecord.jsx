import { useState } from "react";
import { IconArt } from "./IconArt";
import { t, toLocalizedDigits } from "../lib/lang";
import { FIELDS } from "../lib/adminRecords";
import { CopyButton } from "./CopyButton";
import { HOLD_WIDTH } from "../lib/ui";

const WIDE = ["details", "message", "reply"];
const LINKS = { email: "mailto:", phone: "tel:" };
const ACTION = "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer";
const IDLE = "border-slate-700 bg-slate-900 text-slate-200 hover:text-white";

const AdminRecord = ({ record: { raw, view }, lang, isNew, onHandle, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const badge = view.form || view.source;

  return <article className={`rounded-lg border p-4 space-y-3 transition-colors bg-slate-950/70 ${isNew ? "border-slate-300" : "border-slate-700 hover:border-slate-500"} ${raw.handled ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-2.5 text-base">
          {isNew && <span className="px-2 py-0.5 rounded-lg border border-slate-300 text-slate-100 text-xs font-bold">{t(lang, "admin.new")}</span>}
          {badge && <span className="px-2.5 py-0.5 rounded-lg bg-slate-200 text-slate-950 text-xs font-bold">{badge}</span>}
          {view.name && <span className="font-bold text-white">{view.name}</span>}
          {view.company && <span className="text-sm text-slate-300">{view.company}</span>}
        </div>
        <span className="text-xs text-slate-400">#{toLocalizedDigits(raw.id, lang)} · {view.created_at}</span>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
        {FIELDS.filter((column) => view[column]).map((column) => <div key={column} className={WIDE.includes(column) ? "col-span-full" : "min-w-0"}>
            <dt className="text-xs text-slate-400 mb-0.5">{t(lang, `admin.columns.${column}`)}</dt>
            <dd dir={LINKS[column] ? undefined : "auto"} className="text-sm text-white leading-7 whitespace-pre-wrap break-words text-start">
              {LINKS[column] ? <span className="inline-flex items-center gap-2" dir="ltr">
                  <a href={`${LINKS[column]}${view[column]}`} className="underline decoration-slate-600 underline-offset-4 hover:decoration-white break-all">{view[column]}</a>
                  <CopyButton value={view[column]} lang={lang} />
                </span> : view[column]}
            </dd>
          </div>)}
      </dl>
      <div className="flex justify-end gap-2">
        {"handled" in raw && <button type="button" aria-pressed={Boolean(raw.handled)} onClick={onHandle} className={`${ACTION} ${raw.handled ? "bg-slate-200 border-slate-300 text-slate-950 font-bold" : IDLE}`}>
            <IconArt name="check" size="xs" still />
            {t(lang, "admin.handled")}
          </button>}
        <button type="button" onClick={() => confirming ? onDelete() : setConfirming(true)} onBlur={() => setConfirming(false)} className={`${ACTION} ${confirming ? "border-red-600 bg-red-600 text-red-50 font-bold" : IDLE}`}>
          <IconArt name="trash" size="xs" still />
          <span className={`inline-flex ${HOLD_WIDTH}`} data-alt={t(lang, confirming ? "admin.delete" : "admin.confirm_delete")}>{t(lang, confirming ? "admin.confirm_delete" : "admin.delete")}</span>
        </button>
      </div>
    </article>;
};

export { AdminRecord };
