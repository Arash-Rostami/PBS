import { useId } from "react";

const BOWL = "M262 705V260C420 182 700 45 915 45C1175 45 1333 235 1333 437C1333 640 1210 785 1065 875C860 1003 560 1100 420 1235C350 1302 327 1365 327 1420Q327 1450 334 1478Q295 1420 280 1360C262 1235 315 1112 427 1020C300 1080 200 1175 178 1275C175 1140 400 935 660 759L558 502Z";
const TAIL = "M688 1140V1700C500 1652 372 1565 372 1462C372 1340 500 1230 688 1140Z";
const ARROW = "M480 294L1060 277Q1104 281 1086 325L828 836Q800 874 772 840L670 679C430 828 205 1010 150 1180C110 1300 160 1385 247 1411C130 1390 52 1295 52 1185C52 1010 215 815 558 502L456 340Q440 298 480 294Z";
const SHADE = "M670 679L772 840Q800 874 828 836L1064 378Q1098 376 1095 408Q1095 425 1088 440L835 937Q806 975 775 940L660 759C470 878 290 1025 212 1150C150 1260 160 1365 247 1411C160 1385 110 1300 150 1180C205 1010 430 828 670 679Z";
const LETTER = "M732 1133L1000 1142C1190 1148 1320 1185 1320 1245C1320 1272 1290 1288 1238 1297C1420 1325 1557 1425 1557 1535C1557 1655 1330 1705 1040 1705H732ZM854 1192L836 1260L975 1265C1045 1268 1088 1256 1088 1236C1088 1215 1055 1200 990 1198ZM816 1338L777 1490L1030 1493C1130 1494 1195 1475 1195 1435C1195 1385 1125 1348 1020 1345Z";
const SIZES = { sm: "w-8 h-8", md: "w-11 h-11", lg: "w-16 h-16", xl: "w-24 h-24" };

const PBMonogramLogo = ({ size = "md", showGlow = true }) => {
  const id = useId();
  return <div className={`relative flex items-center justify-center ${SIZES[size]}`}>
      {showGlow && <div className="absolute inset-0 rounded-full bg-slate-300/20 blur-md animate-pulse-glow" />}
      <svg aria-hidden="true" viewBox="0 0 1599 1750" className="w-full h-full relative z-10" style={{ filter: "drop-shadow(0 0 6px rgba(var(--theme-glow-rgb), 0.45))" }}>
        <defs>
          <linearGradient id={`${id}body`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "var(--theme-accent)" }} />
            <stop offset="1" style={{ stopColor: "var(--theme-accent-fg)" }} />
          </linearGradient>
          <linearGradient id={`${id}arrow`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: "var(--theme-accent)" }} />
            <stop offset="1" style={{ stopColor: "var(--theme-accent-strong)" }} />
          </linearGradient>
        </defs>
        <g fill={`url(#${id}body)`} fillOpacity="0.55">
          <path d={BOWL} />
          <path d={TAIL} />
        </g>
        <g className="art-nudge" style={{ "--nx": "28px", "--ny": "-24px" }}>
          <path d={SHADE} fill="#000" fillOpacity="0.35" />
          <path d={ARROW} fill={`url(#${id}arrow)`} />
        </g>
        <path d={LETTER} transform="translate(0 40)" fillRule="evenodd" fillOpacity="0.35" style={{ fill: "var(--theme-accent-fg)" }} />
        <path d={LETTER} fillRule="evenodd" style={{ fill: "var(--theme-accent-strong)" }} />
      </svg>
    </div>;
};

const logoIcon = (color, second) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-75 0 1750 1750"><g fill="${color}" fill-opacity=".55"><path d="${BOWL}"/><path d="${TAIL}"/></g><path fill="${color}" d="${ARROW}"/><path fill="${second}" fill-rule="evenodd" d="${LETTER}"/></svg>`)}`;

export { PBMonogramLogo, logoIcon };
