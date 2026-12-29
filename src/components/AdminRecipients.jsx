import { useState } from "react";
import { IconArt } from "./IconArt";
import { IconInput } from "./IconInput";
import { HeaderButton } from "./ModalHeader";
import { EmptyState } from "./EmptyState";
import { t } from "../lib/lang";
import { MAIL_EVENTS } from "../lib/adminRecords";
import { SMALL_BUTTON } from "../lib/ui";

const AdminRecipients = ({ recipients, lang, onSave, onRemove }) => {
  const [draft, setDraft] = useState({ name: "", email: "" });
  const field = (key) => ({ value: draft[key], onChange: (e) => setDraft({ ...draft, [key]: e.target.value }) });
  const label = (event) => t(lang, event === "catalog" ? "admin.tables.catalog_requests" : `admin.forms.${event}`);
  const add = async (e) => {
    e.preventDefault();
    const known = recipients.find((item) => item.email === draft.email.trim().toLowerCase());
    if (await onSave({ ...draft, events: known?.events || MAIL_EVENTS, active: known ? known.active : true })) setDraft({ name: "", email: "" });
  };

  return <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pe-1">
      <p className="text-xs text-slate-300 leading-6">{t(lang, "admin.recipients.hint")}</p>
      <form onSubmit={add} className="flex flex-wrap items-end gap-2">
        <div className="flex-1 min-w-[10rem]"><IconInput icon="users" aria-label={t(lang, "admin.columns.name")} placeholder={t(lang, "admin.columns.name")} maxLength={100} {...field("name")} /></div>
        <div className="flex-1 min-w-[14rem]"><IconInput icon="mail" type="email" required aria-label={t(lang, "admin.columns.email")} placeholder={t(lang, "admin.columns.email")} {...field("email")} /></div>
        <button type="submit" className={SMALL_BUTTON}>{t(lang, "admin.recipients.add")}</button>
      </form>
      {!recipients.length && <EmptyState icon="mail" text={t(lang, "admin.recipients.empty")} />}
      {recipients.map((item) =><article key={item.id} className={`rounded-lg border border-slate-700 bg-slate-950/70 p-4 flex flex-wrap items-center gap-3 ${item.active ? "" : "opacity-60"}`}>
          <div className="me-auto min-w-0">
            {item.name && <p dir="auto" className="text-sm font-bold text-white">{item.name}</p>}
            <p dir="ltr" className="text-xs text-slate-300 break-all">{item.email}</p>
          </div>
          {MAIL_EVENTS.map((event) => <label key={event} className="flex items-center gap-1.5 text-xs text-slate-200 cursor-pointer">
              <input type="checkbox" checked={item.events.includes(event)} onChange={(e) => onSave({ ...item, events: e.target.checked ? [...item.events, event] : item.events.filter((value) => value !== event) })} />
              {label(event)}
            </label>)}
          <HeaderButton icon={item.active ? "pause" : "play"} label={`${t(lang, item.active ? "admin.recipients.pause" : "admin.recipients.resume")} ${item.email}`} onClick={() => onSave({ ...item, active: !item.active })} />
          <HeaderButton icon="trash" label={`${t(lang, "admin.delete")} ${item.email}`} onClick={() => onRemove(item.id)} />
        </article>)}
    </div>;
};

export { AdminRecipients };
