import { IconArt } from "./IconArt";

function CheckItem({ children, className = "text-slate-300", tone = "" }) {
  return <li className={`flex items-start gap-2 text-xs ${className}`}>
      <IconArt name="check-circle" size="xs" still className={`mt-0.5 ${tone}`} />
      <span>{children}</span>
    </li>;
}

export { CheckItem };
