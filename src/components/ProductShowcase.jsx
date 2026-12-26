import { createContext, useContext } from "react";
import { Download, ExternalLink, MonitorPlay } from "lucide-react";
import { t } from "../lib/lang";
import { PRODUCTS } from "../data/products";

const CatalogContext = createContext(() => {});
const STYLE = "aria-disabled:opacity-50 aria-disabled:cursor-not-allowed py-3 px-4 rounded-lg bg-slate-900 text-slate-200 hover:text-white border border-slate-700 text-xs sm:text-sm font-bold flex items-center gap-2";

const ProductShowcase = ({ lang, id }) => {
  const openCatalog = useContext(CatalogContext);
  const { catalogUrl, demoUrl } = PRODUCTS[id];
  const name = t(lang, `products.${id}.name`).split(" (")[0];
  const links = [
    { href: `/products/${id}.html`, Icon: ExternalLink, label: `${t(lang, "products.view")} ${name}` },
    { onClick: catalogUrl && (() => openCatalog(id)), Icon: Download,label: `${t(lang, "products.catalog")} ${name}${catalogUrl ? "" : ` — ${t(lang, "products.soon")}`}` },
    ...(demoUrl ? [{ href: demoUrl, Icon: MonitorPlay, label: `${t(lang, "products.demo")} ${name}` }] : []),
  ];
  return links.map(({ href, onClick, Icon, label }) => {
    const Tag = href ? "a" : "button";
    const props = href ? { href, target: "_blank", rel: "noreferrer" } : { type: "button", onClick, disabled: !onClick, "aria-disabled": !onClick };
    return <Tag key={label} {...props} className={`${STYLE} cursor-pointer`}>
        <Icon className="w-4 h-4 text-slate-300" />
        <span>{label}</span>
      </Tag>;
  });
};

export { CatalogContext, ProductShowcase };
