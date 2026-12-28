import { IconArt } from "./IconArt";
import { ProductShowcase } from "./ProductShowcase";
import { CheckItem } from "./CheckItem";
import { t } from "../lib/lang";
import { DEMOS } from "../data/products";

const ICONS = { porterra: "box-in", "porterra-lite": "box-out", winterra: "users", "ai-assistant": "bot", "document-manager": "document", dataterra: "pie" };
const COLUMNS = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

function ProductCards({ lang, prefix = "webapps", onRequest }) {
  const products = t(lang, `${prefix}.products`);
  return <section className="w-full space-y-3">
      <h2 className="text-base font-bold text-white text-center">{t(lang, `${prefix}.productsTitle`)}</h2>
      <div className={`grid grid-cols-1 gap-4 ${COLUMNS[products.length]}`}>
        {products.map((product, index) =><div key={product.id} className={`art-step glass-panel p-4 rounded-lg border border-slate-600/25 hover:border-slate-300/60 transition flex flex-col gap-2`} style={{ animationDelay: `${index * 0.2}s` }}>
            <div className="flex items-center gap-3">
              <div className="icon-tile p-1.5"><IconArt name={ICONS[product.id]} size="lg" /></div>
              <h3 className="text-sm font-bold text-white">{product.name}</h3>
              {product.badge && <span className="ms-auto px-2 py-0.5 rounded-lg border border-slate-600 text-[10px] font-mono text-slate-300">{product.badge}</span>}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{product.desc}</p>
            <ul className={products.length === 1 ? "grid sm:grid-cols-2 gap-1" : "space-y-1"}>
              {product.points.map((point) => <CheckItem key={point} className="text-slate-400">{point}</CheckItem>)}
            </ul>
            <div className="pt-2 mt-auto border-t border-slate-800 flex flex-wrap gap-1.5">
              <ProductShowcase lang={lang} id={product.id} compact />
              {onRequest && !DEMOS[product.id] && <button type="button" onClick={onRequest} className="py-1.5 px-2.5 rounded-lg bg-slate-900 text-slate-200 hover:text-white border border-slate-700 text-[11px] font-bold cursor-pointer">
                  {t(lang, "home.get_proposal")}
                </button>}
            </div>
          </div>)}
      </div>
    </section>;
}

export { ProductCards };
