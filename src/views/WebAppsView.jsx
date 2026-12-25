import { useState } from "react";
import { t } from "../lib/lang";
import { SlideCarousel } from "../components/SlideCarousel";
import {
  Layout,
  Code2,
  ShieldCheck,
  Server,
  Lock,
  Globe,
  Send,
  Download,
  CheckCircle2
} from "lucide-react";
const WebAppsView = ({
  lang,
  onOpenProposalModal,
  onOpenCatalogModal
}) => {
  const [activeTab, setActiveTab] = useState("portals");
  const WEB_APP_TYPES = [
    {
      id: "portals",
      titleKey: "webapps.types.portals.title",
      bodyKey: "webapps.types.portals.body",
      icon: Layout,
      tags: ["React 18", "TypeScript", "Tailwind", "Responsive"]
    },
    {
      id: "microservices",
      titleKey: "webapps.types.microservices.title",
      bodyKey: "webapps.types.microservices.body",
      icon: Server,
      tags: ["Docker", "Kubernetes", "Node.js", "Redis"]
    },
    {
      id: "security",
      titleKey: "webapps.types.security.title",
      bodyKey: "webapps.types.security.body",
      icon: ShieldCheck,
      tags: ["OAuth2", "JWT", "AES-256", "Audit Trail"]
    },
    {
      id: "api",
      titleKey: "webapps.types.api.title",
      bodyKey: "webapps.types.api.body",
      icon: Code2,
      tags: ["REST", "GraphQL", "Swagger", "WebSockets"]
    }
  ];
  return <SlideCarousel>
      

      <section className="relative glass-panel p-6 sm:p-8 rounded-xl border border-slate-700 overflow-hidden w-full">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600" />
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-slate-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono">
            <Layout className="w-4 h-4 text-slate-300 animate-pulse" />
            <span>{t(lang, "webapps.chip")}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
            {t(lang, "webapps.title")}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed hover-electric-vibrate font-sans">
            {t(lang, "webapps.body")}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
    onClick={onOpenProposalModal}
    className="py-3 px-6 rounded-xl bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 hover:from-white hover:to-slate-200 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md cursor-pointer"
  >
              <Send className="w-4 h-4 text-slate-950" />
              <span>{t(lang, "webapps.order")}</span>
            </button>

            <button
    onClick={onOpenCatalogModal}
    className="py-3 px-6 rounded-xl bg-slate-900 text-slate-200 hover:text-white border border-slate-700 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
  >
              <Download className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "webapps.catalog")}</span>
            </button>
          </div>
        </div>
      </section>


      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {WEB_APP_TYPES.slice(0, 2).map((app) => {
    const Icon = app.icon;
    return <div
      key={app.id}
      className="glass-panel p-6 rounded-xl border border-slate-800 hover:border-slate-600 transition-all space-y-4 group h-[300px] flex flex-col justify-between"
    >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-slate-200" />
                </div>
                <span className="text-[10px] font-mono bg-slate-950 px-2.5 py-1 rounded-full text-slate-400 border border-slate-800">
                  ENTERPRISE GRADE
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors line-clamp-1">
                  {t(lang, app.titleKey)}
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed hover-electric-vibrate line-clamp-3">
                  {t(lang, app.bodyKey)}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80 mt-auto">
                {app.tags.map((tag, idx) => <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-900 text-slate-300 border border-slate-800">
                    {tag}
                  </span>)}
              </div>
            </div>;
  })}
      </section>


      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {WEB_APP_TYPES.slice(2, 4).map((app) => {
    const Icon = app.icon;
    return <div
      key={app.id}
      className="glass-panel p-6 rounded-xl border border-slate-800 hover:border-slate-600 transition-all space-y-4 group h-[300px] flex flex-col justify-between"
    >
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-slate-200" />
                </div>
                <span className="text-[10px] font-mono bg-slate-950 px-2.5 py-1 rounded-full text-slate-400 border border-slate-800">
                  ENTERPRISE GRADE
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors line-clamp-1">
                  {t(lang, app.titleKey)}
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed hover-electric-vibrate line-clamp-3">
                  {t(lang, app.bodyKey)}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80 mt-auto">
                {app.tags.map((tag, idx) => <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-slate-900 text-slate-300 border border-slate-800">
                    {tag}
                  </span>)}
              </div>
            </div>;
  })}
      </section>


      <section className="glass-panel p-6 sm:p-8 rounded-xl border border-slate-800 space-y-6 w-full">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-mono text-slate-400 uppercase font-bold">
            {t(lang, "webapps.stack_chip")}
          </span>
          <h3 className="text-xl font-black text-white">
            {t(lang, "webapps.stack_title")}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
              <Globe className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "webapps.stack_front")}</span>
            </div>
            <ul className="text-xs text-slate-400 space-y-1.5 font-mono">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> React 18 / Next.js</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> TypeScript Type Safety</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Tailwind CSS UI Systems</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> PWA / Mobile Responsive</li>
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
              <Server className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "webapps.stack_back")}</span>
            </div>
            <ul className="text-xs text-slate-400 space-y-1.5 font-mono">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Node.js / Express / NestJS</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> PostgreSQL & MongoDB</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Redis In-Memory Caching</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> RabbitMQ Message Broker</li>
            </ul>
          </div>

          <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-slate-200 font-bold text-sm">
              <Lock className="w-4 h-4 text-slate-300" />
              <span>{t(lang, "webapps.stack_ops")}</span>
            </div>
            <ul className="text-xs text-slate-400 space-y-1.5 font-mono">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Docker Containerization</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> CI/CD Automated Pipeline</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> TLS 1.3 / SSL Encryption</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Automated Daily Backups</li>
            </ul>
          </div>
        </div>
      </section>

    </SlideCarousel>;
};
export {
  WebAppsView
};
