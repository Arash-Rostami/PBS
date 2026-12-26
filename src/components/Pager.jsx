import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { t, toLocalizedDigits } from "../lib/lang";
import { IconInput } from "./IconInput";

export const PAGE_SIZES = [10, 20, 50];

const Pager = ({ page, pages, size, onPage, onSize, lang }) => <nav aria-label={t(lang, "admin.pages")} className="flex flex-wrap items-center justify-between gap-2 shrink-0">
    <div className="flex items-center gap-1.5">
      {[["first", ChevronsLeft, 1], ["previous", ChevronLeft, page - 1], ["next", ChevronRight, page + 1], ["last", ChevronsRight, pages]].map(([name, Icon, target], index) => <button
          key={name}
          type="button"
          onClick={() => onPage(target)}
          disabled={index < 2 ? page <= 1 : page >= pages}
          aria-label={t(lang, `admin.${name}`)}
          title={t(lang, `admin.${name}`)}
          className={`size-[46px] grid place-items-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:text-white cursor-pointer disabled:opacity-35 disabled:cursor-default ${index === 2 ? "order-2" : index === 3 ? "order-3" : ""}`}
        >
          <Icon className="w-4 h-4 rtl:rotate-180" />
        </button>)}
      <span className="order-1 px-2 text-[13px] text-slate-200">{toLocalizedDigits(page, lang)} / {toLocalizedDigits(pages, lang)}</span>
    </div>
    <IconInput as="select" aria-label={t(lang, "admin.per_page")} value={size} onChange={(e) => onSize(Number(e.target.value))}>
      {PAGE_SIZES.map((value) => <option key={value} value={value}>{toLocalizedDigits(value, lang)} {t(lang, "admin.per_page")}</option>)}
    </IconInput>
  </nav>;

export { Pager };
