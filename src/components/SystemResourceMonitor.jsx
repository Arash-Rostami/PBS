import { useCallback, useEffect, useRef, useState } from "react";
import { t, toLocalizedDigits } from "../lib/lang";
import {
  Activity,
  Eye,
  EyeOff,
  Globe,
  HardDrive,
  Laptop,
  MapPin,
  Monitor,
  RefreshCw,
  Server,
  Wifi,
  WifiOff,
  X
} from "lucide-react";
import { useAnimatedPresence } from "../hooks/useAnimatedPresence";
import { dialogRef } from "../lib/a11y";
const HISTORY_LENGTH = 24;
const formatUptime = (seconds, lang) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor(seconds % 3600 / 60);
  const secs = seconds % 60;
  const raw = hrs > 0 ? `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}` : `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  return toLocalizedDigits(raw, lang);
};
const parseBrowserAndOs = () => {
  if (typeof navigator === "undefined") {
    return { osName: "Unknown OS", browserName: "Browser", arch: "x64" };
  }
  const ua = navigator.userAgent;
  let osName = "Unknown OS";
  if (/Windows NT 10\.0/i.test(ua)) osName = "Windows 10/11";
  else if (/Windows NT/i.test(ua)) osName = "Windows";
  else if (/Mac OS X/i.test(ua)) {
    const match = ua.match(/Mac OS X ([\d_]+)/);
    osName = match ? `macOS ${match[1].replace(/_/g, ".")}` : "macOS";
  } else if (/Android/i.test(ua)) {
    const match = ua.match(/Android ([\d.]+)/);
    osName = match ? `Android ${match[1]}` : "Android";
  } else if (/iPhone|iPad|iPod/i.test(ua)) osName = "iOS / iPadOS";
  else if (/Linux/i.test(ua)) osName = "Linux";
  let arch = "x64";
  if (/arm64|aarch64/i.test(ua)) arch = "ARM64";
  else if (/Win64|x86_64|x64|amd64/i.test(ua)) arch = "x86_64";
  else if (/iPhone|iPad|Android/i.test(ua)) arch = "ARM";
  let browserName = "Web Browser";
  if (/Edg\/([\d.]+)/.test(ua)) browserName = `Edge ${ua.match(/Edg\/([\d.]+)/)?.[1]?.split(".")[0]}`;
  else if (/OPR\/([\d.]+)/.test(ua)) browserName = `Opera ${ua.match(/OPR\/([\d.]+)/)?.[1]?.split(".")[0]}`;
  else if (/Chrome\/([\d.]+)/.test(ua) && !/Edg/i.test(ua)) browserName = `Chrome ${ua.match(/Chrome\/([\d.]+)/)?.[1]?.split(".")[0]}`;
  else if (/Firefox\/([\d.]+)/.test(ua)) browserName = `Firefox ${ua.match(/Firefox\/([\d.]+)/)?.[1]?.split(".")[0]}`;
  else if (/Version\/([\d.]+).*Safari/.test(ua)) browserName = `Safari ${ua.match(/Version\/([\d.]+)/)?.[1]}`;
  return { osName, browserName, arch };
};
const readSnapshot = (fps, history, uptimeSeconds) => {
  const perfMem = typeof performance !== "undefined" ? performance.memory : null;
  const navConn = typeof navigator !== "undefined" ? navigator.connection : null;
  const usedHeapMb = perfMem ? Number((perfMem.usedJSHeapSize / (1024 * 1024)).toFixed(1)) : null;
  const totalHeapMb = perfMem ? Number((perfMem.totalJSHeapSize / (1024 * 1024)).toFixed(1)) : null;
  const heapPct = perfMem && perfMem.totalJSHeapSize > 0 ? Math.min(100, Math.round(perfMem.usedJSHeapSize / perfMem.totalJSHeapSize * 100)) : null;
  const online = typeof navigator !== "undefined" ? navigator.onLine : true;
  let networkLabel = online ? "HTTPS" : "OFFLINE";
  if (online && navConn) {
    const type = navConn.effectiveType ? navConn.effectiveType.toUpperCase() : "NET";
    const rttPart = typeof navConn.rtt === "number" && navConn.rtt > 0 ? ` \xB7 ${navConn.rtt}ms` : "";
    networkLabel = `${type}${rttPart}`;
  }
  return {
    fps,
    frameMs: fps > 0 ? Number((1e3 / fps).toFixed(1)) : 16.7,
    fpsHistory: history,
    usedHeapMb,
    totalHeapMb,
    heapPct,
    domNodes: typeof document !== "undefined" ? document.getElementsByTagName("*").length : 0,
    cores: typeof navigator !== "undefined" && navigator.hardwareConcurrency ? navigator.hardwareConcurrency : 4,
    online,
    networkLabel,
    uptimeSeconds
  };
};
const useSystemResourceMetrics = () => {
  const startTimeRef = useRef(Date.now());
  const frameCountRef = useRef(0);
  const lastSampleRef = useRef(performance.now());
  const historyRef = useRef(Array(HISTORY_LENGTH).fill(60));
  const [metrics, setMetrics] = useState(
    () => readSnapshot(60, historyRef.current, 0)
  );
  useEffect(() => {
    let rafId = 0;
    const tickFrame = (now) => {
      frameCountRef.current += 1;
      const elapsed = now - lastSampleRef.current;
      if (elapsed >= 1e3) {
        const measuredFps = Math.min(144, Math.max(1, Math.round(frameCountRef.current * 1e3 / elapsed)));
        frameCountRef.current = 0;
        lastSampleRef.current = now;
        const nextHistory = [...historyRef.current.slice(1), measuredFps];
        historyRef.current = nextHistory;
        const uptimeSeconds = Math.max(0, Math.floor((Date.now() - startTimeRef.current) / 1e3));
        setMetrics(readSnapshot(measuredFps, nextHistory, uptimeSeconds));
      }
      rafId = window.requestAnimationFrame(tickFrame);
    };
    rafId = window.requestAnimationFrame(tickFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);
  return metrics;
};
const SystemResourceMonitor = ({
  lang,
  theme,
  metrics,
  isOpen = false,
  onToggle
}) => {
  const isLight = theme === "light";
  return <button
    type="button"
    onClick={onToggle}
    aria-expanded={isOpen}
    title={t(lang, "monitor.inspect_client_os_geoip")}
    className={`flex items-center gap-2 px-2 sm:px-2.5 py-1 rounded-lg border text-[11px] font-mono tabular-nums whitespace-nowrap transition-colors cursor-pointer ${isOpen ? isLight ? "bg-slate-200 border-slate-400 text-slate-950 font-bold shadow-xs" : "bg-slate-800 border-slate-500 text-white font-bold" : isLight ? "bg-white/90 hover:bg-slate-200 border-slate-300 text-slate-700 hover:text-slate-950 shadow-xs" : "bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white"}`}
  >
      <Activity className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--theme-accent)" }} />
      <span dir="ltr" className="font-semibold">
        {toLocalizedDigits(String(metrics.fps), lang)} FPS
      </span>
      <span aria-hidden="true" className="hidden lg:inline opacity-40">·</span>
      <span className={`hidden lg:inline ${metrics.online ? "" : "text-rose-500 font-semibold"}`}>
        {metrics.online ? t(lang, "monitor.sys_info"): t(lang, "monitor.offline")}
      </span>
    </button>;
};
const SystemInspectorModal = ({
  isOpen,
  onClose,
  lang,
  theme,
  metrics
}) => {
  const isLight = theme === "light";
  const { shouldRender, isClosing } = useAnimatedPresence(isOpen);
  const [deviceInfo, setDeviceInfo] = useState(() => {
    const parsed = parseBrowserAndOs();
    const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
    const navAny = typeof navigator !== "undefined" ? navigator : {};
    const prefersDark = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    return {
      osName: parsed.osName,
      arch: parsed.arch,
      browserName: parsed.browserName,
      language: typeof navigator !== "undefined" ? navigator.language : "en-US",
      screenRes: typeof window !== "undefined" ? `${window.screen.width}\xD7${window.screen.height}` : "\u2014",
      viewportRes: typeof window !== "undefined" ? `${window.innerWidth}\xD7${window.innerHeight}` : "\u2014",
      dpr: typeof window !== "undefined" ? `${Number((window.devicePixelRatio || 1).toFixed(2))}x` : "1x",
      deviceMemoryGb: typeof navAny.deviceMemory === "number" ? navAny.deviceMemory : null,
      timezone: tz,
      colorScheme: prefersDark ? "dark" : "light"
    };
  });
  const [clientGeo, setClientGeo] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);
  const [maskIp, setMaskIp] = useState(false);
  const [serverInfo, setServerInfo] = useState(null);
  const [serverLoading, setServerLoading] = useState(false);
  const hasLoadedOnceRef = useRef(false);
  const fetchDiagnostics = useCallback(async () => {
    const parsed = parseBrowserAndOs();
    const navAny = navigator;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    let refinedOs = parsed.osName;
    let refinedArch = parsed.arch;
    if (navAny.userAgentData?.getHighEntropyValues) {
      try {
        const hints = await navAny.userAgentData.getHighEntropyValues([
          "architecture",
          "bitness",
          "platform",
          "platformVersion"
        ]);
        if (hints.platform) {
          if (hints.platform === "Windows" && hints.platformVersion) {
            const major = Number(hints.platformVersion.split(".")[0]);
            refinedOs = major >= 13 ? "Windows 11" : "Windows 10";
          } else {
            refinedOs = hints.platformVersion ? `${hints.platform} ${hints.platformVersion.split(".")[0]}` : hints.platform;
          }
        }
        if (hints.architecture) {
          refinedArch = hints.bitness ? `${hints.architecture} (${hints.bitness}-bit)` : hints.architecture;
        }
      } catch {
      }
    }
    setDeviceInfo({
      osName: refinedOs,
      arch: refinedArch,
      browserName: parsed.browserName,
      language: navigator.language || "en-US",
      screenRes: `${window.screen.width}\xD7${window.screen.height}`,
      viewportRes: `${window.innerWidth}\xD7${window.innerHeight}`,
      dpr: `${Number((window.devicePixelRatio || 1).toFixed(2))}x`,
      deviceMemoryGb: typeof navAny.deviceMemory === "number" ? navAny.deviceMemory : null,
      timezone: tz,
      colorScheme: prefersDark ? "dark" : "light"
    });
    setGeoLoading(true);
    setGeoError(null);
    const fetchWithTimeout = async (url, ms = 4500) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), ms);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } finally {
        clearTimeout(timer);
      }
    };
    (async () => {
      try {
        const d1 = await fetchWithTimeout("https://ipwho.is/");
        if (d1 && d1.success !== false && d1.ip) {
          setClientGeo({
            ip: d1.ip,
            city: d1.city || "\u2014",
            region: d1.region || "",
            country: d1.country || "\u2014",
            countryCode: d1.country_code || "",
            isp: d1.connection?.isp || d1.connection?.org || "\u2014",
            asn: d1.connection?.asn ? `AS${d1.connection.asn}` : "",
            timezone: d1.timezone?.id || tz,
            coords: typeof d1.latitude === "number" && typeof d1.longitude === "number" ? `${d1.latitude.toFixed(2)}, ${d1.longitude.toFixed(2)}` : "\u2014",
            provider: "ipwho.is"
          });
          setGeoLoading(false);
          return;
        }
        throw new Error("Primary GeoIP returned invalid payload");
      } catch {
        try {
          const d2 = await fetchWithTimeout("https://ipapi.co/json/");
          if (d2 && d2.ip) {
            setClientGeo({
              ip: d2.ip,
              city: d2.city || "\u2014",
              region: d2.region || "",
              country: d2.country_name || d2.country || "\u2014",
              countryCode: d2.country_code || "",
              isp: d2.org || "\u2014",
              asn: d2.asn || "",
              timezone: d2.timezone || tz,
              coords: typeof d2.latitude === "number" && typeof d2.longitude === "number" ? `${Number(d2.latitude).toFixed(2)}, ${Number(d2.longitude).toFixed(2)}` : "\u2014",
              provider: "ipapi.co"
            });
            setGeoLoading(false);
            return;
          }
          throw new Error("Secondary GeoIP returned invalid payload");
        } catch {
          setGeoError(
            t(lang, "monitor.public_geoip_api_unreachable"));
          setGeoLoading(false);
        }
      }
    })();
    setServerLoading(true);
    const t0 = performance.now();
    try {
      const res = await fetch("/api/system-info");
      const pingMs = Math.max(1, Math.round(performance.now() - t0));
      if (res.ok) {
        const payload = await res.json();
        if (payload?.server) {
          setServerInfo({
            ...payload.server,
            pingMs
          });
        }
      }
    } catch {
    } finally {
      setServerLoading(false);
    }
  }, [lang]);
  useEffect(() => {
    if (!isOpen) return;
    if (!hasLoadedOnceRef.current) {
      hasLoadedOnceRef.current = true;
      fetchDiagnostics();
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, fetchDiagnostics]);
  if (!shouldRender) return null;
  const width = 220;
  const height = 40;
  const maxVal = Math.max(65, ...metrics.fpsHistory);
  const points = metrics.fpsHistory.map((val, idx) => {
    const x = idx / Math.max(1, metrics.fpsHistory.length - 1) * width;
    const clamped = Math.max(0, Math.min(maxVal, val));
    const y = height - 5 - clamped / maxVal * (height - 10);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const linePath = `M ${points.join(" L ")}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;
  const domRatioPct = Math.min(100, Math.max(10, Math.round(metrics.domNodes / 2500 * 100)));
  const barPct = metrics.heapPct !== null ? metrics.heapPct : domRatioPct;
  const maskedIp = clientGeo?.ip ? clientGeo.ip.includes(".") ? clientGeo.ip.replace(/\.\d+\.\d+$/, ".\u2022\u2022\u2022.\u2022\u2022\u2022") : `${clientGeo.ip.slice(0, 8)}\u2022\u2022\u2022\u2022` : "\u2014";
  return <div
    ref={dialogRef}
    data-os-modal="true"
    role="dialog"
    aria-modal="true"
    onClick={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
    className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 ${isClosing ? "os-backdrop-out" : "os-backdrop-in"}`}
  >
      <div
    className={`w-full max-w-3xl max-h-[88vh] overflow-y-auto custom-scrollbar glass-panel p-5 sm:p-6 rounded-lg border border-slate-600/40 relative ${isClosing ? "os-window-out" : "os-window-in"}`}
  >

        <div className="flex items-center justify-between pb-3.5 border-b border-slate-700/70 mb-4 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-slate-600/20 border border-slate-600/40 shrink-0">
              <Activity className="w-5 h-5" style={{ color: "var(--theme-accent)" }} />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white sm:truncate">
                {t(lang, "monitor.client_environment_geoip_server")}
              </h2>
              <p className="text-[11px] text-slate-400 sm:truncate">
                {t(lang, "monitor.real_time_client_os")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
    type="button"
    onClick={fetchDiagnostics}
    disabled={geoLoading || serverLoading}
    title={t(lang, "monitor.refresh_diagnostics")}
    className={`py-1.5 px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${isLight ? "bg-white hover:bg-slate-200 border-slate-300 text-slate-800" : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200"}`}
  >
              <RefreshCw className={`w-3.5 h-3.5 ${geoLoading || serverLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{t(lang, "monitor.refresh")}</span>
            </button>

            <button
    type="button"
    onClick={onClose}
    data-autofocus
    aria-label={t(lang, "monitor.close")}
    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
  >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">

          <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/70">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Laptop className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
                <span>{t(lang, "monitor.your_device_os")}</span>
              </span>
              <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                {deviceInfo.arch}
              </span>
            </div>

            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-slate-400">{t(lang, "monitor.operating_system")}</span>
                <span dir="ltr" className="font-bold text-white truncate">{deviceInfo.osName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-slate-400">{t(lang, "monitor.browser_engine")}</span>
                <span dir="ltr" className="font-bold text-white truncate">{deviceInfo.browserName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-slate-400">{t(lang, "monitor.cpu_device_ram")}</span>
                <span dir="ltr" className="font-bold text-white tabular-nums">
                  {toLocalizedDigits(String(metrics.cores), lang)} {t(lang, "monitor.cores")}
                  {deviceInfo.deviceMemoryGb ? ` \xB7 ${toLocalizedDigits(String(deviceInfo.deviceMemoryGb), lang)} GB` : ""}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-slate-400">{t(lang, "monitor.display_viewport")}</span>
                <span dir="ltr" className="font-semibold text-white tabular-nums">
                  {deviceInfo.screenRes} ({deviceInfo.dpr})
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-slate-400">{t(lang, "monitor.locale_os_theme")}</span>
                <span dir="ltr" className="font-semibold text-white">
                  {deviceInfo.language} · {deviceInfo.colorScheme}
                </span>
              </div>
            </div>
          </div>


          <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/70">
              <span className="font-bold text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
                <span>{t(lang, "monitor.your_location_isp")}</span>
              </span>
              {clientGeo?.provider && <span dir="ltr" className="text-[10px] font-mono text-slate-400">
                  via {clientGeo.provider}
                </span>}
            </div>

            {geoLoading ? <div className="py-6 text-center text-[11px] font-mono text-slate-400 animate-pulse">
                {t(lang, "monitor.resolving_public_ip_geolocation")}
              </div> : clientGeo ? <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.public_ip")}</span>
                  <div className="flex items-center gap-1.5">
                    <span dir="ltr" className="font-bold text-white tabular-nums">
                      {maskIp ? maskedIp : clientGeo.ip}
                    </span>
                    <button
    type="button"
    onClick={() => setMaskIp((v) => !v)}
    title={maskIp ? t(lang, "monitor.show_ip"): t(lang, "monitor.mask_ip")}
    aria-label={maskIp ? t(lang, "monitor.show_ip"): t(lang, "monitor.mask_ip")}
    className="text-slate-400 hover:text-white cursor-pointer"
  >
                      {maskIp ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.location")}</span>
                  <span dir="ltr" className="font-bold text-white truncate">
                    {[clientGeo.city, clientGeo.region, clientGeo.countryCode || clientGeo.country].filter(Boolean).join(", ")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.isp_provider")}</span>
                  <span dir="ltr" className="font-semibold text-white truncate max-w-[190px]" title={clientGeo.isp}>
                    {clientGeo.isp} {clientGeo.asn ? `(${clientGeo.asn})` : ""}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.timezone")}</span>
                  <span dir="ltr" className="font-semibold text-white truncate">{clientGeo.timezone}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.approx_coords")}</span>
                  <span dir="ltr" className="font-semibold text-white tabular-nums">{clientGeo.coords}</span>
                </div>
              </div> : <div className="space-y-1.5 text-[11px] font-mono">
                <p className="font-sans text-slate-400 leading-relaxed">{geoError}</p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.browser_timezone")}</span>
                  <span dir="ltr" className="font-bold text-white">{deviceInfo.timezone}</span>
                </div>
              </div>}
          </div>


          <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/70">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Server className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
                <span>{t(lang, "monitor.host_server_location")}</span>
              </span>
              {serverInfo && <span dir="ltr" className="text-[10px] font-mono font-bold text-white tabular-nums">
                  {toLocalizedDigits(String(serverInfo.pingMs), lang)} ms
                </span>}
            </div>

            {serverLoading && !serverInfo ? <div className="py-6 text-center text-[11px] font-mono text-slate-400 animate-pulse">
                {t(lang, "monitor.querying_host_server_diagnostics")}
              </div> : serverInfo ? <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.server_location")}</span>
                  <span dir="ltr" className="font-bold text-white truncate">
                    {serverInfo.geo ? [serverInfo.geo.city, serverInfo.geo.countryCode || serverInfo.geo.country].filter(Boolean).join(", ") : t(lang, "monitor.edge_local_node")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.cloud_isp")}</span>
                  <span dir="ltr" className="font-semibold text-white truncate max-w-[190px]">
                    {serverInfo.geo?.isp || serverInfo.host}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.server_runtime")}</span>
                  <span dir="ltr" className="font-bold text-white truncate">
                    {serverInfo.platform} {serverInfo.arch} · {serverInfo.nodeVersion}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.server_capacity")}</span>
                  <span dir="ltr" className="font-semibold text-white tabular-nums">
                    {toLocalizedDigits(String(serverInfo.cpuCount), lang)} vCPU ·{" "}
                    {toLocalizedDigits(String(serverInfo.usedMemMb), lang)}/{toLocalizedDigits(String(serverInfo.totalMemMb), lang)} MB
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.endpoint_latency")}</span>
                  <span dir="ltr" className="font-semibold text-white truncate max-w-[190px]" title={serverInfo.host}>
                    {serverInfo.protocol.toUpperCase()} · {toLocalizedDigits(String(serverInfo.pingMs), lang)}ms
                  </span>
                </div>
              </div> : <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.host_domain")}</span>
                  <span dir="ltr" className="font-bold text-white truncate">{window.location.host}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-slate-400">{t(lang, "monitor.protocol")}</span>
                  <span dir="ltr" className="font-bold text-white">{window.location.protocol.replace(":", "").toUpperCase()}</span>
                </div>
              </div>}
          </div>


          <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-700/80 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700/70">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Monitor className="w-4 h-4 shrink-0" style={{ color: "var(--theme-accent)" }} />
                <span>{t(lang, "monitor.live_client_performance")}</span>
              </span>
              <span dir="ltr" className="text-[11px] font-mono font-bold text-white tabular-nums">
                {toLocalizedDigits(String(metrics.fps), lang)} FPS · {toLocalizedDigits(String(metrics.frameMs), lang)}ms
              </span>
            </div>

            <div
    className={`w-full rounded-lg overflow-hidden border px-1.5 pt-1 ${isLight ? "bg-white border-slate-300" : "bg-slate-900/60 border-slate-800/80"}`}
  >
              <svg
    viewBox={`0 0 ${width} ${height}`}
    className="w-full h-9 block overflow-visible"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
                <defs>
                  <linearGradient id="persolModalSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--theme-accent)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--theme-accent)" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill="url(#persolModalSpark)" />
                <path
    d={linePath}
    fill="none"
    stroke="var(--theme-accent)"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
  />
              </svg>
            </div>

            <div className="space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-sans text-slate-400">
                  <HardDrive className="w-3 h-3 shrink-0" />
                  <span>
                    {metrics.usedHeapMb !== null ? t(lang, "monitor.browser_js_heap"): t(lang, "monitor.active_dom_nodes")}
                  </span>
                </span>
                <span dir="ltr" className="font-bold text-white tabular-nums">
                  {metrics.usedHeapMb !== null && metrics.totalHeapMb !== null ? `${toLocalizedDigits(String(metrics.usedHeapMb), lang)} / ${toLocalizedDigits(String(metrics.totalHeapMb), lang)} MB` : `${toLocalizedDigits(String(metrics.domNodes), lang)} nodes`}
                </span>
              </div>

              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isLight ? "bg-slate-200" : "bg-slate-800"}`}>
                <div
    className="h-full w-full rounded-full transition-transform duration-(--dur-enter) origin-left rtl:origin-right"
    style={{
      transform: `scaleX(${barPct / 100})`,
      backgroundColor: "var(--theme-accent)"
    }}
  />
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums border-t border-slate-700/60">
              <span className="flex items-center gap-1.5 text-slate-300">
                {metrics.online ? <Wifi className="w-3.5 h-3.5 shrink-0" /> : <WifiOff className="w-3.5 h-3.5 shrink-0 text-rose-500" />}
                <span dir="ltr">{toLocalizedDigits(metrics.networkLabel, lang)}</span>
              </span>
              <span className="text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span>{t(lang, "monitor.session")}</span>
                <span dir="ltr" className="font-bold text-white">{formatUptime(metrics.uptimeSeconds, lang)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>;
};
export {
  SystemInspectorModal,
  SystemResourceMonitor,
  useSystemResourceMetrics
};
