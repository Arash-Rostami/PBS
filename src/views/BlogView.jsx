import { useState } from "react";
import dynamic from "next/dynamic";
import { pickLang, t, withText } from "../lib/lang";
import { IconArt } from "../components/IconArt";
import { SlideCarousel } from "../components/SlideCarousel";
import { IconInput } from "../components/IconInput";
import { SlideHero } from "../components/SlideHero";
import { ArticleCover } from "../components/ArticleArt";
import { Ticker } from "../components/FeatureTicker";
import { BLOG_POSTS } from "../data/persolContent";
import { CardLine } from "../components/CardLine";
import { SMALL_BUTTON } from "../lib/ui";
const ArticleReader = dynamic(() => import("../components/ArticleReader").then((m) => m.ArticleReader), {
  loading: () => <div className="h-[28rem]" />
});
const BlogView = ({ lang, onOpenProposalModal }) => {
  const [activeArticleId, setActiveArticleId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const posts = withText(lang, "content.posts", BLOG_POSTS);
  const currentPostIndex = posts.findIndex((p) => p.id === activeArticleId);
  const currentPost = currentPostIndex >= 0 ? posts[currentPostIndex] : null;
  const term = searchTerm.trim().toLowerCase();
  const filteredPosts = posts.filter((p) => [p.title, p.summary, p.category].some((text) => text.toLowerCase().includes(term)));
  const directionalArrow = pickLang(lang, "arrow-up-left", "arrow-up-right");
  if (currentPost) return <SlideCarousel>
      <ArticleReader key={currentPost.id} lang={lang} post={currentPost} onBack={() => setActiveArticleId(null)} onNext={() => setActiveArticleId(posts[(currentPostIndex + 1) % posts.length].id)} onOpenProposalModal={onOpenProposalModal} />
    </SlideCarousel>;
  const scrolls = filteredPosts.length > 3;
  const card = (post, copy) => <div
    onClick={() => setActiveArticleId(post.id)}
    className="relative h-full w-full glass-panel p-5 rounded-lg border border-slate-600/25 hover:border-slate-300/60 transition cursor-pointer flex flex-col justify-between group overflow-hidden min-h-[270px]"
  >
      <CardLine hover />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <span className="text-slate-200 font-semibold truncate">{post.category}</span>
          <span className="shrink-0 tabular-nums">{post.readTime}</span>
        </div>
        <div className="py-1">
          <ArticleCover id={post.id} />
        </div>
        <h3 className="text-base font-bold text-white group-hover:text-slate-200 transition-colors leading-snug line-clamp-2">{post.title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 font-sans">{post.summary}</p>
      </div>

      <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
          <IconArt name="calendar" size="xs" />
          <span>{post.date}</span>
        </span>
        <button type="button" tabIndex={copy ? -1 : undefined} aria-label={`${t(lang, "blog.read_article")}: ${post.title}`} className="font-bold text-white flex items-center gap-1 py-1 -my-1 whitespace-nowrap shrink-0 cursor-pointer">
          <span>{t(lang, "blog.read_article")}</span>
          <IconArt name={directionalArrow} still className="text-slate-300 group-hover:scale-110 transition-transform" />
        </button>
      </div>
    </div>;
  return <SlideCarousel>
      <div className="space-y-4 w-full">
          <SlideHero icon="book" chip={t(lang, "blog.persol_business_knowledge_insights")} title={`${t(lang, "blog.hero_title")} ${t(lang, "blog.hero_highlight")}`} body={t(lang, "blog.from_core_data_architecture")} below={<div role="search" className="relative w-full pt-2">
              <IconInput icon="search" aria-label={t(lang, "blog.search_insights_e_g")} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t(lang, "blog.search_insights_e_g")} className="py-3.5 sm:text-base pe-12 focus:shadow-[0_0_28px_rgba(var(--theme-glow-rgb),0.35)]" />
              {searchTerm && <button type="button" aria-label={t(lang, "blog.reset_filters")} onClick={() => setSearchTerm("")} className="absolute end-2 bottom-2.5 w-8 h-8 rounded-lg border border-slate-700 hover:border-slate-400 text-slate-300 flex items-center justify-center cursor-pointer">
                  <IconArt name="close" size="xs" still />
                </button>}
            </div>} />

          {filteredPosts.length === 0 ? <div className="glass-panel p-8 rounded-lg border border-slate-700/80 text-center space-y-3">
              <IconArt name="search" size="lg" className="mx-auto" />
              <h3 className="text-base font-bold text-white">
                {t(lang, "blog.no_matching_insights_found")}
              </h3>
              <p className="text-xs text-slate-400">
                {t(lang, "blog.clear_the_active_search")}
              </p>
              <button
    type="button"
    onClick={() => setSearchTerm("")}
    className={SMALL_BUTTON}
  >
                {t(lang, "blog.reset_filters")}
              </button>
            </div> : <>
              <div className="blog-feed-mobile relative sm:hidden h-[560px] overflow-y-auto overflow-x-hidden mobile-scroll-feed snap-y snap-proximity space-y-4 pe-1">
                {filteredPosts.map((post) => <div key={post.id} className="w-full snap-start">{card(post)}</div>)}
              </div>
              <div className="blog-feed-desktop hidden sm:block w-full">
                {scrolls ? <Ticker items={pickLang(lang, [...filteredPosts].reverse(), filteredPosts)} itemClass="flex w-72 shrink-0">
              {(post, index, copy) => card(post, copy)}
            </Ticker> : <div className="flex flex-wrap justify-center gap-4 w-full">
              {filteredPosts.map((post) => <div key={post.id} className="flex w-72">{card(post)}</div>)}
            </div>}
              </div>
            </>}
      </div>
    </SlideCarousel>;
};
export {
  BlogView
};
