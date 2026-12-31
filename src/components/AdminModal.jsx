import { useEffect, useRef, useState } from "react";
import { CHECKBOX, MODAL_PANEL, SUBMIT } from "../lib/ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { IconArt } from "./IconArt";
import { t, toLocalizedDigits } from "../lib/lang";
import { filterRecords, present, toCsv, PRIORITIES, RANGES, SORTS, STATES } from "../lib/adminRecords";
import { ModalFrame } from "./ModalFrame";
import { HeaderButton, ModalHeader } from "./ModalHeader";
import { IconInput } from "./IconInput";
import { FieldError } from "./FieldError";
import { AdminRecord } from "./AdminRecord";
import { AdminRecipients } from "./AdminRecipients";
import { EmptyState } from "./EmptyState";
import { Pager, PAGE_SIZES } from "./Pager";

const ERRORS = { 401: "admin.wrong_key", 429: "validation.too_many", 503: "admin.not_configured" };
const REFRESH_MS = 60 * 1000;
const PREFS_KEY = "pbs.admin.prefs";
const TABLE_ICONS = { leads: "send", chats: "bot", catalog_requests: "document" };
const NO_FILTERS = { query: "", kind: "", range: "all", state: "all", priority: "all", sort: "date", ascending: false };
const TOOL = "p-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer disabled:opacity-40";

const readPrefs = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY));
    return { wide: saved?.wide === true, active: saved?.active || "leads",size: PAGE_SIZES.includes(saved?.size) ? saved.size : 20, filters: { ...NO_FILTERS, ...saved?.filters, query: "" } };
  } catch {
    return { active: "leads", size: 20, filters: NO_FILTERS };
  }
};

const Chip = ({ active, children, ...props }) => <button type="button" aria-pressed={active} {...props} className={`px-3.5 py-2 rounded-lg border text-[13px] cursor-pointer ${active ?"bg-slate-200 border-slate-300 text-slate-950 font-bold" : "border-slate-700 bg-slate-900 text-slate-200 hover:text-white"}`}>
    {children}
  </button>;

const AdminModal = ({ isOpen, onClose, lang }) => {
  const [key, setKey] = useState("");
  const [tables, setTables] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [mailing, setMailing] = useState(false);
  const opened = useRef(new Set());
  const [prefs] = useState(readPrefs);
  const [active, setActive] = useState(prefs.active);
  const [wide, setWide] = useState(prefs.wide);
  const [filters, setFilters] = useState(prefs.filters);
  const [size, setSize] = useState(prefs.size);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(() => new Set());
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const focusSearch = (e) => {
      if (e.code !== "Slash" || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !searchRef.current) return;
      e.preventDefault();
      searchRef.current.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [isOpen]);

  const request = async (change = {}, quiet = false) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, ...change })
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) setTables(null);
        return quiet || setError(t(lang, ERRORS[res.status] || "admin.load_failed"));
      }
      setError("");
      setKey("");
      if (!data.tables) return;
      setTables(data.tables);
      setRecipients(data.recipients || []);
      return true;
    } catch {
      setError(t(lang, "admin.load_failed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) request({}, true);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !tables) return;
    const timer = setInterval(() => request(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [isOpen, tables, key]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ wide, active, size, filters: { ...filters, query: "" } }));
    } catch {}
  }, [wide, active, size, filters]);

  const handleLogin = (e) => {
    e.preventDefault();
    request();
  };

  const handleClose = () => {
    setKey("");
    setTables(null);
    setError("");
    filter({ query: "" });
    onClose();
  };

  const tab = tables?.[active] ? active : "leads";
  const records = (tables?.[tab] || []).map((row) => present(row, lang));
  const kinds = [...new Set(records.map(({ raw }) => raw.form || raw.source).filter(Boolean))];
  const choices = [
    ["", t(lang, "admin.all")],
    ...kinds.map((value) => [value, records.find(({ raw }) => (raw.form || raw.source) === value).view[tab === "chats" ? "source" : "form"]]),
    ...(kinds.includes("booking") ? [["upcoming", t(lang, "admin.upcoming")]] : []),
  ];
  const kind = choices.some(([value]) => value === filters.kind) ? filters.kind : "";
  const states = tab === "chats" ? STATES.slice(0, 3) : STATES;
  const state = states.includes(filters.state) ? filters.state : "all";
  const keep = new Set(records.filter(({ raw }) => opened.current.has(`${tab}-${raw.id}`)).map(({ raw }) => raw));
  const visible = filterRecords(records, { ...filters, kind, state }, keep);
  const filtered = Boolean(filters.query || kind || filters.range !== "all" || state !== "all" || filters.priority !== "all");
  const filter = (change) => {
    opened.current.clear();
    setSelected(new Set());
    setFilters((current) => ({ ...current, ...change }));
    setPage(1);
  };
  const select = (name) => {
    setActive(name);
    filter({ kind: "", state: "all" });
  };
  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages);
  const chosen = visible.map(({ raw }) => raw.id).filter((id) => selected.has(id));
  const toggle = (id) => setSelected((current) => {
    const next = new Set(current);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const bulk = async (change) => {
    chosen.forEach((id) => opened.current.add(`${tab}-${id}`));
    if (await request({ table: tab, ids: chosen, ...change })) setSelected(new Set());
  };
  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(visible, lang)], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: `pbs-${tab}-${new Date().toLocaleDateString("en-CA")}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={handleClose}
      panelClassName={`w-full ${tables ? `admin-window ${wide ? "is-wide" : ""} flex flex-col` : "max-w-md"} text-xs ${MODAL_PANEL}`}
    >
      <ModalHeader icon="database" title={t(lang, "admin.title")} subtitle={t(lang, "admin.subtitle")} onClose={handleClose} lang={lang}>
        {tables && <HeaderButton icon={wide ? "minimize" : "maximize"} label={t(lang, wide ? "admin.restore" : "admin.maximize")} onClick={() => setWide(!wide)} />}
      </ModalHeader>

      {!tables ? (
        <form noValidate onSubmit={handleLogin} className="space-y-4">
          <IconInput icon="key" label={t(lang, "admin.key_label")} error={error} type="password" data-autofocus autoComplete="current-password" dir="ltr" value={key} onChange={(e) => setKey(e.target.value)} />
          <button type="submit" disabled={!key || loading} className={SUBMIT}>
            <IconArt name="login" still />
            <span>{t(lang, "admin.enter")}</span>
          </button>
        </form>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-3 os-packet-in">
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex flex-wrap gap-2 flex-1">
              {Object.keys(tables).map((name) => {
                const unread = tables[name].filter((row) => !row.is_read).length;
                return <span key={name} className="relative">
                  <Chip active={!mailing && tab === name} onClick={() => { setMailing(false); select(name); }}>
                    <span className="flex items-center gap-1.5"><IconArt name={TABLE_ICONS[name]} still />{t(lang, `admin.tables.${name}`)}: {toLocalizedDigits(tables[name].length, lang)}</span>
                  </Chip>
                  {unread > 0 && <span className="absolute -top-2.5 -end-2 min-w-6 h-6 px-1.5 rounded-lg bg-slate-200 text-slate-950 ring-2 ring-[var(--theme-sub,#0f172a)] text-xs font-bold leading-6 text-center tabular-nums pointer-events-none">
                      {toLocalizedDigits(unread, lang)}<span className="sr-only"> {t(lang, "admin.new")}</span>
                    </span>}
                </span>;
              })}
              <Chip active={mailing} onClick={() => setMailing(true)}>
                <span className="flex items-center gap-1.5"><IconArt name="mail" still />{t(lang, "admin.recipients.title")}: {toLocalizedDigits(recipients.length, lang)}</span>
              </Chip>
            </div>
            <button type="button" disabled={mailing} aria-pressed={filters.ascending} onClick={() => filter({ ascending: !filters.ascending })} aria-label={t(lang, filters.ascending ? "admin.sorts.ascending" : "admin.sorts.descending")} title={t(lang, filters.ascending ? "admin.sorts.ascending" : "admin.sorts.descending")} className={TOOL}>
              <IconArt name="arrow-left" still className={`transition-transform ${filters.ascending ? "rotate-90" : "-rotate-90"}`} />
            </button>
            <button type="button" onClick={exportCsv} disabled={mailing || !visible.length} aria-label={t(lang, "admin.export")} title={t(lang, "admin.export")} className={TOOL}>
              <IconArt name="download" still />
            </button>
            <button type="button" onClick={() => request()} disabled={loading} aria-label={t(lang, "admin.refresh")} title={t(lang, "admin.refresh")} className={TOOL}>
              <IconArt name="refresh" still className={`${loading ? "animate-spin":""}`} />
            </button>
            <button type="button" onClick={() => request({ action: "logout" }).then(() => setTables(null))} aria-label={t(lang, "admin.logout")} title={t(lang, "admin.logout")} className={TOOL}>
              <IconArt name="login" still className="rotate-180" />
            </button>
          </div>
          {mailing ? <>
          <FieldError message={error} />
          <AdminRecipients recipients={recipients} lang={lang} onSave={({ name, email, events, active }) => request({ action: "recipient", name, email, events, active: Boolean(active) })} onRemove={(id) => request({ action: "remove_recipient", id })} />
          </> : <>
          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="flex-1 min-w-[14rem]">
              <IconInput icon="search" ref={searchRef} hint="/" aria-label={t(lang, "admin.search")} value={filters.query} onChange={(e) => filter({ query: e.target.value })} placeholder={t(lang, "admin.search")} />
            </div>
            <IconInput as="select" aria-label={t(lang, "admin.ranges.all")} value={filters.range} onChange={(e) => filter({ range: e.target.value })}>
              {RANGES.map((value) => <option key={value} value={value}>{t(lang, `admin.ranges.${value}`)}</option>)}
            </IconInput>
            <IconInput as="select" aria-label={t(lang, "admin.states.all")} value={state} onChange={(e) => filter({ state: e.target.value })}>
              {states.map((value) => <option key={value} value={value}>{t(lang, `admin.states.${value}`)}</option>)}
            </IconInput>
            <IconInput as="select" aria-label={t(lang, "admin.columns.priority")} value={filters.priority} onChange={(e) => filter({ priority: e.target.value })}>
              {["all", ...PRIORITIES.toReversed()].map((value) => <option key={value} value={value}>{t(lang, `admin.priorities.${value}`)}</option>)}
            </IconInput>
            <IconInput as="select" aria-label={t(lang, "admin.sorts.label")} value={SORTS.includes(filters.sort) ? filters.sort : "date"} onChange={(e) => filter({ sort: e.target.value })}>
              {SORTS.map((value) => <option key={value} value={value}>{t(lang, `admin.sorts.${value}`)}</option>)}
            </IconInput>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {choices.length > 2 && choices.map(([value, label]) => <Chip key={value} active={kind === value} onClick={() => filter({ kind: value })}>
                {label}
              </Chip>)}
            {filtered && <button type="button" onClick={() => filter(NO_FILTERS)} className="text-xs text-slate-200 underline underline-offset-4 cursor-pointer">{t(lang, "admin.clear")}</button>}
            <span className="ms-auto text-xs text-slate-400">{toLocalizedDigits(visible.length, lang)} / {toLocalizedDigits(records.length, lang)}</span>
          </div>
          {visible.length > 0 && <div className="flex flex-wrap items-center gap-2 shrink-0 px-4">
            <label className="flex items-center gap-3 me-auto text-xs text-slate-200 cursor-pointer">
              <input type="checkbox" checked={chosen.length === visible.length} onChange={() => setSelected(new Set(chosen.length === visible.length ? [] : visible.map(({ raw }) => raw.id)))} className={CHECKBOX} />
              {t(lang, "admin.select_all")}{chosen.length > 0 && ` (${toLocalizedDigits(chosen.length, lang)})`}
            </label>
            {chosen.length > 0 && <>
              <Chip onClick={() => bulk({ action: "read", read: true })} disabled={loading}><span className="flex items-center gap-1.5"><IconArt name="check-circle" still />{t(lang, "admin.mark_read")}</span></Chip>
              <Chip onClick={() => bulk({ action: "read", read: false })} disabled={loading}><span className="flex items-center gap-1.5"><IconArt name="mail" still />{t(lang, "admin.mark_unread")}</span></Chip>
              <ConfirmDelete lang={lang} disabled={loading} base="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-[13px] cursor-pointer" idle="border-slate-700 bg-slate-900 text-slate-200 hover:text-white" suffix={` (${toLocalizedDigits(chosen.length, lang)})`} onConfirm={() => bulk({ action: "delete" })} />
            </>}
          </div>}
          <FieldError message={error} />
          <div key={`${tab}-${current}`} className="flex-1 min-h-0 overflow-y-auto space-y-3 pe-1">
            {visible.slice((current - 1) * size, current * size).map((record) => <AdminRecord
                key={`${tab}-${record.raw.id}`}
                record={record}
                lang={lang}
                selected={selected.has(record.raw.id)}
                onSelect={() => toggle(record.raw.id)}
                onRead={(read) => {
                  opened.current.add(`${tab}-${record.raw.id}`);
                  request({ action: "read", table: tab, id: record.raw.id, read });
                }}
                onPriority={(priority) => request({ action: "priority", table: tab, id: record.raw.id, priority })}
                onNote={(note) => request({ action: "note", table: tab, id: record.raw.id, note })}
                onHandle={() => request({ action: "handle", table: tab, id: record.raw.id, handled: !record.raw.handled })}
                onDelete={() => request({ action: "delete", table: tab, id: record.raw.id })}
              />)}
            {!visible.length && <EmptyState icon={filtered ? "search" : "database"} text={t(lang, "admin.empty")} />}
          </div>
          {visible.length > PAGE_SIZES[0] && <Pager page={current} pages={pages} size={size} onPage={setPage} onSize={(value) => { setSize(value); setPage(1); }} lang={lang} />}
          </>}
        </div>
      )}
    </ModalFrame>
  );
};

export { AdminModal };
