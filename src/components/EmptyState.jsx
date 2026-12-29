import { IconArt } from "./IconArt";

const EmptyState = ({ icon, text }) => <div className="flex flex-col items-center justify-center gap-3 py-12 px-4 text-center">
    <div className="icon-tile p-4 opacity-80">
      <IconArt name={icon} size="lg" />
    </div>
    <p className="text-sm text-slate-400">{text}</p>
  </div>;

export { EmptyState };
