const PERSOL_CLIENTS = [
  { logoTag: "SZB" },
  { logoTag: "SSZ" },
  { logoTag: "PSR" },
  { logoTag: "ADM" },
  { logoTag: "SNP" },
  { logoTag: "ZRN" },
  { logoTag: "GSH" },
  { logoTag: "NKH" }
];
const CORE_VALUES = [
  {
    id: 1,
    icon: "Target"
  },
  {
    id: 2,
    icon: "Handshake"
  },
  {
    id: 3,
    icon: "Layers"
  },
  {
    id: 4,
    icon: "Globe"
  }
];
const MAIN_SERVICES = [
  {
    id: "ai-solutions",
    iconName: "Bot",
    tabKey: "ai-solutions"
  },
  {
    id: "bi-solutions",
    iconName: "BarChart2",
    tabKey: "bi-solutions"
  },
  {
    id: "web-apps",
    iconName: "Layout",
    tabKey: "web-apps"
  },
  {
    id: "bpm-solutions",
    iconName: "GitMerge",
    tabKey: "bpm-solutions"
  }
];
const AI_AGENT_BENEFITS = [
  {
    id: 1,
    icon: "Clock"
  },
  {
    id: 2,
    icon: "Smile"
  },
  {
    id: 3,
    icon: "TrendingDown"
  },
  {
    id: 4,
    icon: "Zap"
  }
];
const AI_ADVANTAGES_14 = [
  { id: 1, category: "cost" },
  { id: 2, category: "speed" },
  { id: 3, category: "quality" },
  { id: 4, category: "quality" },
  { id: 5, category: "quality" },
  { id: 6, category: "speed" },
  { id: 7, category: "quality" },
  { id: 8, category: "quality" },
  { id: 9, category: "speed" },
  { id: 10, category: "security" },
  { id: 11, category: "quality" },
  { id: 12, category: "speed" },
  { id: 13, category: "quality" },
  { id: 14, category: "quality" }
];
const AI_IMPLEMENTATION_STEPS = [
  {
    stepNumber: 1
  },
  {
    stepNumber: 2
  },
  {
    stepNumber: 3
  },
  {
    stepNumber: 4
  }
];
const BLOG_POSTS = [
  {
    id: "post-1",
    slug: "از-سنجه-تا-شاخص-کلیدی-عملکرد"
  },
  {
    id: "post-2",
    slug: "آشنایی-با-داده-و-بانک-اطلاعاتی"
  },
  {
    id: "post-3",
    slug: "نگاهی-بر-دانش-تخصص-و-مشاغل-حوزه-تحلیل-داده"
  }
];
const PERSOL_PROJECTS = [
  {
    id: "proj-1",
    completionRate: 100,
    tags: ["Power BI", "SQL Server", "BPM", "AI Forecasting"]
  },
  {
    id: "proj-2",
    completionRate: 90,
    tags: ["NLP", "Gemini AI", "24/7 Agent", "CRM Link"]
  },
  {
    id: "proj-3",
    completionRate: 100,
    tags: ["React", "Express", "BPMN", "Fast Analytics"]
  },
  {
    id: "proj-4",
    completionRate: 95,
    tags: ["Power BI", "Data Analytics", "KPI Monitor"]
  }
];
const PERSOL_METRICS = [
  {
    id: "users",
    value: "+1",
    isPositive: true,
    icon: "Users"
  },
  {
    id: "projects",
    value: `+${PERSOL_PROJECTS.length}`,
    isPositive: true,
    icon: "FolderCheck"
  },
  {
    id: "dashboards",
    value: "+2",
    isPositive: true,
    icon: "BarChart3"
  },
  {
    id: "services",
    value: "+1",
    isPositive: true,
    icon: "Cpu"
  }
];
const BI_FEATURES = [
  {
    id: "finance"
  },
  {
    id: "sales"
  },
  {
    id: "hr"
  },
  {
    id: "supply"
  }
];
export {
  AI_ADVANTAGES_14,
  AI_AGENT_BENEFITS,
  AI_IMPLEMENTATION_STEPS,
  BI_FEATURES,
  BLOG_POSTS,
  CORE_VALUES,
  MAIN_SERVICES,
  PERSOL_CLIENTS,
  PERSOL_METRICS,
  PERSOL_PROJECTS
};
