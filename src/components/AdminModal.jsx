import { useEffect, useRef, useState } from "react";
import { SUBMIT } from "../lib/ui";
import { Database, KeyRound, RefreshCw, Search, LogIn, FileDown } from "lucide-react";
import { t, toLocalizedDigits } from "../lib/lang";
import { filterRecords, present, toCsv, RANGES, STATES } from "../lib/adminRecords";
import { ModalFrame } from "./ModalFrame";
import { ModalHeader } from "./ModalHeader";
import { IconInput } from "./IconInput";
import { FieldError } from "./FieldError";
import { AdminRecord } from "./AdminRecord";
import { Pager, PAGE_SIZES } from "./Pager";

const ERRORS = { 401: "admin.wrong_key", 429: "validation.too_many", 503: "admin.not_configured" };
const REFRESH_MS = 60 * 1000;
const SEEN_KEY = "pbs.admin.seen";
const PREFS_KEY = "pbs.admin.prefs";
const NO_FILTERS = { query: "", kind: "", range: "all", state: "all" };
const TOOL = "p-2.5 rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer disabled:opacity-40";

const readPrefs = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY));
    return { active: saved?.active || "leads", size: PAGE_SIZES.includes(saved?.size) ? saved.size : 20, filters: { ...NO_FILTERS, ...saved?.filters, query: "" } };
  } catch {
    return { active: "leads", size: 20, filters: NO_FILTERS };
  }
};

const markSeen = (tables) => {
  try {
    const before = JSON.parse(localStorage.getItem(SEEN_KEY)) || {};
    localStorage.setItem(SEEN_KEY, JSON.stringify(Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, rows[0]?.id || 0]))));
    return before;
  } catch {
    return {};
  }
};

const Chip = ({ active, children, ...props }) => <button type="button" aria-pressed={active} {...props} className={`px-3.5 py-2 rounded-lg border text-[13px] cursor-pointer ${active ? "bg-slate-200 border-slate-300 text-slate-950 font-bold" : "border-slate-700 bg-slate-900 text-slate-200 hover:text-white"}`}>
    {children}
  </button>;

const AdminModal = ({ isOpen, onClose, lang }) => {
  const [key, setKey] = useState("");
  const [tables, setTables] = useState(null);
  const [seen, setSeen] = useState({});
  const [prefs] = useState(readPrefs);
  const [active, setActive] = useState(prefs.active);
  const [filters, setFilters] = useState(prefs.filters);
  const [size, setSize] = useState(prefs.size);
  const [page, setPage] = useState(1);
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

  const request = async (change = {}) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, ...change })
      });
      const data = await res.json();
      if (!res.ok) return setError(t(lang, ERRORS[res.status] || "admin.load_failed"));
      setError("");
      if (!tables) setSeen(markSeen(data.tables));
      setTables(data.tables);
    } catch {
      setError(t(lang, "admin.load_failed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !tables) return;
    const timer = setInterval(() => request(), REFRESH_MS);
    return () => clearInterval(timer);
  }, [isOpen, tables, key]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ active, size, filters: { ...filters, query: "" } }));
    } catch {}
  }, [active, size, filters]);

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
  const state = tab === "chats" ? "all" : filters.state;
  const visible = filterRecords(records, { ...filters, kind, state });
  const filtered = Boolean(filters.query || kind || filters.range !== "all" || state !== "all");
  const filter = (change) => {
    setFilters((current) => ({ ...current, ...change }));
    setPage(1);
  };
  const select = (name) => {
    setActive(name);
    filter({ kind: "", state: "all" });
  };
  const pages = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(page, pages);
  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(visible, lang)], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: `pbs-${tab}-${new Date().toLocaleDateString("en-CA")}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <ModalFrame
      isOpen={isOpen}
      onClose={handleClose}
      panelClassName={`w-full ${tables ? "max-w-5xl h-[90vh] flex flex-col" : "max-w-md"} glass-panel p-6 rounded-lg border border-slate-600/40 shadow-[0_0_50px_rgba(255,255,255,0.25)] relative overflow-hidden text-xs`}
    >
      <ModalHeader Icon={Database} title={t(lang, "admin.title")} subtitle={t(lang, "admin.subtitle")} onClose={handleClose} lang={lang} />

      {!tables ? (
        <form noValidate onSubmit={handleLogin} className="space-y-4">
          <IconInput Icon={KeyRound} label={t(lang, "admin.key_label")} error={error} type="password" data-autofocus autoComplete="current-password" dir="ltr" value={key} onChange={(e) => setKey(e.target.value)} />
          <button type="submit" disabled={!key || loading} className={SUBMIT}>
            <LogIn className="w-4 h-4" />
            <span>{t(lang, "admin.enter")}</span>
          </button>
        </form>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-3 os-packet-in">
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex flex-wrap gap-2 flex-1">
              {Object.keys(tables).map((name) => <Chip key={name} active={tab === name} onClick={() => select(name)}>
                  {t(lang, `admin.tables.${name}`)} · {toLocalizedDigits(tables[name].length, lang)}
                </Chip>)}
            </div>
            <button type="button" onClick={exportCsv} disabled={!visible.length} aria-label={t(lang, "admin.export")} title={t(lang, "admin.export")} className={TOOL}>
              <FileDown className="w-4 h-4" />
            </button>
            <button type="button" onClick={() => request()} disabled={loading} aria-label={t(lang, "admin.refresh")} title={t(lang, "admin.refresh")} className={TOOL}>
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <div className="flex-1 min-w-[14rem]">
              <IconInput Icon={Search} ref={searchRef} hint="/" aria-label={t(lang, "admin.search")} value={filters.query} onChange={(e) => filter({ query: e.target.value })} placeholder={t(lang, "admin.search")} />
            </div>
            <IconInput as="select" aria-label={t(lang, "admin.ranges.all")} value={filters.range} onChange={(e) => filter({ range: e.target.value })}>
              {RANGES.map((value) => <option key={value} value={value}>{t(lang, `admin.ranges.${value}`)}</option>)}
            </IconInput>
            {tab !== "chats" && <IconInput as="select" aria-label={t(lang, "admin.states.all")} value={filters.state} onChange={(e) => filter({ state: e.target.value })}>
                {STATES.map((value) => <option key={value} value={value}>{t(lang, `admin.states.${value}`)}</option>)}
              </IconInput>}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {choices.length > 2 && choices.map(([value, label]) => <Chip key={value} active={kind === value} onClick={() => filter({ kind: value })}>
                {label}
              </Chip>)}
            {filtered && <button type="button" onClick={() => filter(NO_FILTERS)} className="text-xs text-slate-200 underline underline-offset-4 cursor-pointer">{t(lang, "admin.clear")}</button>}
            <span className="ms-auto text-xs text-slate-400">{toLocalizedDigits(visible.length, lang)} / {toLocalizedDigits(records.length, lang)}</span>
          </div>
          <FieldError message={error} />
          <div key={`${tab}-${current}`} className="flex-1 min-h-0 overflow-y-auto space-y-3 pe-1">
            {visible.slice((current - 1) * size, current * size).map((record) => <AdminRecord
                key={`${tab}-${record.raw.id}`}
                record={record}
                lang={lang}
                isNew={record.raw.id > (seen[tab] ?? Infinity)}
                onHandle={() => request({ action: "handle", table: tab, id: record.raw.id, handled: !record.raw.handled })}
                onDelete={() => request({ action: "delete", table: tab, id: record.raw.id })}
              />)}
            {!visible.length && <p className="p-8 text-center text-sm text-slate-400">{t(lang, "admin.empty")}</p>}
          </div>
          {visible.length > PAGE_SIZES[0] && <Pager page={current} pages={pages} size={size} onPage={setPage} onSize={(value) => { setSize(value); setPage(1); }} lang={lang} />}
        </div>
      )}
    </ModalFrame>
  );
};

export { AdminModal };
