function CardLine({ hover }) {
  return <div aria-hidden="true" className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-200 via-slate-400 to-slate-600 ${hover ? "opacity-60 group-hover:opacity-100 transition-opacity" : ""}`} />;
}

export { CardLine };
