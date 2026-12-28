import { createContext, useContext } from "react";
import { IconArt } from "./IconArt";
import { t } from "../lib/lang";
import { DEMOS, PRODUCTS } from "../data/products";

const CatalogContext = createContext(() => {});
const STYLE = "aria-disabled:opacity-50 aria-disabled:cursor-not-allowed rounded-lg bg-slate-900 text-slate-200 hover:text-white border border-slate-700 font-bold flex items-center";
const SIZE = "py-3 px-4 text-xs sm:text-sm gap-2";
const COMPACT = "py-1.5 px-2.5 text-[11px] gap-1.5";

const ProductShowcase = ({ lang, id, compact }) => {
  const openCatalog = useContext(CatalogContext);
  const product = PRODUCTS[id];
  const name = t(lang, `products.${id}.name`).split(" (")[0];
  const links = [
    ...(product ? [
      { href: `/products/${id}.html`, icon: "external", label: `${t(lang, "products.view")} ${name}` },
      { onClick: product.catalogUrl && (() => openCatalog(id)), icon: "download", label: `${t(lang, "products.catalog")} ${name}${product.catalogUrl ? "" : ` — ${t(lang, "products.soon")}`}` },
    ] : []),
    ...(DEMOS[id] ? [{ href: DEMOS[id], icon: "demo", label: `${t(lang, "products.demo")} ${name}` }] : []),
  ];
  return links.map(({ href, onClick, icon, label }) => {
    const Tag = href ? "a" : "button";
    const props = href ? { href, target: "_blank", rel: "noreferrer" } : { type: "button", onClick, disabled: !onClick, "aria-disabled": !onClick };
    return <Tag key={label} {...props} className={`${STYLE} ${compact ? COMPACT : SIZE} cursor-pointer`}>
        <IconArt name={icon} still className="text-slate-300" />
        <span>{label}</span>
      </Tag>;
  });
};

export { CatalogContext, ProductShowcase };
