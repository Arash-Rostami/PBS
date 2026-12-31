import { useState, useEffect } from "react";
import { t } from "../lib/lang";
import { IconArt } from "../components/IconArt";
import { AiInteractionRing } from "../components/AiInteractionRing";
import { BiometricSecurityBadge } from "../components/BiometricSecurityBadge";
import { HeroVideos } from "../components/HeroVideos";
import { SlideCarousel } from "../components/SlideCarousel";
import { HomeProof } from "../components/home/HomeProof";
import { HomeServices } from "../components/home/HomeServices";
import { HomeWhy } from "../components/home/HomeWhy";
import { HomeStory } from "../components/home/HomeStory";
import { HomeTeam } from "../components/home/HomeTeam";
import { CtaButtons } from "../components/CtaBand";
const HomeView = ({
  lang,
  setCurrentTab,
  onOpenAiPortal,
  onOpenProposalModal,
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
            

            <div className="hero-eyebrow-badge hidden sm:inline-flexitems-center gap-2 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-600 text-slate-200 text-[11px] font-mono">
              <IconArt name="sparkles" size="xs" className="animate-pulse" />
              <span>{t(lang, "home.pioneering_digital_transformation_enterprise")}</span>
            </div>


            <h1 className={`${lite ? "" : "xl:text-5xl xl:leading-[1.25] "}text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight`}>
              {t(lang, "home.hero_title")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">{t(lang, "home.hero_highlight")}</span>
            </h1>


            <h2 data-full={t(lang, "home.hero_subtitle")} className="grid text-xs sm:text-sm lg:text-base font-bold text-slate-300 min-h-[1.35rem] after:content-[attr(data-full)] after:invisible after:[grid-area:1/1] after:pe-2">
              <span className="sr-only">{t(lang, "home.hero_subtitle")}</span>
              <span aria-hidden="true" className="[grid-area:1/1]">{typedSubtitle}{typedSubtitle !== t(lang, "home.hero_subtitle") && <span className="animate-pulse ms-1 inline-block w-1 h-4 bg-slate-300 align-middle" />}</span>
            </h2>


            <p data-full={t(lang, "home.hero_desc")} className="grid text-xs sm:text-[13px] text-slate-300 leading-relaxed hover-electric-vibrate max-w-2xl font-sans min-h-[2.75rem] after:content-[attr(data-full)] after:invisible after:[grid-area:1/1]">
              <span className="sr-only">{t(lang, "home.hero_desc")}</span>
              <span aria-hidden="true" className="[grid-area:1/1]">{typedDesc}</span>
            </p>


            <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
              <CtaButtons lang={lang} setCurrentTab={setCurrentTab} onOpenProposalModal={onOpenProposalModal} />
            </div>
          </div>


          <div className={`space-y-2.5 ${lite ? "md:col-span-5" : "order-first md:order-none md:col-span-6 lg:col-span-7"}`}>
            {lite ? <>
              <BiometricSecurityBadge lang={lang} />
              <AiInteractionRing lang={lang} onRingClick={onOpenAiPortal} />
              <button type="button" onClick={onToggleLite} className="sm:hidden w-full px-2.5 py-1.5 rounded-lg border bg-slate-900/80 text-slate-200 border-slate-700 text-[11px] font-bold cursor-pointer">{t(lang, "videos.full")}</button>
            </> : <HeroVideos lang={lang} play={lite === false} />}
          </div>
        </div>
      </section>


      <HomeProof lang={lang} onOpenProposalModal={onOpenProposalModal} />

      <HomeServices lang={lang} setCurrentTab={setCurrentTab} onOpenProposalModal={onOpenProposalModal} />

      <HomeWhy lang={lang} />

      <HomeStory lang={lang} />

      <HomeTeam lang={lang} setCurrentTab={setCurrentTab} onOpenProposalModal={onOpenProposalModal} />

    </SlideCarousel>;
};
export {
  HomeView
};
