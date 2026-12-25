import React, { useState, useEffect } from "react";
import { pickLang, t, withText } from "../lib/lang";
import {
  BookOpen,
  Clock,
  Calendar,
  ArrowUpLeft,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Search,
  Database,
  BarChart2,
  Layers,
  CheckCircle2,
  Sparkles,
  X,
  Compass,
  Send
} from "lucide-react";
import { SlideCarousel } from "../components/SlideCarousel";
import { BLOG_POSTS } from "../data/persolContent";
import { useAnimatedPresence } from "../hooks/useAnimatedPresence";
const DATA_ROLES = [
  {
    id: "data-analyst",
    tools: ["SQL", "Power BI", "Excel", "Python"],
  },
  {
    id: "bi-developer",
    tools: ["Power BI", "DAX", "Power Query", "SSAS"],
  },
  {
    id: "data-engineer",
    tools: ["SQL", "SSIS", "Python", "Airflow"],
  },
  {
    id: "data-scientist",
    tools: ["Python", "Scikit-Learn", "SQL", "AI Models"],
  },
  {
    id: "dw-expert",
    tools: ["Dimensional DW", "SQL Server", "OLAP", "ETL"],
  },
  {
    id: "db-designer",
    tools: ["ERD", "PostgreSQL", "SQL Server", "NoSQL"],
  },
  {
    id: "db-admin",
    tools: ["HA / Failover", "Audit Logs", "Query Tuning", "TLS"],
  },
  {
    id: "data-visualizer",
    tools: ["Storytelling", "Power BI", "UI/UX", "KPI Cards"],
  }
];
const FRAMEWORK_PILLARS = [
  {
    step: "01",
    icon: Compass,
  },
  {
    step: "02",
    icon: Database,
  },
  {
    step: "03",
    icon: BarChart2,
  }
];
function renderInlineMarkdown(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return <strong key={idx} className="font-bold text-white">
          {token.slice(2, -2)}
        </strong>;
    }
    if (token.startsWith("*") && token.endsWith("*")) {
      return <em key={idx} className="italic text-slate-200">
          {token.slice(1, -1)}
        </em>;
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}
function renderFormattedArticle(content) {
  const lines = content.trim().split("\n");
  const elements = [];
  let listItems = [];
  const flushList = (keyPrefix) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    elements.push(
      <ul key={`${keyPrefix}-list`} className="space-y-2.5 my-3">
        {listItems.map((item, idx) => <li
        key={idx}
        className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs sm:text-sm text-slate-300 leading-relaxed"
      >
            {isOrdered ? <span className="w-6 h-6 rounded-lg bg-slate-600/20 border border-slate-600/40 text-slate-200 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                {item.num}
              </span> : <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />}
            <span className="flex-1">{renderInlineMarkdown(item.text)}</span>
          </li>)}
      </ul>
    );
    listItems = [];
  };
  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${index}`);
      return;
    }
    if (line.startsWith("#### ")) {
      flushList(`h4-${index}`);
      elements.push(
        <h4 key={`h4-${index}`} className="text-sm sm:text-base font-bold text-white pt-3 pb-1 border-b border-slate-800/70">
          {renderInlineMarkdown(line.slice(5))}
        </h4>
      );
      return;
    }
    if (line.startsWith("### ")) {
      flushList(`h3-${index}`);
      elements.push(
        <h3 key={`h3-${index}`} className="text-base sm:text-lg font-black text-white pt-1">
          {renderInlineMarkdown(line.slice(4))}
        </h3>
      );
      return;
    }
    const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      listItems.push({ ordered: true, num: orderedMatch[1], text: orderedMatch[2] });
      return;
    }
    if (line.startsWith("- ")) {
      listItems.push({ ordered: false, text: line.slice(2) });
      return;
    }
    flushList(`p-${index}`);
    elements.push(
      <p key={`p-${index}`} className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
        {renderInlineMarkdown(line)}
      </p>
    );
  });
  flushList("end");
  return elements;
}
const BlogView = ({ lang, selectedArticleId, onOpenProposalModal }) => {
  const [activeArticleId, setActiveArticleId] = useState(selectedArticleId || null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeRoleId, setActiveRoleId] = useState(DATA_ROLES[0].id);
  useEffect(() => {
    if (selectedArticleId) {
      setActiveArticleId(selectedArticleId);
    }
  }, [selectedArticleId]);
  const posts = withText(lang, "content.posts", BLOG_POSTS);
  const roles = withText(lang, "content.roles", DATA_ROLES);
  const currentPostIndex = posts.findIndex((p) => p.id === activeArticleId);
  const currentPost = currentPostIndex >= 0 ? posts[currentPostIndex] : null;
  const { shouldRender: shouldRenderReader, isClosing: isReaderClosing } = useAnimatedPresence(Boolean(currentPost), 220);
  useEffect(() => {
    if (!currentPost) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveArticleId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentPost]);
  const featuredPost = posts[0];
  const activeRole = roles.find((r) => r.id === activeRoleId) || roles[0];
  const filteredPosts = posts.filter((p) => {
    if (categoryFilter !== "all" && p.id !== categoryFilter) return false;
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    const title = p.title.toLowerCase();
    const summary = p.summary.toLowerCase();
    const category = p.category.toLowerCase();
    return title.includes(term) || summary.includes(term) || category.includes(term);
  });
  const DirectionalArrow = pickLang(lang, ArrowUpLeft, ArrowUpRight);
  return <>
      <SlideCarousel>

        <section className="relative w-full">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-48 bg-slate-300/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-7 items-center">

            <div className="md:col-span-7 space-y-3.5 sm:space-y-4">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-600 text-slate-200 text-[11px] font-mono">
                <BookOpen className="w-3.5 h-3.5 text-slate-300" />
                <span>{t(lang, "blog.persol_business_knowledge_insights")}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
                {t(lang, "blog.hero_title")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">{t(lang, "blog.hero_highlight")}</span>
              </h1>

              <h2 className="text-xs sm:text-sm lg:text-base font-bold text-slate-300">
                {t(lang, "blog.from_core_data_architecture")}
              </h2>

              <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed hover-electric-vibrate max-w-2xl font-sans">
                {t(lang, "blog.curated_articles_career_matrices")}
              </p>


              <div className="space-y-2.5 pt-0.5 max-w-xl">
                <div className="relative">
                  <input
    type="text"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    placeholder={t(lang, "blog.search_insights_e_g")}
    className={`w-full py-2.5 px-4 rounded-xl bg-slate-950/80 text-white placeholder-slate-500 border border-slate-700 focus:border-slate-300 focus:outline-none text-xs ${pickLang(lang, "pr-10", "pl-10")}`}
  />
                  <Search
    className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${pickLang(lang, "right-3.5", "left-3.5")}`}
  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                  {filteredPosts.length > 0 ? filteredPosts.map((post) => <button
    key={post.id}
    type="button"
    onClick={() => setActiveArticleId(post.id)}
    className="px-2.5 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-slate-400 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
  >
                        <span>{post.category}</span>
                        <DirectionalArrow className="w-3 h-3 text-slate-300" />
                      </button>) : <button
    type="button"
    onClick={() => {
      setSearchTerm("");
      setCategoryFilter("all");
    }}
    className="px-2.5 py-1 rounded-xl bg-slate-900/80 text-slate-300 border border-slate-700 hover:border-slate-400 cursor-pointer"
  >
                      {t(lang, "blog.no_matches_clear_search")}
                    </button>}
                </div>
              </div>
            </div>


            <div className="md:col-span-5 space-y-2.5">
              <div
    onClick={() => setActiveArticleId(featuredPost.id)}
    className="relative glass-panel p-5 rounded-xl border border-slate-600/30 hover:border-slate-300/60 transition-all cursor-pointer group overflow-hidden space-y-3"
  >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600" />

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                  <span className="flex items-center gap-1.5 font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-slate-300" />
                    <span>{t(lang, "blog.featured_insight")}</span>
                  </span>
                  <span className="text-slate-400 tabular-nums">
                    {featuredPost.readTime}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-white leading-snug group-hover:text-slate-200 transition-colors">
                  {featuredPost.title}
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 font-sans">
                  {featuredPost.summary}
                </p>

                <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono text-[11px]">
                    {featuredPost.category} · {featuredPost.date}
                  </span>
                  <span className="font-bold text-white flex items-center gap-1 whitespace-nowrap shrink-0">
                    <span>{t(lang, "blog.read")}</span>
                    <DirectionalArrow className="w-4 h-4 text-slate-300 group-hover:scale-110 transition-transform" />
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="glass-panel p-2.5 rounded-xl border border-slate-700/80">
                  <span className="text-base sm:text-lg font-black text-white font-mono tabular-nums block">03</span>
                  <span className="text-[10px] text-slate-400 block">
                    {t(lang, "blog.core_guides")}
                  </span>
                </div>
                <div className="glass-panel p-2.5 rounded-xl border border-slate-700/80">
                  <span className="text-base sm:text-lg font-black text-white font-mono tabular-nums block">08</span>
                  <span className="text-[10px] text-slate-400 block">
                    {t(lang, "blog.data_roles")}
                  </span>
                </div>
                <div className="glass-panel p-2.5 rounded-xl border border-slate-700/80">
                  <span className="text-base sm:text-lg font-black text-white font-mono block">BAP</span>
                  <span className="text-[10px] text-slate-400 block">
                    {t(lang, "blog.practices")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>


        <section className="space-y-5 w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
                {t(lang, "blog.knowledge_library")}
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                {t(lang, "blog.applied_articles_practical_guides")}
              </h3>
            </div>


            <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-mono">
              {["all", ...posts.map((post) => post.id)].map((id) => <button
    key={id}
    type="button"
    onClick={() => setCategoryFilter(id)}
    className={`px-3 py-1.5 rounded-lg cursor-pointer transition-all whitespace-nowrap shrink-0 ${categoryFilter === id ? "bg-slate-200 text-slate-950 font-bold" : "text-slate-400 hover:text-white"}`}
  >
                  {t(lang, `blog.categories.${id}`)}
                </button>)}
            </div>
          </div>

          {filteredPosts.length === 0 ? <div className="glass-panel p-8 rounded-xl border border-slate-700/80 text-center space-y-3">
              <Search className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-base font-bold text-white">
                {t(lang, "blog.no_matching_insights_found")}
              </h4>
              <p className="text-xs text-slate-400">
                {t(lang, "blog.clear_the_active_search")}
              </p>
              <button
    type="button"
    onClick={() => {
      setSearchTerm("");
      setCategoryFilter("all");
    }}
    className="py-2 px-4 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs cursor-pointer"
  >
                {t(lang, "blog.reset_filters")}
              </button>
            </div> : <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
              {filteredPosts.map((post, idx) => <div
    key={post.id}
    onClick={() => setActiveArticleId(post.id)}
    className="relative glass-panel p-5 sm:p-6 rounded-xl border border-slate-600/25 hover:border-slate-300/60 transition-all hover:shadow-[0_10px_30px_rgba(255,255,255,0.12)] cursor-pointer flex flex-col justify-between group overflow-hidden min-h-[270px]"
  >
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-slate-600 via-slate-300 to-slate-600 opacity-60 group-hover:opacity-100 transition-opacity" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                      <span className="text-slate-200 font-semibold truncate">
                        {post.category}
                      </span>
                      <span className="shrink-0 tabular-nums">
                        {post.readTime}
                      </span>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <span className="text-xs font-mono font-bold text-slate-400 tabular-nums pt-0.5">
                        0{idx + 1}.
                      </span>
                      <h4 className="text-base font-bold text-white group-hover:text-slate-200 transition-colors leading-snug line-clamp-2">
                        {post.title}
                      </h4>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate line-clamp-3 font-sans">
                      {post.summary}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{post.date}</span>
                    </span>
                    <span className="font-bold text-white flex items-center gap-1 whitespace-nowrap shrink-0">
                      <span>{t(lang, "blog.read_article")}</span>
                      <DirectionalArrow className="w-4 h-4 text-slate-300 group-hover:scale-110 transition-transform" />
                    </span>
                  </div>
                </div>)}
            </div>}
        </section>


        <section className="glass-panel p-5 sm:p-7 rounded-xl border border-slate-600/30 space-y-5 w-full">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
                {t(lang, "blog.bapractices_data_career_matrix")}
              </span>
              <h3 className="text-xl font-black text-white mt-1">
                {t(lang, "blog.8_core_roles_in")}
              </h3>
            </div>

            <button
    type="button"
    onClick={() => setActiveArticleId("post-3")}
    className="py-2 px-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-400 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
  >
              <BookOpen className="w-3.5 h-3.5 text-slate-300" />
              <span>{t(lang, "blog.open_roles_article")}</span>
            </button>
          </div>


          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {roles.map((role) => {
    const isSelected = role.id === activeRole.id;
    return <button
      key={role.id}
      type="button"
      onClick={() => setActiveRoleId(role.id)}
      className={`p-3 rounded-xl border transition-all cursor-pointer ${pickLang(lang, "text-right", "text-left")} ${isSelected ? "bg-slate-200 text-slate-950 border-white font-bold shadow-[0_0_15px_rgba(255,255,255,0.2)]" : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-500 hover:text-white"}`}
    >
                  <div className="text-xs font-bold truncate">
                    {role.title}
                  </div>
                  <div className={`text-[10px] font-mono mt-0.5 truncate ${isSelected ? "opacity-80" : "text-slate-400"}`}>
                    {t("en", `content.roles.${role.id}.title`)}
                  </div>
                </button>;
  })}
          </div>


          <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-700/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-600/20 border border-slate-600/40 text-slate-200 flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    {pickLang(lang, `${activeRole.title} (${t("en", `content.roles.${activeRole.id}.title`)})`, activeRole.title)}
                  </h4>
                  <p className="text-xs text-slate-400 font-mono">
                    {activeRole.focus}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-300">
                {activeRole.tools.map((tool, i) => <React.Fragment key={tool}>
                    {i > 0 && <span aria-hidden="true" className="text-slate-500">·</span>}
                    <span className="font-semibold">{tool}</span>
                  </React.Fragment>)}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
              {activeRole.desc}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800/80">
              {activeRole.deliverables.map((item, idx) => <div key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>{item}</span>
                </div>)}
            </div>
          </div>
        </section>


        <section className="space-y-5 w-full">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
              {t(lang, "blog.bapractices_maturity_pathway")}
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              {t(lang, "blog.from_business_analysis_to")}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
            {withText(lang, "content.pillars", FRAMEWORK_PILLARS, "step").map((pillar) => {
    const Icon = pillar.icon;
    return <div
      key={pillar.step}
      className="glass-panel p-5 sm:p-6 rounded-xl border border-slate-600/25 hover:border-slate-300/50 transition-all space-y-3 flex flex-col justify-between"
    >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-2.5 rounded-xl bg-slate-600/20 border border-slate-600/40 text-slate-200">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-sm font-black text-slate-400 tabular-nums">
                        {pillar.step}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white">
                      {pillar.title}
                    </h4>

                    <p className="text-xs text-slate-300 leading-relaxed font-sans">
                      {pillar.desc}
                    </p>
                  </div>
                </div>;
  })}
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-600/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-600/20 border border-slate-600/40 text-slate-200 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-white">
                  {t(lang, "blog.ready_to_upskill_your")}
                </h4>
                <p className="text-xs text-slate-300">
                  {t(lang, "blog.request_tailored_power_bi")}
                </p>
              </div>
            </div>

            {onOpenProposalModal && <button
    type="button"
    onClick={onOpenProposalModal}
    className="py-2.5 px-5 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 shadow-[0_0_15px_rgba(255,255,255,0.25)]"
  >
                <Send className="w-3.5 h-3.5 text-slate-950" />
                <span>{t(lang, "blog.request_advisory")}</span>
              </button>}
          </div>
        </section>
      </SlideCarousel>


      {shouldRenderReader && currentPost && <div
    data-os-modal="true"
    role="dialog"
    aria-modal="true"
    onClick={(e) => {
      if (e.target === e.currentTarget) setActiveArticleId(null);
    }}
    className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 ${isReaderClosing ? "os-backdrop-out" : "os-backdrop-in"}`}
  >
          <article
    className={`w-full max-w-3xl max-h-[86vh] glass-panel-dense rounded-xl border border-slate-600/40 shadow-[0_0_50px_rgba(255,255,255,0.2)] flex flex-col overflow-hidden ${isReaderClosing ? "os-window-out" : "os-window-in"}`}
  >

            <div className="p-4 sm:p-5 bg-slate-900/90 border-b border-slate-700/70 flex items-center justify-between gap-4 shrink-0">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-300 min-w-0">
                <span className="font-bold text-white">
                  {currentPost.category}
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{currentPost.readTime}</span>
                </span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{currentPost.date}</span>
                </span>
              </div>

              <button
    type="button"
    onClick={() => setActiveArticleId(null)}
    aria-label={t(lang, "blog.close_article")}
    className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shrink-0"
  >
                <X className="w-4 h-4" />
              </button>
            </div>


            <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-white leading-snug">
                {currentPost.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pb-3 border-b border-slate-800/80">
                {currentPost.summary}
              </p>

              <div className="space-y-3">
                {renderFormattedArticle(currentPost.content)}
              </div>
            </div>


            <div className="p-3.5 sm:p-4 bg-slate-900/90 border-t border-slate-700/70 flex items-center justify-between gap-2 shrink-0 text-xs">
              <div className="flex items-center gap-2">
                <button
    type="button"
    onClick={() => {
      const prevIdx = (currentPostIndex - 1 + posts.length) % posts.length;
      setActiveArticleId(posts[prevIdx].id);
    }}
    className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
  >
                  {pickLang(lang, <ArrowRight className="w-3.5 h-3.5" />, <ArrowLeft className="w-3.5 h-3.5" />)}
                  <span>{t(lang, "blog.previous")}</span>
                </button>

                <button
    type="button"
    onClick={() => {
      const nextIdx = (currentPostIndex + 1) % posts.length;
      setActiveArticleId(posts[nextIdx].id);
    }}
    className="py-1.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
  >
                  <span>{t(lang, "blog.next")}</span>
                  {pickLang(lang, <ArrowLeft className="w-3.5 h-3.5" />, <ArrowRight className="w-3.5 h-3.5" />)}
                </button>
              </div>

              <button
    type="button"
    onClick={() => setActiveArticleId(null)}
    className="py-1.5 px-4 rounded-xl bg-slate-200 hover:bg-white text-slate-950 font-bold cursor-pointer whitespace-nowrap"
  >
                {t(lang, "blog.back_to_hub")}
              </button>
            </div>
          </article>
        </div>}
    </>;
};
export {
  BlogView
};
