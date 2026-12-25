const SystemBackground = ({ pattern, theme }) => {
  const isLight = theme === "light";
  return <>
      {pattern === "matrix-grid" && <>
          <div className="fixed inset-0 bg-dense-grid opacity-40 pointer-events-none z-0" />
          <div className="fixed inset-0 bg-honeycomb-right opacity-35 pointer-events-none z-0" />
          <div className="fixed inset-0 bg-circuit-left opacity-30 pointer-events-none z-0" />
        </>}

      {pattern === "circuit-topology" && <svg
    className="fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-300"
    style={{
      color: "rgb(var(--theme-grid-rgb))",
      opacity: isLight ? 0.14 : 0.12
    }}
    aria-hidden="true"
  >
          <defs>
            <pattern id="sys-circuit-pattern" width="96" height="96" patternUnits="userSpaceOnUse">
              <path
    d="M0 24 H28 L40 36 H72 L84 24 H96 M0 72 H20 L32 60 H60 L76 76 H96 M24 0 V18 L36 30 M64 0 V24 L52 36 V60 M48 96 V76 L60 64"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
  />
              <circle cx="28" cy="24" r="2.2" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="72" cy="36" r="2" fill="currentColor" fillOpacity="0.55" />
              <circle cx="32" cy="60" r="2.2" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="76" cy="76" r="2" fill="currentColor" fillOpacity="0.55" />
              <rect x="49" y="57" width="5" height="5" fill="none" stroke="currentColor" strokeWidth="0.9" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sys-circuit-pattern)" />
        </svg>}

      {pattern === "iso-blueprint" && <svg
    className="fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-300"
    style={{
      color: "rgb(var(--theme-grid-rgb))",
      opacity: isLight ? 0.13 : 0.11
    }}
    aria-hidden="true"
  >
          <defs>
            <pattern id="sys-iso-pattern" width="80" height="80" patternUnits="userSpaceOnUse">
              <path
    d="M0 40 H80 M40 0 V80 M0 0 L80 80 M80 0 L0 80"
    fill="none"
    stroke="currentColor"
    strokeWidth="0.6"
    strokeOpacity="0.55"
  />
              <path
    d="M35 40 H45 M40 35 V45"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
  />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sys-iso-pattern)" />
        </svg>}

      {pattern === "telemetry-horizon" && <svg
    className="fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-300"
    style={{
      color: "rgb(var(--theme-grid-rgb))",
      opacity: isLight ? 0.13 : 0.12
    }}
    aria-hidden="true"
  >
          <defs>
            <pattern id="sys-scan-lines" width="100%" height="6" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="100%" y2="0" stroke="currentColor" strokeWidth="0.6" strokeOpacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sys-scan-lines)" />
          <g opacity="0.75">
            <circle cx="50%" cy="50%" r="160" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="4 6" />
            <circle cx="50%" cy="50%" r="290" fill="none" stroke="currentColor" strokeWidth="0.8" />
            <circle cx="50%" cy="50%" r="430" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="8 8" />
            <circle cx="50%" cy="50%" r="590" fill="none" stroke="currentColor" strokeWidth="0.7" />
          </g>
        </svg>}

      {pattern === "waveform-spectrum" && <svg
    className="fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-300"
    style={{
      color: "rgb(var(--theme-grid-rgb))",
      opacity: isLight ? 0.15 : 0.14
    }}
    aria-hidden="true"
  >
          <defs>
            <pattern id="sys-wave-pattern" width="240" height="120" patternUnits="userSpaceOnUse">

              <line x1="0" y1="60" x2="240" y2="60" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 6" strokeOpacity="0.55" />
              <line x1="120" y1="0" x2="120" y2="120" stroke="currentColor" strokeWidth="0.45" strokeOpacity="0.3" />

              <path
    d="M0 60 C 40 16, 80 16, 120 60 C 160 104, 200 104, 240 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.05"
  />

              <path
    d="M0 60 C 40 94, 80 94, 120 60 C 160 26, 200 26, 240 60"
    fill="none"
    stroke="currentColor"
    strokeWidth="0.75"
    strokeOpacity="0.65"
    strokeDasharray="5 4"
  />

              <circle cx="0" cy="60" r="1.8" fill="currentColor" fillOpacity="0.7" />
              <circle cx="120" cy="60" r="1.8" fill="currentColor" fillOpacity="0.7" />
              <circle cx="240" cy="60" r="1.8" fill="currentColor" fillOpacity="0.7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sys-wave-pattern)" />
        </svg>}


      <div
    className="fixed top-1/4 left-1/3 w-96 h-96 rounded-full blur-[120px] pointer-events-none z-0 transition-colors duration-300"
    style={{
      backgroundColor: `rgba(var(--theme-glow-rgb), ${isLight ? "0.16" : "0.12"})`
    }}
  />
    </>;
};
export {
  SystemBackground
};
