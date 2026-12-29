import { useState, useEffect, useRef } from "react";
import { t, toLocalizedDigits } from "../lib/lang";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from "recharts";
import { IconArt } from "./IconArt";
import { CountUp } from "./CountUp";
import { getColorThemeOption } from "../data/colorThemes";
const MOCK_TIME_DATA = {
  today: [
    { time: "08:00", biValue: 120, aiValue: 85, users: 45 },
    { time: "10:00", biValue: 240, aiValue: 190, users: 110 },
    { time: "12:00", biValue: 480, aiValue: 360, users: 280 },
    { time: "14:00", biValue: 620, aiValue: 510, users: 390 },
    { time: "16:00", biValue: 890, aiValue: 740, users: 510 },
    { time: "18:00", biValue: 1120, aiValue: 920, users: 670 },
    { time: "20:00", biValue: 1350, aiValue: 1180, users: 820 }
  ],
  "7d": [
    { biValue: 2100, aiValue: 1800, users: 1200 },
    { biValue: 2800, aiValue: 2400, users: 1650 },
    { biValue: 3400, aiValue: 3100, users: 2100 },
    { biValue: 4200, aiValue: 3900, users: 2750 },
    { biValue: 5100, aiValue: 4600, users: 3300 },
    { biValue: 6800, aiValue: 5900, users: 4100 },
    { biValue: 7900, aiValue: 7200, users: 4900 }
  ],
  "30d": [
    { biValue: 12e3, aiValue: 9800, users: 6500 },
    { biValue: 18500, aiValue: 16200, users: 11200 },
    { biValue: 26e3, aiValue: 23100, users: 15800 },
    { biValue: 34500, aiValue: 31200, users: 21e3 }
  ],
  "1y": [
    { biValue: 45e3, aiValue: 38e3, users: 28e3 },
    { biValue: 78e3, aiValue: 69e3, users: 52e3 },
    { biValue: 115e3, aiValue: 98e3, users: 76e3 },
    { biValue: 168e3, aiValue: 145e3, users: 11e4 }
  ]
};
const DRAW = { animationBegin: 500, animationDuration: 2500 };

const DataCharts = ({ lang }) => {
  const [timeframe, setTimeframe] = useState("7d");
  const [chartType, setChartType] = useState("area");
  const [showAiSeries, setShowAiSeries] = useState(true);
  const [showBiSeries, setShowBiSeries] = useState(true);
  const [activeTheme, setActiveTheme] = useState("navy");
  const [isLight, setIsLight] = useState(false);
  useEffect(() => {
    const syncTheme = () => {
      const attr = document.documentElement.getAttribute("data-color-theme");
      setActiveTheme(attr || "navy");
      setIsLight(document.documentElement.classList.contains("light-theme"));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-color-theme", "class"] });
    return () => observer.disconnect();
  }, []);
  const themeColors = getColorThemeOption(activeTheme);
  const primaryChartColor = isLight ? themeColors.lightAccentHex : themeColors.accentHex;
  const secondaryChartColor = themeColors.secondaryHex;
  const labels = t(lang, "charts.periods")[timeframe];
  const currentData = labels ? MOCK_TIME_DATA[timeframe].map((point, i) => ({ time: labels[i], ...point })) : MOCK_TIME_DATA[timeframe];
  const plot = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting));
    observer.observe(plot.current);
    return () => observer.disconnect();
  }, []);
  const frame = [
    <CartesianGrid key="grid" strokeDasharray="3 3" stroke={isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.06)"} />,
    <XAxis key="x" dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />,
    <YAxis key="y" stroke="#64748b" fontSize={11} tickLine={false} />,
    <Tooltip key="tip" contentStyle={{ backgroundColor: isLight ? "#ffffff" : "#0f172a", borderColor: primaryChartColor, borderRadius: "8px", color: isLight ? "#0f172a" : "#fff", boxShadow: "0 0 15px rgba(var(--theme-glow-rgb), 0.25)" }} />
  ];
  const [sales, budget] =["biValue", "aiValue"].map((field) => currentData.reduce((sum, point) => sum + point[field], 0));
  return <div className="glass-panel p-5 rounded-lg border border-slate-600/25 relative overflow-hidden">

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-600/20">
        <div>
          <div className="flex items-center gap-2">
            <IconArt name="trend" size="md" />
            <h3 className="text-base font-bold text-white tracking-wide">
              {t(lang, "charts.live_bi_data_analytics")}
            </h3>
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono bg-slate-600/20 text-slate-200 border border-slate-600/40 animate-pulse">
              {t(lang, "charts.sample")}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {t(lang, "charts.interactive_kpi_data_visualization")}
          </p>
        </div>


        <div className="flex flex-wrap items-center gap-2">

          <div className="flex items-center p-1 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
            {["today", "7d", "30d", "1y"].map((tf) => <button
    key={tf}
    aria-pressed={timeframe === tf}
    onClick={() => setTimeframe(tf)}
    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${timeframe === tf ? "bg-slate-200 text-slate-950 font-bold shadow-[0_0_10px_rgba(var(--theme-glow-rgb),0.5)]" : "text-slate-400 hover:text-white"}`}
  >
                {tf === "today" && (t(lang, "charts.today"))}
                {tf === "7d" && (t(lang, "charts.7d"))}
                {tf === "30d" && (t(lang, "charts.30d"))}
                {tf === "1y" && (t(lang, "charts.1y"))}
              </button>)}
          </div>


          <div className="flex items-center p-1 rounded-lg bg-slate-900/90 border border-slate-800">
            <button
    aria-pressed={chartType === "area"}
    aria-label={t(lang, "charts.area")}
    onClick={() => setChartType("area")}
    className={`p-1.5 rounded-lg transition cursor-pointer ${chartType === "area" ? "bg-slate-600/20 text-slate-200 border border-slate-600/40" : "text-slate-400"}`}
    title={t(lang, "charts.area")}
  >
              <IconArt name="trend" />
            </button>
            <button
    aria-pressed={chartType === "bar"}
    aria-label={t(lang, "charts.bar")}
    onClick={() => setChartType("bar")}
    className={`p-1.5 rounded-lg transition cursor-pointer ${chartType === "bar" ? "bg-slate-600/20 text-slate-200 border border-slate-600/40" : "text-slate-400"}`}
    title={t(lang, "charts.bar")}
  >
              <IconArt name="bi-solutions" />
            </button>
          </div>
        </div>
      </div>


      <dl className="grid grid-cols-3 gap-3 mb-4">
        {[
    ["enterprise_bi_queries", <CountUp key="q" to={sales} lang={lang} suffix="" />],
    ["ai_agent_inferences", <CountUp key="i" to={budget} lang={lang} suffix="" />],
    ["achievement", <CountUp key="a" to={Math.round(sales / budget * 100)} lang={lang} suffix="%" />]
  ].map(([key, value], index) => <div key={key} className="art-step p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-500 hover:-translate-y-1 transition text-center" style={{ animationDelay: `${index * 0.2}s` }}>
            <dt className="text-[11px] text-slate-400">{t(lang, `charts.${key}`)}</dt>
            <dd className="text-lg font-black text-white">{value}</dd>
          </div>)}
      </dl>


      <div className="flex items-center gap-4 text-xs mb-4 font-mono">
        <button
    aria-pressed={showBiSeries}
    onClick={() => setShowBiSeries(!showBiSeries)}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition cursor-pointer ${showBiSeries ? "bg-slate-600/10 border-slate-300 text-slate-200" : "bg-slate-900 border-slate-800 text-slate-500"}`}
  >
          <span className="w-2.5 h-2.5 rounded-full bg-slate-300 shadow-[0_0_8px_rgba(var(--theme-glow-rgb),0.8)]" />
          {t(lang, "charts.enterprise_bi_queries")}
        </button>

        <button
    aria-pressed={showAiSeries}
    onClick={() => setShowAiSeries(!showAiSeries)}
    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition cursor-pointer ${showAiSeries ? "bg-slate-600/10 border-slate-300 text-slate-200" : "bg-slate-900 border-slate-800 text-slate-500"}`}
  >
          <span
    className="w-2.5 h-2.5 rounded-full"
    style={{
      backgroundColor: secondaryChartColor,
      boxShadow: `0 0 8px ${secondaryChartColor}`
    }}
  />
          {t(lang, "charts.ai_agent_inferences")}
        </button>
      </div>


      <div ref={plot} className="w-full h-56 sm:h-64">
        <ResponsiveContainer key={String(shown)} width="100%" height="100%">
          {chartType === "area" ? <AreaChart title={t(lang, "charts.live_bi_data_analytics")} data={currentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={primaryChartColor} stopOpacity={0.6} />
                  <stop offset="95%" stopColor={primaryChartColor} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorAi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={secondaryChartColor} stopOpacity={0.5} />
                  <stop offset="95%" stopColor={secondaryChartColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              {frame}
              {showBiSeries && <Area
    {...DRAW}
    type="monotone"
    dataKey="biValue"
    name={t(lang, "charts.bi_query")}
    stroke={primaryChartColor}
    strokeWidth={3}
    fillOpacity={1}
    fill="url(#colorBi)"
  />}
              {showAiSeries && <Area
    {...DRAW}
    type="monotone"
    dataKey="aiValue"
    name={t(lang, "charts.ai_inference")}
    stroke={secondaryChartColor}
    strokeWidth={2.5}
    fillOpacity={1}
    fill="url(#colorAi)"
  />}
            </AreaChart> : <BarChart title={t(lang, "charts.live_bi_data_analytics")} data={currentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              {frame}
              {showBiSeries && <Bar {...DRAW} dataKey="biValue" fill={primaryChartColor} radius={[4, 4, 0, 0]} />}
              {showAiSeries && <Bar {...DRAW} dataKey="aiValue" fill={secondaryChartColor} radius={[4, 4, 0, 0]} />}
            </BarChart>}
        </ResponsiveContainer>
      </div>

      <div className="sr-only">
        <table>
          <caption>{t(lang, "charts.live_bi_data_analytics")}</caption>
          <thead>
            <tr>
              <th scope="col">{t(lang, "a11y.period")}</th>
              <th scope="col">{t(lang, "charts.bi_query")}</th>
              <th scope="col">{t(lang, "charts.ai_inference")}</th>
            </tr>
          </thead>
          <tbody>
            {currentData.map((point, i) => <tr key={i}>
                <th scope="row">{point.time}</th>
                <td>{toLocalizedDigits(point.biValue, lang)}</td>
                <td>{toLocalizedDigits(point.aiValue, lang)}</td>
              </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
};
export {
  DataCharts
};
