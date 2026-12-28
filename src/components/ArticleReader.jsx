import React, { useState } from "react";
import { pickLang, t, toLocalizedDigits } from "../lib/lang";
import { IconArt } from "./IconArt";
import { Panels } from "./IconTabs";
import { ArticleFigure } from "./ArticleArt";
import { GHOST_BUTTON, PRIMARY_BUTTON, SELECTED, TAB_IDLE } from "../lib/ui";
import faArticles from "../lang/articles.fa.json";
import enArticles from "../lang/articles.en.json";

const BUTTON = `${GHOST_BUTTON} flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-default`;

function renderInline(text) {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((token, index) => {
    if (token.startsWith("**") && token.endsWith("**")) return <strong key={index} className="font-bold text-white">{token.slice(2, -2)}</strong>;
    if (token.startsWith("*") && token.endsWith("*")) return <em key={index} className="italic text-slate-200">{token.slice(1, -1)}</em>;
    return <React.Fragment key={index}>{token}</React.Fragment>;
  });
}

function renderBody(content) {
  const elements = [];
  let items = [];
  const flush = () => {
    if (!items.length) return;
    elements.push(<ul key={`list-${elements.length}`} className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {items.map((item, index) => <li key={index} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {item.num ? <span className="w-6 h-6 rounded-lg bg-slate-600/20 border border-slate-600/40 text-slate-200 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">{item.num}</span> : <IconArt name="check-circle" still className="text-slate-300 mt-0.5" />}
            <span className="flex-1">{renderInline(item.text)}</span>
          </li>)}
      </ul>);
    items = [];
  };
  content.split("\n").map((line) => line.trim()).forEach((line) => {
    if (!line) return flush();
    const ordered = line.match(/^(\d+)\.\s+(.*)$/);
    if (ordered) return items.push({ num: ordered[1], text: ordered[2] });
    if (line.startsWith("- ")) return items.push({ text: line.slice(2) });
    flush();
    const heading = line.startsWith("### ");
    elements.push(heading ? <h3 key={elements.length} className="text-sm sm:text-base font-bold text-white">{renderInline(line.slice(4))}</h3> : <p key={elements.length} className="text-xs sm:text-sm text-slate-300 leading-loose">{renderInline(line)}</p>);
  });
  flush();
  return elements;
}

function ArticleReader({ lang, post, onBack, onNext, onOpenProposalModal }) {
  const [active, setActive] = useState(0);
  const sections = pickLang(lang, faArticles, enArticles)[post.id].trim().split(/\n(?=#### )/).map((block, id) => {
    if (!block.startsWith("#### ")) return { id, title: t(lang, "article.intro"), body: block };
    const [heading, ...rest] = block.split("\n");
    return { id, title: heading.slice(5), body: rest.join("\n") };
  });
  const last = sections.length - 1;
  const back = pickLang(lang, "arrow-right", "arrow-left");
  const forward = pickLang(lang, "arrow-left", "arrow-right");
  return <section className="print-article w-full space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className={BUTTON}>
          <IconArt name={back} size="xs" still />
          <span>{t(lang, "blog.back_to_hub")}</span>
        </button>
        <p className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
          <span className="text-slate-200 font-bold">{post.category}</span>
          <span>{post.readTime}</span>
          <span>{post.date}</span>
        </p>
      </div>

      <h1 className="text-xl sm:text-2xl font-black text-white text-center leading-snug">{post.title}</h1>

      <nav aria-label={t(lang, "article.contents")} className="flex flex-wrap justify-center gap-2">
        {sections.map((section) => <button key={section.id} type="button" aria-pressed={active === section.id} onClick={() => setActive(section.id)} className={`px-3 py-2 rounded-lg border text-xs font-bold cursor-pointer transition-all duration-300 active:scale-95 ${active === section.id ? SELECTED : TAB_IDLE}`}>
            {toLocalizedDigits(section.id + 1, lang)}. {section.title}
          </button>)}
      </nav>

      <div role="progressbar" aria-label={t(lang, "article.progress")} aria-valuemin={1} aria-valuemax={sections.length} aria-valuenow={active + 1} className="h-1 rounded-lg bg-slate-900">
        <div className="h-full rounded-lg bg-slate-300 transition-[width] duration-500" style={{ width: `${(active + 1) / sections.length * 100}%` }} />
      </div>

      <Panels items={sections} active={active}>{(section) => <article className="h-full glass-panel p-5 sm:p-7 rounded-lg border border-slate-700 space-y-3">
          <h2 className="hidden print:block text-base font-bold">{section.title}</h2>
          <ArticleFigure lang={lang} id={post.id} section={section.id} />
          {renderBody(section.body)}
        </article>}</Panels>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button type="button" disabled={active === 0} onClick={() => setActive(active - 1)} className={BUTTON}>
          <IconArt name={back} size="xs" still />
          <span>{t(lang, "article.previous")}</span>
        </button>
        <span className="text-xs font-mono text-slate-400">{toLocalizedDigits(`${active + 1} / ${sections.length}`, lang)}</span>
        {active < last ? <button type="button" onClick={() => setActive(active + 1)} className={BUTTON}>
            <span>{t(lang, "article.next")}</span>
            <IconArt name={forward} size="xs" still />
          </button> : <button type="button" onClick={onNext} className={BUTTON}>
            <span>{t(lang, "blog.next")}</span>
            <IconArt name={forward} size="xs" still />
          </button>}
      </div>

      {active === last && onOpenProposalModal && <button type="button" onClick={onOpenProposalModal} className={`${PRIMARY_BUTTON} mx-auto art-step`}>
          <IconArt name="send" still className="text-slate-950" />
          <span>{t(lang, "blog.request_advisory")}</span>
        </button>}
    </section>;
}

export { ArticleReader };
