const PBMonogramLogo = ({ size = "md", showGlow = true }) => {
  const sizeMap = {
    sm: "w-8 h-8",
    md: "w-11 h-11",
    lg: "w-16 h-16",
    xl: "w-24 h-24"
  };
  return <div className={`relative flex items-center justify-center ${sizeMap[size]}`}>

      {showGlow && <div className="absolute inset-0 rounded-full bg-slate-300/20 blur-md animate-pulse-glow" />}
      

      <svg
    aria-hidden="true"
    viewBox="0 0 100 100"
    className="w-full h-full relative z-10"
    style={{ filter: "drop-shadow(0 0 8px rgba(var(--theme-glow-rgb), 0.55))" }}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
        <defs>
          <linearGradient id="metallicSilver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "var(--theme-accent-strong)" }} />
            <stop offset="50%" style={{ stopColor: "var(--theme-accent)" }} />
            <stop offset="100%" style={{ stopColor: "var(--theme-accent-fg)" }} />
          </linearGradient>
          
          <linearGradient id="chromeSilver" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "var(--theme-accent-strong)" }} />
            <stop offset="50%" style={{ stopColor: "var(--theme-accent-fg)" }} />
            <stop offset="100%" style={{ stopColor: "var(--theme-accent)" }} />
          </linearGradient>

          <filter id="silverGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>


        <path
    d="M50 8 L85 28 L85 72 L50 92 L15 72 L15 28 Z"
    stroke="url(#metallicSilver)"
    strokeWidth="2.5"
    strokeDasharray="4 2"
    className="opacity-75"
  />


        <path
    d="M28 25 V75 M28 25 H48 C58 25, 58 48, 48 48 H28"
    stroke="url(#metallicSilver)"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  />


        <path
    d="M48 25 H68 C78 25, 78 48, 68 48 H48 M48 48 H72 C82 48, 82 75, 72 75 H28"
    stroke="url(#chromeSilver)"
    strokeWidth="4.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    filter="url(#silverGlow)"
  />


        <line x1="28" y1="36" x2="18" y2="36" style={{ stroke: "var(--theme-accent-fg)" }} strokeWidth="2" strokeDasharray="2 2" />
        <line x1="28" y1="62" x2="18" y2="62" style={{ stroke: "var(--theme-accent-fg)" }} strokeWidth="2" strokeDasharray="2 2" />
        <line x1="48" y1="48" x2="48" y2="75" stroke="url(#metallicSilver)" strokeWidth="3" />


        <circle cx="28" cy="25" r="3.5" style={{ fill: "var(--theme-accent-strong)" }} className="animate-ping opacity-75" />
        <circle cx="28" cy="25" r="3.5" style={{ fill: "var(--theme-accent-strong)" }} filter="url(#silverGlow)" />
        <circle cx="48" cy="25" r="3" style={{ fill: "var(--theme-accent)" }} />
        <circle cx="68" cy="25" r="3" style={{ fill: "var(--theme-accent)" }} />
        <circle cx="48" cy="48" r="3.5" style={{ fill: "var(--theme-accent-strong)" }} />
        <circle cx="72" cy="48" r="3" style={{ fill: "var(--theme-accent)" }} />
        <circle cx="28" cy="75" r="3.5" style={{ fill: "var(--theme-accent-strong)" }} />
        <circle cx="72" cy="75" r="3" style={{ fill: "var(--theme-accent)" }} />
        <circle cx="18" cy="36" r="2" style={{ fill: "var(--theme-accent)" }} />
        <circle cx="18" cy="62" r="2" style={{ fill: "var(--theme-accent)" }} />
      </svg>
    </div>;
};
export {
  PBMonogramLogo
};
