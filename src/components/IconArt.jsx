import { SHAPES } from "./iconShapes";

const FRAME = { "aria-hidden": true, fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" };

const SIZES = {
  xs: "w-3.5 h-3.5 [stroke-width:4.5]",
  sm: "w-4 h-4 [stroke-width:4]",
  md: "w-5 h-5 [stroke-width:3.5]",
  lg: "w-8 h-8 [stroke-width:2.75]",
  xl: "w-10 h-10"
};

function IconArt({ name, size = "sm", still, className = "", style }) {
  return <svg {...FRAME} viewBox="0 0 48 48" data-icon={name} style={style} className={`home-art shrink-0 ${SIZES[size]} ${still ? "icon-still" : ""} ${className}`}>{SHAPES[name]}</svg>;
}

export { FRAME, IconArt };
