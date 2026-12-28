import { useId } from "react";
import { IconArt } from "./IconArt";
import { FieldError } from "./FieldError";
import { toLocalizedDigits } from "../lib/lang";

const AUTOFILL = { name: "name", company: "organization", email: "email", phone: "tel" };

const IconInput = ({ icon, label, error, hint, lang, as: Control = "input", className = "", ...props }) => {
  const errorId = useId();

  return <div>
    <label className="block">
      {label && <span className="block text-[13px] text-slate-200 mb-1.5 font-semibold">{label}</span>}
      <span className="relative block group">
        <Control aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} autoComplete={AUTOFILL[props.name]} dir={props.type === "email" || props.type === "tel" ? "ltr" : undefined} {...props}className={`w-full py-2.5 px-3 [[dir=rtl]_&]:text-right ${icon ? "[[dir=rtl]_&]:pr-10 [[dir=ltr]_&]:pl-10" : ""} ${Control === "select" ? "appearance-none pe-10 cursor-pointer" : ""} rounded-lg text-sm leading-6 bg-slate-950 text-white placeholder-slate-500 border border-slate-700 focus:border-slate-300 focus:outline-none ${className}`} />
        {icon && <IconArt name={icon} still className="text-slate-500 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
        {Control === "select" && <IconArt name="chevron-down" still className="text-slate-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
        {hint && !props.value && <kbd aria-hidden="true" className="absolute end-3 top-1/2 -translate-y-1/2 px-1.5 rounded-lg border border-slate-700 text-[10px] font-mono text-slate-400 pointer-events-none hidden sm:block">{hint}</kbd>}
      </span>
    </label>
    <div className="flex items-start justify-between gap-2">
      <FieldError id={errorId} message={error} />
      {lang && Control === "textarea" && props.maxLength && <span aria-hidden="true" className="ms-auto mt-1 text-[11px] font-mono tabular-nums text-slate-400">{toLocalizedDigits(props.value.length, lang)} / {toLocalizedDigits(props.maxLength, lang)}</span>}
    </div>
  </div>;
};

export { IconInput };
