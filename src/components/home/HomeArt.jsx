import { FRAME } from "../IconArt";

function RobotArt({ className }) {
  return <svg {...FRAME} viewBox="0 0 96 96" className={`home-art ${className}`}>
      <ellipse className="art-shadow" cx="44" cy="90" rx="22" ry="3" fill="currentColor" stroke="none" />
      <g className="art-float">
        <path d="M44 20V11" />
        <circle className="art-blink-light" cx="44" cy="8" r="3.5" fill="currentColor" />
        <rect x="20" y="20" width="48" height="32" rx="14" fill="currentColor" fillOpacity="0.1" />
        <rect x="27" y="27" width="34" height="18" rx="9" fill="currentColor" fillOpacity="0.18" stroke="none" />
        <g className="art-eyes">
          <path d="M34 37q3-4 6 0M48 37q3-4 6 0" />
        </g>
        <path d="M28 58h32l-4 18q-2 7-12 7t-12-7z" fill="currentColor" fillOpacity="0.1" />
        <circle cx="44" cy="68" r="4" />
        <path d="M27 61q-9 4-8 15" />
        <path className="art-wave" d="M61 61q12-1 15-17" />
      </g>
    </svg>;
}

function GrowthArt({ className }) {
  return <svg {...FRAME} viewBox="0 0 96 80" className={`home-art ${className}`}>
      <path d="M6 74h84" />
      {[[12, 50], [32, 38], [52, 26]].map(([x, y], index) => <g key={x} className="art-rise" style={{ animationDelay: `${index * 0.25}s` }}>
          <rect x={x} y={y} width="15" height={74 - y} rx="2" fill="currentColor" fillOpacity="0.1" />
          <path d={`M${x + 5} ${y + 8}h5M${x + 5} ${y + 16}h5`} />
        </g>)}
      <path className="art-draw" pathLength="1" d="M10 36l22-14 12 7 38-23" />
      <path className="art-tip" d="M70 5l13 0-2 13" />
    </svg>;
}

export { GrowthArt, RobotArt };
