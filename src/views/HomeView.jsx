import { useState, useEffect } from "react";
import { pickLang, t, withText } from "../lib/lang";
import {
  BarChart2,
  Layout,
  GitMerge,
  ArrowUpLeft,
  Users,
  FolderCheck,
  BarChart3,
  Cpu,
  Target,
  Handshake,
  Layers,
  Globe,
  Sparkles,
  CheckCircle2
} from "lucide-react";
import { AiInteractionRing } from "../components/AiInteractionRing";
import { BiometricSecurityBadge } from "../components/BiometricSecurityBadge";
import { SmartPromptInput } from "../components/SmartPromptInput";
import { HeroVideos } from "../components/HeroVideos";
import { SlideCarousel } from "../components/SlideCarousel";
import {
  PERSOL_METRICS,
  PERSOL_CLIENTS,
  CORE_VALUES,
  MAIN_SERVICES,
  BLOG_POSTS
} from "../data/persolContent";
const HomeView = ({
  lang,
  setCurrentTab,
  onOpenAiPortal,
  onOpenProposalModal,
  onSelectArticle,
  lite,
  onToggleLite
}) => {
  const [typedSubtitle, setTypedSubtitle] = useState("");
  const [typedDesc, setTypedDesc] = useState("");
  useEffect(() => {
    const subStr = t(lang, "home.hero_subtitle");
    const descStr = t(lang, "home.hero_desc");
    let cancelled = false;
    let subIndex = 1;
    let descIndex = 4;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedSubtitle(subStr);
      setTypedDesc(descStr);
      return;
    }
    setTypedSubtitle(subStr.slice(0, subIndex));
    setTypedDesc(descStr.slice(0, descIndex));
    const subInterval = setInterval(() => {
      if (cancelled) return;
      if (subIndex < subStr.length) {
        subIndex++;
        setTypedSubtitle(subStr.slice(0, subIndex));
      } else {
        clearInterval(subInterval);
      }
    }, 20);
    const descInterval = setInterval(() => {
      if (cancelled) return;
      if (descIndex < descStr.length) {
        descIndex += 3;
        setTypedDesc(descStr.slice(0, descIndex));
      } else {
        clearInterval(descInterval);
      }
    }, 14);
    return () => {
      cancelled = true;
      clearInterval(subInterval);
      clearInterval(descInterval);
    };
  }, [lang]);
  return <SlideCarousel>

      <section className="relative w-full">

        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-48 bg-slate-300/10 rounded-full blur-3xl pointer-events-none" />

        <div className={`grid grid-cols-1 md:grid-cols-12 gap-5 items-center ${lite ? "lg:gap-7" : "lg:gap-10"}`}>
          

          <div className={`space-y-3.5 sm:space-y-4 ${lite ? "md:col-span-7" : "md:col-span-6 lg:col-span-5"}`}>
            

            <div className="hero-eyebrow-badge inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-600 text-slate-200 text-[11px] font-mono">
              <Sparkles className="w-3.5 h-3.5 text-slate-300 animate-pulse" />
              <span>{t(lang, "home.pioneering_digital_transformation_enterprise")}</span>
            </div>


            <h1 className={`${lite ? "" : "xl:text-5xl xl:leading-[1.25] "}text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight`}>
              {t(lang, "home.hero_title")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">{t(lang, "home.hero_highlight")}</span>
            </h1>


            <h2 data-full={t(lang, "home.hero_subtitle")} className="grid text-xs sm:text-sm lg:text-base font-bold text-slate-300 min-h-[1.35rem] after:content-[attr(data-full)] after:invisible after:[grid-area:1/1] after:pe-2">
              <span className="sr-only">{t(lang, "home.hero_subtitle")}</span>
              <span aria-hidden="true" className="[grid-area:1/1]">{typedSubtitle}<span className="animate-pulse ms-1 inline-block w-1 h-4 bg-slate-300 align-middle" /></span>
            </h2>


            <p data-full={t(lang, "home.hero_desc")} className="grid text-xs sm:text-[13px] text-slate-300 leading-relaxed hover-electric-vibrate max-w-2xl font-sans min-h-[2.75rem] after:content-[attr(data-full)] after:invisible after:[grid-area:1/1]">
              <span className="sr-only">{t(lang, "home.hero_desc")}</span>
              <span aria-hidden="true" className="[grid-area:1/1]">{typedDesc}</span>
            </p>


            <div className={`text-[11px] font-mono pt-0.5 ${lite ? "flex flex-wrap gap-1.5" : "grid grid-cols-2 gap-2 text-center [&>span]:py-2"}`}>
              <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-200 border border-slate-700">
                {t(lang, "home.ai_solutions")}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-200 border border-slate-700">
                {t(lang, "home.web_applications")}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-200 border border-slate-700">
                {t(lang, "home.bi_intelligence")}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-200 border border-slate-700">
                {t(lang, "home.process_systems")}
              </span>
            </div>
          </div>


          <div className={`space-y-2.5 ${lite ? "md:col-span-5" : "md:col-span-6 lg:col-span-7"}`}>
            {lite ? <>
              <BiometricSecurityBadge lang={lang} />
              <AiInteractionRing lang={lang} onRingClick={onOpenAiPortal} />
              <button type="button" onClick={onToggleLite} className="sm:hidden w-full px-2.5 py-1.5 rounded-lg border bg-slate-900/80 text-slate-200 border-slate-700 text-[11px] font-bold cursor-pointer">{t(lang, "videos.full")}</button>
            </> : <HeroVideos lang={lang} play={lite === false} onLite={onToggleLite} />}
          </div>
        </div>
      </section>


      <section className="w-full">
        <SmartPromptInput lang={lang} onSubmitPrompt={onOpenAiPortal} />
      </section>


      <section className="space-y-4 w-full">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-slate-300" />
            <span>{t(lang, "home.key_enterprise_metrics_telemetry")}</span>
          </h2>
          <span className="text-xs font-mono text-slate-300">{t(lang, "home.live_uptime_monitor")}</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {withText(lang, "content.metrics", PERSOL_METRICS).map((metric) => <div
    key={metric.id}
    className="glass-panel p-4 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] group"
  >
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold text-slate-300">
                  {metric.label}
                </span>
                <span className="p-1.5 rounded-lg bg-slate-600/10 text-slate-300 border border-slate-600/30">
                  {metric.id === "users" && <Users className="w-4 h-4" />}
                  {metric.id === "projects" && <FolderCheck className="w-4 h-4" />}
                  {metric.id === "dashboards" && <BarChart3 className="w-4 h-4" />}
                  {metric.id === "services" && <Cpu className="w-4 h-4" />}
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-black text-white font-['Orbitron',sans-serif] group-hover:text-slate-200 transition-colors">
                  {metric.value}
                </span>
                <span className="text-[10px] font-mono font-bold text-slate-300 bg-slate-600/10 px-2 py-0.5 rounded-lg border border-slate-600/30">
                  {metric.change}
                </span>
              </div>

              <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">
                {metric.subtext}
              </p>
            </div>)}
        </div>
      </section>


      <section className="space-y-6 w-full">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
            {t(lang, "home.core_values_approach")}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            {t(lang, "home.services_along_digital_transformation")}
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            {t(lang, "home.making_change_meaningful_through")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {withText(lang, "content.values", CORE_VALUES).map((val) => <div
    key={val.id}
    className="glass-panel p-5 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition hover:shadow-[0_8px_30px_rgba(255,255,255,0.15)] group"
  >
              <div className="p-3 rounded-lg bg-slate-600/15 text-slate-200 border border-slate-300/30 w-fit mb-4 group-hover:scale-110 transition-transform">
                {val.id === 1 && <Target className="w-6 h-6 text-slate-300" />}
                {val.id === 2 && <Handshake className="w-6 h-6 text-slate-300" />}
                {val.id === 3 && <Layers className="w-6 h-6 text-slate-300" />}
                {val.id === 4 && <Globe className="w-6 h-6 text-slate-300" />}
              </div>

              <h3 className="text-sm font-bold text-white mb-2 group-hover:text-slate-200 transition-colors">
                {val.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed hover-electric-vibrate font-sans">
                {val.desc}
              </p>
            </div>)}
        </div>
      </section>


      <section className="space-y-6 w-full">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
              {t(lang, "home.core_service_modules")}
            </span>
            <h2 className="text-xl font-black text-white mt-1">
              {t(lang, "home.web_solutions_bpm")}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {withText(lang, "content.services", MAIN_SERVICES).slice(2, 4).map((srv) => <div
    key={srv.id}
    className="glass-panel p-6 rounded-lg border border-slate-600/25 hover:border-slate-300/60 transition hover:shadow-[0_10px_35px_rgba(255,255,255,0.15)] flex flex-col justify-between group min-h-[380px]"
  >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-600/30 text-slate-300 group-hover:border-slate-300 transition-colors">
                    {srv.id === "ai-solutions" && <Cpu className="w-6 h-6" />}
                    {srv.id === "bi-solutions" && <BarChart2 className="w-6 h-6" />}
                    {srv.id === "web-apps" && <Layout className="w-6 h-6" />}
                    {srv.id === "bpm-solutions" && <GitMerge className="w-6 h-6" />}
                  </div>

                  <span className="text-[11px] font-mono text-slate-300 bg-slate-600/10 px-2.5 py-1 rounded-lg border border-slate-600/30">
                    PERSOL CORE
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">
                  {srv.title}
                </h3>

                <p className="text-xs font-bold text-slate-300">
                  {srv.subtitle}
                </p>

                <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate font-sans line-clamp-3">
                  {srv.shortDesc}
                </p>

                <div className="pt-2 space-y-1.5 text-xs text-slate-300">
                  {srv.highlights.slice(0, 3).map((item, idx) => <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      <span>{item}</span>
                    </div>)}
                </div>
              </div>

              <div className="pt-5 mt-auto border-t border-slate-800 flex items-center justify-between">
                <button
    onClick={() => srv.tabKey && setCurrentTab(srv.tabKey)}
    className="text-xs font-bold text-slate-200 hover:text-slate-100 flex items-center gap-1 py-1 -my-1 cursor-pointer"
  >
                  <span>{t(lang, "home.view_full_service_specs")}</span>
                  <ArrowUpLeft className="w-4 h-4 text-slate-300" />
                </button>

                <button
    onClick={onOpenProposalModal}
    className="text-xs py-1.5 px-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 font-semibold cursor-pointer"
  >
                  {t(lang, "home.get_proposal")}
                </button>
              </div>
            </div>)}
        </div>
      </section>


      <section className="space-y-6 w-full">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
              {t(lang, "home.smart_service_modules")}
            </span>
            <h2 className="text-xl font-black text-white mt-1">
              {t(lang, "home.artificial_business_intelligence")}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {withText(lang, "content.services", MAIN_SERVICES).slice(0, 2).map((srv) => <div
    key={srv.id}
    className="glass-panel p-6 rounded-lg border border-slate-600/25 hover:border-slate-300/60 transition hover:shadow-[0_10px_35px_rgba(255,255,255,0.15)] flex flex-col justify-between group min-h-[380px]"
  >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-600/30 text-slate-300 group-hover:border-slate-300 transition-colors">
                    {srv.id === "ai-solutions" && <Cpu className="w-6 h-6" />}
                    {srv.id === "bi-solutions" && <BarChart2 className="w-6 h-6" />}
                    {srv.id === "web-apps" && <Layout className="w-6 h-6" />}
                    {srv.id === "bpm-solutions" && <GitMerge className="w-6 h-6" />}
                  </div>

                  <span className="text-[11px] font-mono text-slate-300 bg-slate-600/10 px-2.5 py-1 rounded-lg border border-slate-600/30">
                    PERSOL SMART
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">
                  {srv.title}
                </h3>

                <p className="text-xs font-bold text-slate-300">
                  {srv.subtitle}
                </p>

                <p className="text-xs text-slate-300 leading-relaxed hover-electric-vibrate font-sans line-clamp-3">
                  {srv.shortDesc}
                </p>

                <div className="pt-2 space-y-1.5 text-xs text-slate-300">
                  {srv.highlights.slice(0, 3).map((item, idx) => <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                      <span>{item}</span>
                    </div>)}
                </div>
              </div>

              <div className="pt-5 mt-auto border-t border-slate-800 flex items-center justify-between">
                <button
    onClick={() => srv.tabKey && setCurrentTab(srv.tabKey)}
    className="text-xs font-bold text-slate-200 hover:text-slate-100 flex items-center gap-1 py-1 -my-1 cursor-pointer"
  >
                  <span>{t(lang, "home.view_full_service_specs")}</span>
                  <ArrowUpLeft className="w-4 h-4 text-slate-300" />
                </button>

                <button
    onClick={onOpenProposalModal}
    className="text-xs py-1.5 px-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700 font-semibold cursor-pointer"
  >
                  {t(lang, "home.get_proposal")}
                </button>
              </div>
            </div>)}
        </div>
      </section>


      <section className="glass-panel p-6 rounded-lg border border-slate-600/20 w-full">
        <div className="text-center mb-5">
          <span className="text-xs font-mono text-slate-300 uppercase tracking-widest font-bold">
            {t(lang, "home.partner_organizations_clients")}
          </span>
          <p className="text-xs text-slate-400 mt-1">
            {t(lang, "home.proudly_partner_of_enterprise")}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {withText(lang, "content.clients", PERSOL_CLIENTS, "logoTag").map((client, idx) => <div
    key={idx}
    className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-center hover:border-slate-600/40 hover:bg-slate-600/10 transition cursor-default group"
  >
              <div aria-hidden="true" className="w-8 h-8 mx-auto mb-1.5 rounded-lg bg-slate-800 group-hover:bg-slate-600/20 text-slate-200 font-mono text-xs font-bold flex items-center justify-center border border-slate-700">
                {client.logoTag}
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-slate-100 block">
                {client.name}
              </span>
            </div>)}
        </div>
      </section>


      <section className="space-y-4 w-full">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-slate-300 uppercase font-bold">
              {t(lang, "home.knowledge_base_blog")}
            </span>
            <h2 className="text-xl font-black text-white mt-0.5">
              {t(lang, "home.latest_insights_learning_articles")}
            </h2>
          </div>

          <button
    onClick={() => setCurrentTab("blog")}
    className="text-xs text-slate-200 hover:text-slate-100 font-bold flex items-center gap-1 py-1 -my-1 cursor-pointer"
  >
            <span>{t(lang, "home.view_all_articles")}</span>
            <ArrowUpLeft className="w-4 h-4 text-slate-300 inline" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {withText(lang, "content.posts", BLOG_POSTS).map((post) => <div
    key={post.id}
    onClick={() => {
      onSelectArticle(post.id);
      setCurrentTab("blog");
    }}
    className="glass-panel p-5 rounded-lg border border-slate-600/20 hover:border-slate-300/50 transition hover:shadow-[0_8px_30px_rgba(255,255,255,0.15)] cursor-pointer flex flex-col justify-between group"
  >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="px-2 py-0.5 rounded-lg bg-slate-600/10 text-slate-200 border border-slate-600/30">
                    {post.category}
                  </span>
                  <span>{post.readTime}</span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-slate-200 transition-colors leading-snug">
                  {post.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed hover-electric-vibrate line-clamp-3">
                  {post.summary}
                </p>
              </div>

              <button type="button" aria-label={`${t(lang, "home.read_full_article")}: ${post.title}`} className="w-full pt-4 mt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300 font-semibold cursor-pointer">
                <span>{t(lang, "home.read_full_article")}</span>
                <ArrowUpLeft className="w-4 h-4 text-slate-300 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>)}
        </div>
      </section>

    </SlideCarousel>;
};
export {
  HomeView
};
