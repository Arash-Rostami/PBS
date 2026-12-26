import { TriangleAlert } from "lucide-react";

const FieldError = ({ id, message }) => message ? <p id={id} role="alert"className="os-alert os-packet-in mt-1.5 flex items-center gap-2 px-2.5 py-1 text-[11px] leading-relaxed">
      <TriangleAlert aria-hidden="true" className="w-3 h-3 shrink-0" />
      <span>{message}</span>
    </p> : null;

export { FieldError };
