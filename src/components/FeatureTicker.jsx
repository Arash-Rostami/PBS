import { IconArt } from "./IconArt";

function Ticker({ items, itemClass, children }) {
  return <div dir="ltr" className="w-full overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] motion-reduce:[mask-image:none]">
      <div className="edge-ticker flex w-max motion-reduce:w-auto motion-reduce:!animate-none">
        {[false, true].map((copy) => <ul key={String(copy)} aria-hidden={copy || undefined} className={`flex shrink-0 gap-2 pe-2 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center ${copy ? "motion-reduce:hidden" : ""}`}>
            {items.map((item, index) => <li key={item.id ?? item} dir="auto" className={itemClass}>{children(item, index, copy)}</li>)}
          </ul>)}
      </div>
    </div>;
}

function FeatureTicker({ title, items, icons }) {
  return <section className="w-full space-y-2">
      <h2 className="text-xs font-bold text-slate-400 text-center">{title}</h2>
      <Ticker items={items} itemClass="flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-[11px] text-slate-300">
        {(item, index) => <>
            <IconArt name={icons[index]} size="xs" />
            <span>{item}</span>
          </>}
      </Ticker>
    </section>;
}

export { FeatureTicker, Ticker };
