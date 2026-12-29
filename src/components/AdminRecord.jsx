import { useState } from "react";
import { IconArt } from "./IconArt";
import { t, toLocalizedDigits } from "../lib/lang";
import { FIELDS, PRIORITIES } from "../lib/adminRecords";
import { CopyButton } from "./CopyButton";
import { HOLD_WIDTH } from "../lib/ui";

const WIDE = ["details", "message", "reply"];
const LINKS = { email: "mailto:", phone: "tel:" };
const ACTION = "flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs cursor-pointer";
const IDLE = "border-slate-700 bg-slate-900 text-slate-200 hover:text-white";

const PRIORITY_MARK = ["border border-slate-700 text-slate-400", "invisible", "bg-red-600 text-red-50"];

const AdminRecord = ({ record: { raw, view }, lang, onRead, onPriority, onNote, onHandle, onDelete }) => {
  const isNew = !raw.is_read;
  const [confirming, setConfirming] = useState(false);
  const [draft, setDraft] = useState(null);
  const saveNote = async () => (await onNote(draft)) && setDraft(null);
  const badge = view.form || view.source;
  const title = [view.name, view.message, view.email, view.phone].find((text) => /[\p{L}\p{N}]/u.test(text || "")) || t(lang, "admin.untitled");

  return <article className={`rounded-lg border p-4 space-y-3 transition-colors bg-slate-950/70 ${isNew ? "border-slate-300" : "border-slate-700 hover:border-slate-500"} ${raw.handled ? "opacity-60" : ""}`}>
      <details className="group open:space-y-3" onToggle={(e) => e.currentTarget.open && isNew && onRead(true)}>
      <summary className="admin-row cursor-pointer list-none [&::-webkit-details-marker]:hidden group-open:pb-3 group-open:border-b border-slate-800">
        <IconArt name="chevron-down" size="xs" still className="-rotate-90 rtl:rotate-90 group-open:rotate-0 transition-transform" />
        <span className="truncate text-center px-2.5 py-0.5 rounded-lg bg-slate-200 text-slate-950 text-xs font-bold">{badge}</span>
        <span className="min-w-0 flex items-baseline gap-2">
          <span dir="auto" className="truncate text-sm font-bold text-white">{title}</span>
          <span className="truncate text-xs text-slate-300">{view.company || view.product}</span>
          {view.note && <IconArt name="document"size="xs" still className="shrink-0 self-center text-slate-300" />}
        </span>
        <span className={`${isNew ? "" : "invisible"} justify-self-center px-2 py-0.5 rounded-lg border border-slate-300 text-slate-100 text-xs font-bold`}>{t(lang, "admin.new")}</span>
        <span className={`${PRIORITY_MARK[raw.priority]} justify-self-center px-2 py-0.5 rounded-lg text-xs font-bold`}>{view.priority}</span>
        <span className="text-xs text-slate-400 tabular-nums">#{toLocalizedDigits(raw.id, lang)}</span>
        <span className="col-span-2 sm:col-span-1 text-xs text-slate-400 tabular-nums sm:text-end">{view.created_at}</span>
      </summary>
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
      {draft !== null ? <div className="space-y-2">
          <textarea autoFocus dir="auto" rows={3} maxLength={2000} aria-label={t(lang, "admin.columns.note")} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setDraft(null); } }} className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDraft(null)} className={`${ACTION} ${IDLE}`}>{t(lang, "admin.cancel")}</button>
            <button type="button" onClick={saveNote} className={`${ACTION} bg-slate-200 border-slate-300 text-slate-950 font-bold`}>{t(lang, "admin.save")}</button>
          </div>
        </div> : view.note && <div>
          <p className="text-xs text-slate-400 mb-0.5">{t(lang, "admin.columns.note")}</p>
          <p dir="auto" className="text-sm text-white leading-7 whitespace-pre-wrap break-words text-start">{view.note}</p>
        </div>}
      <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-800">
        <div role="group" aria-label={t(lang, "admin.columns.priority")} className="me-auto flex items-center gap-1.5">
          <span className="text-xs text-slate-400">{t(lang, "admin.columns.priority")}</span>
          {PRIORITIES.map((name, level) => <button key={name} type="button" aria-pressed={raw.priority === level} onClick={() => onPriority(level)} className={`${ACTION} ${raw.priority === level ? "bg-slate-200 border-slate-300 text-slate-950 font-bold" : IDLE}`}>
              {t(lang, `admin.priorities.${name}`)}
            </button>)}
        </div>
        <button type="button" onClick={() => setDraft(raw.note || "")} className={`${ACTION} ${IDLE}`}>
          <IconArt name="document" size="xs" still />
          {t(lang, raw.note ? "admin.edit_note" : "admin.add_note")}
        </button>
        <button type="button" onClick={() => onRead(isNew)} className={`${ACTION} ${IDLE}`}>
          <IconArt name={isNew ? "check-circle" : "mail"} size="xs" still />
          {t(lang, isNew ? "admin.mark_read" : "admin.mark_unread")}
        </button>
        {"handled" in raw && <button type="button" aria-pressed={Boolean(raw.handled)} onClick={onHandle} className={`${ACTION} ${raw.handled ? "bg-slate-200 border-slate-300 text-slate-950 font-bold" : IDLE}`}>
            <IconArt name="check" size="xs" still />
            {t(lang, "admin.handled")}
          </button>}
        <button type="button" onClick={() => confirming ? onDelete() : setConfirming(true)} onBlur={() => setConfirming(false)} className={`${ACTION} ${confirming ? "border-red-600 bg-red-600 text-red-50 font-bold" : IDLE}`}>
          <IconArt name="trash" size="xs" still />
          <span className={`inline-flex ${HOLD_WIDTH}`} data-alt={t(lang, confirming ? "admin.delete" : "admin.confirm_delete")}>{t(lang, confirming ? "admin.confirm_delete" : "admin.delete")}</span>
        </button>
      </div>
      </details>
    </article>;
};

export { AdminRecord };
