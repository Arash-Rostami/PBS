import React from "react";
import { t, withText } from "../lib/lang";
import { IconArt } from "./IconArt";

const COVERS = {
  "post-1": ["database", "trend", "target"],
  "post-2": ["document", "spreadsheet", "network"],
  "post-3": ["database", "filter", "pie"],
  "post-4": ["grid", "bot", "check-square"]
};
const AGENT_ART = { 0: ["shift", COVERS["post-4"]], 1: ["shift", COVERS["post-4"]], 3: ["door", ["users", "bot", "lock", "server"]], 6: ["start", ["target", "database", "check-circle"]] };
const FLOW_ICONS = ["database", "filter", "box-in", "search", "pie"];
const PERSONNEL = { name: "Personnel", columns: ["Name", "City", "Phone"], rows: [["Sara", "Tehran", "1001"], ["Ali", "Shiraz", "1002"]] };
const RELATIONS = [
  { name: "Product", columns: ["ID", "Title"], rows: [["P1", "Laptop"], ["P2", "Printer"]], keys: ["ID"] },
  { name: "Sales", columns: ["ID", "Product_Ref", "Customer_Ref"], rows: [["S1", "P1", "C2"], ["S2", "P1", "C1"]], keys: ["Product_Ref", "Customer_Ref"] },
  { name: "Customer", columns: ["ID", "Name"], rows: [["C1", "Sara"], ["C2", "Ali"]], keys: ["ID"] }
];

function Trail({ steps, active }) {
  return <ol className="flex items-start justify-center">
      {steps.map(({ icon, label, note }, index) => <React.Fragment key={index}>
          {index > 0 && <li aria-hidden="true" className="flex-1 max-w-24 h-11 flex items-center text-slate-500">
              <svg viewBox="0 0 100 2" preserveAspectRatio="none" fill="none" className="w-full h-0.5 rtl:-scale-x-100">
                <path d="M0 1 H100" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" className="art-flow" />
              </svg>
            </li>}
          <li className="art-step group flex flex-col items-center gap-1.5 text-center" style={{ animationDelay: `${index * 0.2}s` }}>
            <span className={`road-lit w-11 h-11 rounded-lg bg-slate-950 border-2 flex items-center justify-center transition group-hover:scale-110 ${active === index ? "border-slate-200 bg-[var(--theme-accent-soft)] shadow-[0_0_18px_rgba(var(--theme-glow-rgb),0.45)]" : "border-slate-600"}`} style={{ animationDelay: `${index}s` }}>
              <IconArt name={icon} size="md" />
            </span>
            {label && <span className="max-w-[7rem] text-[11px] sm:text-xs font-bold text-white leading-relaxed">{label}</span>}
            {note && <span className="max-w-[7rem] text-[10px] sm:text-[11px] text-slate-400 leading-relaxed">{note}</span>}
          </li>
        </React.Fragment>)}
    </ol>;
}

function Table({ name, columns, rows, keys = [], marked }) {
  const tone = (column) => marked && keys.includes(column) ? "bg-[var(--theme-accent-soft)] text-white font-bold" : "text-slate-300";
  return <table className="art-step text-[11px] font-mono border border-slate-700 bg-slate-950">
      <caption className="text-xs font-bold text-white pb-1">{name}</caption>
      <thead>
        <tr>{columns.map((column) => <th key={column} className={`px-2.5 py-1 border border-slate-800 text-start ${tone(column)}`}>{column}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={columns[i]} className={`px-2.5 py-1 border border-slate-800 ${tone(columns[i])}`}>{cell}</td>)}</tr>)}
      </tbody>
    </table>;
}

function Tables({ items, marked }) {
  return <div dir="ltr" className="flex flex-wrap items-start justify-center gap-3">
      {items.map((table) => <Table key={table.name} {...table} marked={marked} />)}
    </div>;
}

function ArticleCover({ id }) {
  return <Trail steps={COVERS[id].map((icon) => ({ icon }))} />;
}

function figure(lang, id, section) {
  if (id === "post-1") {
    if (section > 3) return null;
    return <Trail active={section - 1} steps={withText(lang, "article.ladder", COVERS[id].map((icon, key) => ({ id: key, icon })))} />;
  }
  if (id === "post-2") {
    if (section === 0) return <Trail steps={withText(lang, "article.kinds", COVERS[id].map((icon, key) => ({ id: key, icon })))} />;
    if (section === 1) return <pre dir="ltr" className="art-step w-fit mx-auto p-3 rounded-lg border border-slate-700 bg-slate-950 text-[11px] font-mono text-slate-300">{[PERSONNEL.columns, ...PERSONNEL.rows].map((row) => row.join(",")).join("\n")}</pre>;
    if (section === 2) return <Tables items={[PERSONNEL]} />;
    if (section < 5) return <Tables items={RELATIONS} marked={section === 4} />;
    return <div dir="ltr" className="art-step w-fit mx-auto p-3 rounded-lg border border-slate-600 bg-slate-950 space-y-2 text-center text-xs font-mono">
        <p className="flex items-center justify-center gap-2 font-bold text-white"><IconArt name="database" />Database</p>
        <p className="flex flex-wrap justify-center gap-2">
          {[1, 2, 3].map((n) => <span key={n} className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-300">Dataset {n}</span>)}
        </p>
      </div>;
  }
  if (id === "post-4") {
    if (!AGENT_ART[section]) return null;
    const [key, icons] = AGENT_ART[section];
    return <Trail steps={withText(lang, `article.${key}`, icons.map((icon, index) => ({ id: index, icon })))} />;
  }
  if (section !== 0 && section !== 2 && section !== 3) return null;
  const stages = withText(lang, "article.flow", FLOW_ICONS.map((icon, key) => ({ id: key, icon })));
  const analyst = { icon: "users", label: t(lang, "article.analyst") };
  return <Trail steps={section === 3 ? [analyst, ...stages, analyst] : stages} />;
}

function ArticleFigure({ lang, id, section }) {
  const content = figure(lang, id, section);
  if (!content) return null;
  return <figure className="overflow-x-auto py-2 space-y-2">
      {content}
      {id === "post-2" && section > 0 && <figcaption className="text-center text-[10px] text-slate-500">{t(lang, "article.sample")}</figcaption>}
      {id === "post-3" && section === 2 && <figcaption className="text-center text-[11px] text-slate-400">{t(lang, "article.spans")}</figcaption>}
    </figure>;
}

export { ArticleCover, ArticleFigure, Trail };
