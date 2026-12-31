const delay = (index, step = 0.35) => ({ animationDelay: `${index * step}s` });

const SOFT = { fill: "currentColor", fillOpacity: 0.2 };

const nudge = (x, y) => ({ "--nx": `${x}px`, "--ny": `${y}px` });

const arrow = (d, x, y) => <path className="art-nudge" style={nudge(x, y)} d={d} />;

const box = <path d="M7 16l17-9 17 9v18l-17 9-17-9zM7 16l17 9 17-9M24 25v18" />;

const panel = (divider, chevron, direction) => <>
    <rect x="5" y="7" width="38" height="34" rx="5" />
    <path d={`M${divider} 7v34`} />
    {arrow(chevron, direction * 3, 0)}
  </>;

const page = <path d="M11 8q0-3 3-3h15l10 10v25q0 3-3 3H14q-3 0-3-3zM29 5v10h10" {...SOFT} />;


const tick = <path className="art-beat" d="M15 25l6 6 12-13" />;

const SHAPES = {
  send: <g className="art-float">
      <path d="M43 5L5 21l15 7 7 15z" {...SOFT} />
      <path d="M43 5L20 28" />
    </g>,
  call: <>
      <path d="M12 8h7l4 10-5 3q4 9 10 10l3-5 10 4v7q0 4-5 4C20 40 9 28 8 12q0-4 4-4z" {...SOFT} />
      {["M28 14q6 1 7 8", "M29 5q13 2 15 16"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  users: <>
      <circle cx="18" cy="16" r="7" />
      <path d="M6 40q1-13 12-13t12 13" />
      <g className="art-pop"><circle cx="33" cy="19" r="5" /><path d="M33 29q8 1 9 11" /></g>
    </>,
  projects: <>
      <path d="M5 12q0-3 3-3h10l5 5h17q3 0 3 3v20q0 3-3 3H8q-3 0-3-3z" />
      <path className="art-draw" pathLength="1" d="M16 27l6 6 11-12" />
    </>,
  dashboard: <>
      <rect x="5" y="8" width="38" height="28" rx="4" />
      <path d="M17 43h14M24 36v7" />
      <path className="art-draw" pathLength="1" d="M11 29l8-9 7 5 11-11" />
    </>,
  target: <>
      <circle cx="24" cy="24" r="18" />
      <circle className="art-pop" cx="24" cy="24" r="10" />
      <circle cx="24" cy="24" r="3" fill="currentColor" />
    </>,
  partnership: <>
      <circle className="art-meet" cx="18" cy="24" r="11" fill="currentColor" fillOpacity="0.15" />
      <circle className="art-meet art-meet-end" cx="30" cy="24" r="11" fill="currentColor" fillOpacity="0.15" />
    </>,
  layers: <>
      <path className="art-float" d="M24 6l18 9-18 9-18-9z" fill="currentColor" fillOpacity="0.25" />
      <path d="M6 25l18 9 18-9M6 34l18 9 18-9" />
    </>,
  globe: <>
      <circle cx="24" cy="24" r="18" />
      <path d="M6 24h36M24 6q-20 18 0 36M24 6q20 18 0 36" />
      <circle className="art-pop" cx="33" cy="15" r="3.5" fill="currentColor" />
    </>,
  compass: <>
      <circle cx="24" cy="24" r="18" />
      <path className="art-needle" d="M31 17l-4 10-10 4 4-10z" fill="currentColor" fillOpacity="0.3" />
    </>,
  heart: <path className="art-beat" d="M24 40S7 30 7 18q0-8 8-8 6 0 9 6 3-6 9-6 8 0 8 8c0 12-17 22-17 22z" {...SOFT} />,
  code: <>
      <path d="M15 14L5 24l10 10M33 14l10 10-10 10" />
      <path className="art-pop" d="M28 10l-8 28" />
    </>,
  network: <>
      <rect x="18" y="5" width="12" height="10" rx="2" />
      <path className="art-flow" d="M24 15v10M9 33v-8h30v8M24 25v8" />
      {[3, 18, 33].map((x, index) => <rect key={x} className="art-pop" style={delay(index)} x={x} y="33" width="12" height="10" rx="2" />)}
    </>,
  trend: <>
      <path d="M6 6v36h36" />
      <path className="art-draw" pathLength="1" d="M11 33l9-11 8 6 12-15" />
      <circle className="art-pop" cx="40" cy="13" r="3" fill="currentColor" />
    </>,
  database: <>
      <ellipse cx="24" cy="11" rx="15" ry="6" fill="currentColor" fillOpacity="0.25" />
      <path d="M9 11v26c0 8 30 8 30 0V11" />
      {[20, 29].map((y, index) => <path key={y} className="art-pop" style={delay(index)} d={`M9 ${y}c0 8 30 8 30 0`} />)}
    </>,
  "web-apps": <>
      <rect x="4" y="7" width="40" height="34" rx="5" />
      <path d="M4 16h40M10 11.5h.01M15 11.5h.01" />
      {[[10, 22, 10, 13], [24, 22, 14, 5], [24, 30, 14, 5]].map(([x, y, width, height], index) => <rect key={y + x} className="art-pop" style={delay(index)} x={x} y={y} width={width} height={height} rx="1.5" fill="currentColor" fillOpacity="0.25" />)}
    </>,
  "ai-solutions": <>
      <rect x="12" y="12" width="24" height="24" rx="6" />
      <circle className="art-pop" cx="24" cy="24" r="5" fill="currentColor" fillOpacity="0.35" />
      {["M19 12V5M29 12V5", "M36 19h7M36 29h7", "M29 36v7M19 36v7", "M12 29H5M12 19H5"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  "bi-solutions": <>
      <path d="M6 6v36h36" />
      {[[12, 26], [22, 16], [32, 10]].map(([x, y], index) => <rect key={x} className="art-breathe" style={delay(index)} x={x} y={y} width="7" height={42 - y} rx="1.5" fill="currentColor" fillOpacity="0.25" />)}
    </>,
  "bpm-solutions": <>
      <path className="art-flow" d="M16 12h10q8 0 8 8v8M28 36H18q-8 0-8-8V18" />
      {[[10, 12], [34, 34], [10, 36]].map(([cx, cy], index) => <circle key={cx + cy} className="art-pop" style={delay(index)} cx={cx} cy={cy} r="6" fill="currentColor" fillOpacity="0.25" />)}
    </>,
  grid: <>
      {[[7, 7], [27, 7], [27, 27], [7, 27]].map(([x, y], index) => <rect key={`${x}-${y}`} className="art-pop" style={delay(index, 0.6)} x={x} y={y} width="14" height="14" rx="3" {...SOFT} />)}
    </>,
  bot: <>
      <path d="M24 15V9" />
      <circle className="art-blink-light" cx="24" cy="7" r="3" fill="currentColor" />
      <rect x="8" y="15" width="32" height="26" rx="10" {...SOFT} />
      <path className="art-eyes" d="M17 28v-2M31 28v-2" />
      <path d="M19 34h10M3 25v7M45 25v7" />
    </>,
  document: <>
      {page}
      {["M17 23h14", "M17 30h14", "M17 37h8"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  spreadsheet: <>
      {page}
      <path className="art-pop" d="M17 24h14v13H17zM17 30h14M24 24v13" />
    </>,
  mail: <>
      <rect x="5" y="10" width="38" height="28" rx="5" {...SOFT} />
      {arrow("M8 15l16 12 16-12", 0, 3)}
    </>,
  building: <>
      <path d="M10 43V8q0-3 3-3h16q3 0 3 3v35M32 20h7q3 0 3 3v20M5 43h38" />
      {["M17 13h.01M25 13h.01", "M17 22h.01M25 22h.01", "M17 31h.01M25 31h.01"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  user: <g className="art-float">
      <circle cx="24" cy="15" r="9" {...SOFT} />
      <path d="M8 43q1-15 16-15t16 15" />
    </g>,
  location: <>
      <g className="art-float">
        <path d="M24 39S10 27 10 18a14 14 0 0128 0c0 9-14 21-14 21z" {...SOFT} />
        <circle cx="24" cy="18" r="5" />
      </g>
      <path className="art-pop" d="M14 44h20" />
    </>,
  clock: <>
      <circle cx="24" cy="24" r="18" {...SOFT} />
      <path d="M24 24h9" />
      <path className="art-turn" d="M24 24V12" />
    </>,
  calendar: <>
      <rect x="6" y="9" width="36" height="34" rx="5" />
      <path d="M6 19h36M15 5v8M33 5v8" />
      <rect className="art-pop" x="26" y="27" width="9" height="9" rx="2" fill="currentColor" />
    </>,
  sound: <>
      <path d="M6 18h8l12-10v32L14 30H6z" {...SOFT} />
      <path d="M32 18q5 6 0 12M37 12q10 12 0 24" />
    </>,
  muted: <>
      <path d="M6 18h8l12-10v32L14 30H6z" {...SOFT} />
      <path d="M32 18l12 12M44 18L32 30" />
    </>,
  video: <>
      <rect x="4" y="12" width="28" height="24" rx="5" {...SOFT} />
      <path d="M32 21l12-7v20l-12-7" />
      <circle className="art-blink-light" cx="12" cy="20" r="2.5" fill="currentColor" />
    </>,
  camera: <>
      <path d="M6 18q0-4 4-4h6l3-5h10l3 5h6q4 0 4 4v18q0 4-4 4H10q-4 0-4-4z" />
      <circle cx="24" cy="26" r="8" {...SOFT} />
    </>,
  download: <>
      <path d="M8 32v6q0 4 4 4h24q4 0 4-4v-6" />
      {arrow("M24 6v24M14 21l10 10 10-10", 0, 4)}
    </>,
  key: <g className="art-swing">
      <circle cx="15" cy="24" r="10" {...SOFT} />
      <path d="M25 24h19M37 24v9M44 24v7" />
    </g>,
  login: <>
      <path d="M28 6h8q5 0 5 5v26q0 5-5 5h-8" />
      {arrow("M6 24h24M21 15l9 9-9 9", 4, 0)}
    </>,
  refresh: <g className="art-swing">
      <path d="M40 24a16 16 0 01-28 11M8 24a16 16 0 0128-11" />
      <path d="M36 5v9h-9M12 43v-9h9" />
    </g>,
  search: <g className="art-swing">
      <circle cx="21" cy="21" r="14" {...SOFT} />
      <path d="M31 31l11 11" />
    </g>,
  check: <path className="art-beat" d="M8 25l11 11 21-23" />,
  "check-circle": <>
      <circle cx="24" cy="24" r="19" {...SOFT} />
      {tick}
    </>,
  "check-square": <>
      <rect x="6" y="6" width="36" height="36" rx="8" {...SOFT} />
      {tick}
    </>,
  shield: <>
      <path d="M24 5l16 6v12q0 14-16 20Q8 37 8 23V11z" {...SOFT} />
      {tick}
    </>,
  trash: <>
      <path d="M12 16l3 24q0 3 3 3h12q3 0 3-3l3-24M20 23v12M28 23v12" />
      {arrow("M7 14h34M18 14V7h12v7", 0, -3)}
    </>,
  copy: <>
      <path d="M31 11V9q0-4-4-4H9q-4 0-4 4v18q0 4 4 4h2" />
      <rect className="art-nudge" style={nudge(2, 2)} x="17" y="17" width="26" height="26" rx="5" {...SOFT} />
    </>,
  share: <>
      <path className="art-flow" d="M14 22l20-11M14 26l20 11" />
      {[[11, 24], [37, 9], [37, 39]].map(([cx, cy], index) => <circle key={cy} className="art-pop" style={delay(index)} cx={cx} cy={cy} r="6" {...SOFT} />)}
    </>,
  external: <>
      <path d="M20 11h-9q-5 0-5 5v21q0 5 5 5h21q5 0 5-5v-9" />
      {arrow("M28 6h14v14M42 6L22 26", 3, -3)}
    </>,
  close: <path className="art-swing" d="M11 11l26 26M37 11L11 37" />,
  maximize: arrow("M8 18V8h10M30 8h10v10M40 30v10H30M18 40H8V30", 0, 0),
  minimize: arrow("M18 8v10H8M40 18H30V8M30 40V30h10M8 30h10v10", 0, 0),
  "chevron-up":arrow("M10 30l14-14 14 14", 0, -5),
  "chevron-down": arrow("M10 18l14 14 14-14", 0, 5),
  "chevron-left": arrow("M30 10L16 24l14 14", -5, 0),
  "chevron-right": arrow("M18 10l14 14-14 14", 5, 0),
  "chevrons-left": arrow("M23 11L10 24l13 13M38 11L25 24l13 13", -5, 0),
  "chevrons-right": arrow("M10 11l13 13-13 13M25 11l13 13-13 13", 5, 0),
  "arrow-left": arrow("M40 24H8M21 11L8 24l13 13", -5, 0),
  "arrow-right": arrow("M8 24h32M27 11l13 13-13 13", 5, 0),
  "arrow-up-left": arrow("M36 36L12 12M12 32V12h20", -4, -4),
  "arrow-up-right": arrow("M12 36l24-24M16 12h20v20", 4, -4),
  "arrow-up-down": <>
      {arrow("M15 40V9M6 18l9-9 9 9", 0, -4)}
      {arrow("M33 8v31M24 30l9 9 9-9", 0, 4)}
    </>,
  alert: <>
      <path d="M24 6l19 34H5z" {...SOFT} />
      <path className="art-blink-light" d="M24 19v10M24 35h.01" />
    </>,
  keyboard: <>
      <rect x="4" y="11" width="40" height="26" rx="5" />
      {["M12 19h.01M20 19h.01", "M28 19h.01M36 19h.01"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
      <path d="M15 29h18" />
    </>,
  sparkles: <>
      <path className="art-beat" d="M20 8q2 14 16 16-14 2-16 16-2-14-16-16 14-2 16-16z" {...SOFT} />
      <path className="art-pop" d="M37 5v10M32 10h10M38 34v8M34 38h8" />
    </>,
  zap: <path className="art-beat" d="M27 4L9 27h14l-2 17 18-24H25z" {...SOFT} />,
  activity: <>
      <path d="M4 24h8l6-16 12 32 6-16h8" opacity="0.3" />
      <path className="art-draw art-loop" pathLength="1" d="M4 24h8l6-16 12 32 6-16h8" />
    </>,
  radio: <>
      <circle cx="24" cy="24" r="4" fill="currentColor" />
      {["M16 16q-8 8 0 16M32 16q8 8 0 16", "M9 9q-15 15 0 30M39 9q15 15 0 30"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  wifi: <>
      <path d="M24 39h.01" />
      {["M17 31q7-6 14 0", "M11 23q13-11 26 0", "M5 15q19-16 38 0"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  battery: <>
      <rect x="4" y="14" width="35" height="20" rx="5" />
      <path d="M44 21v6" />
      <path className="art-pop" d="M24 16l-7 9h9l-7 9" />
    </>,
  fingerprint: <>
      <path d="M8 18q5-12 16-12t16 12M9 34q3-5 3-11 1-10 12-10t12 10q0 9-2 15" />
      <path className="art-pop" d="M18 41q3-8 3-18 3-5 6 0 1 11-3 20" />
    </>,
  lock: <>
      <rect x="9" y="21" width="30" height="22" rx="5" {...SOFT} />
      {arrow("M15 21v-7a9 9 0 0118 0v7", 0, -3)}
      <path d="M24 30v5" />
    </>,
  server: <>
      {[7, 27].map((y, index) => <g key={y}>
          <rect x="6" y={y} width="36" height="14" rx="4" {...SOFT} />
          <path className="art-blink-light" style={delay(index)} d={`M14 ${y + 7}h.01M21 ${y + 7}h.01`} />
        </g>)}
    </>,
  sun: <>
      <circle cx="24" cy="24" r="9" {...SOFT} />
      <path className="art-pop" d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.5 3.5M34.5 34.5L38 38M38 10l-3.5 3.5M13.5 34.5L10 38" />
    </>,
  moon: <path className="art-swing" d="M39 29A17 17 0 0119 8a17 17 0 1020 21z" {...SOFT} />,
  palette: <>
      <path d="M24 5C13 5 5 13 5 24s9 19 19 19q5 0 4-5-2-7 6-7 9 0 9-9C43 12 34 5 24 5z" {...SOFT} />
      {["M14 24h.01", "M19 14h.01", "M30 14h.01"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  smartphone: <>
      <rect x="12" y="4" width="24" height="40" rx="6" {...SOFT} />
      <path className="art-pop" d="M21 37h6" />
    </>,
  play: <path className="art-beat" d="M14 8l26 16-26 16z" {...SOFT} />,
  pause: <path className="art-beat" d="M16 9v30M32 9v30" />,
  demo: <>
      <rect x="5" y="7" width="38" height="28" rx="5" />
      <path d="M17 43h14M24 36v7" />
      <path className="art-beat" d="M20 15l11 6-11 6z" fill="currentColor" />
    </>,
  "panel-left-open": panel(18, "M27 17l7 7-7 7", 1),
  "panel-left-close": panel(18, "M34 17l-7 7 7 7", -1),
  "panel-right-open": panel(30, "M21 17l-7 7 7 7", -1),
  "panel-right-close": panel(30, "M14 17l7 7-7 7", 1),
  smile: <>
      <circle cx="24" cy="24" r="19" {...SOFT} />
      <path className="art-eyes" d="M18 19v-2M30 19v-2" />
      <path className="art-beat" d="M15 29q9 10 18 0" />
    </>,
  "trend-down": <>
      <path d="M6 6v36h36" />
      <path className="art-draw art-loop" pathLength="1" d="M12 12l9 12 8-6 12 16" />
      <path d="M33 34h8v-8" />
    </>,
  pie: <>
      <path d="M21 9a18 18 0 1018 18H21z" />
      <path className="art-nudge" style={nudge(3, -3)} d="M28 4a18 18 0 0116 16H28z" {...SOFT} />
    </>,
  filter: <>
      <path d="M6 9h36L29 25v13l-10 5V25z" {...SOFT} />
      <path className="art-pop" d="M15 16h18" />
    </>,
  book: <>
      <path d="M24 12q-8-6-19-3v29q11-3 19 3 8-6 19-3V9q-11-3-19 3zM24 12v29" {...SOFT} />
      {["M29 19l9-1", "M29 27l9-1"].map((d, index) => <path key={d} className="art-pop" style={delay(index)} d={d} />)}
    </>,
  "box-in": <>
      {box}
      {arrow("M36 1v10M32 7l4 4 4-4", 0, 3)}
    </>,
  "box-out": <>
      {box}
      {arrow("M36 11V1M32 5l4-4 4 4", 0, -3)}
    </>
};

export { SHAPES };
