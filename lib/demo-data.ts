export type UserRole = "employee" | "manager";
export type KhombisaLocale = "en" | "zu";
export type AppRoute = "/" | "/leave/new" | "/analytics";

export interface BilingualText {
  en: string;
  zu: string;
}

export function pickText(text: BilingualText, locale: KhombisaLocale): string {
  return locale === "zu" ? text.zu : text.en;
}

export function normalizeRoute(pathname: string | null | undefined): AppRoute {
  if (!pathname || pathname === "/") return "/";
  const trimmed = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return (trimmed || "/") as AppRoute;
}

export interface RolePersona {
  role: UserRole;
  name: string;
  title: string;
  department: string;
  initials: string;
  welcomeHeadline: BilingualText;
  welcomeBody: BilingualText;
  primaryGuideId: string;
  primaryCtaLabel: BilingualText;
  checklistTitle: BilingualText;
}

export interface LeaveBalance {
  id: string;
  type: string;
  available: number;
  total: number;
  used: number;
  unit: string;
  note: string;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  employeeRole: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  status: "Approved" | "Pending" | "Declined";
  reason: string;
  submittedAt: string;
  isCurrentUser?: boolean;
}

export interface KhombisaStep {
  route: AppRoute;
  selector: string;
  fallbackSelector?: string;
  title: BilingualText;
  description: BilingualText;
  side?: "top" | "bottom" | "left" | "right";
}

export interface KhombisaGuide {
  id: string;
  title: BilingualText;
  description: BilingualText;
  recommendedRole: UserRole;
  suggestedRoutes: AppRoute[];
  estimatedTime: string;
  tags: string[];
  steps: KhombisaStep[];
}

export interface ContextualBeaconDef {
  id: string;
  title: BilingualText;
  body: BilingualText;
  relatedGuideId?: string;
}

export interface PageContextualTipDef {
  id: string;
  route: AppRoute;
  role: UserRole;
  message: BilingualText;
  guideId: string;
}

export interface StepDropoffMetric {
  stepNumber: number;
  stepTitle: string;
  reached: number;
  dropped: number;
  dropoffRatePct: number;
  retainedPct: number;
  insight?: string;
}

export interface GuideAnalyticsSample {
  guideId: string;
  guideTitle: string;
  targetRole: string;
  started: number;
  completed: number;
  completionRatePct: number;
  avgDuration: string;
  struggleSummary: string;
  suggestedAction: string;
  steps: StepDropoffMetric[];
}

export interface SearchedTopicSample {
  topic: string;
  searches: number;
  hasGuide: boolean;
  mappedGuideTitle: string;
}

export const KHOMBISA_UI = {
  stepOf: (current: number, total: number, locale: KhombisaLocale) =>
    locale === "zu"
      ? `Isinyathelo ${current} kwangu-${total}`
      : `Step ${current} of ${total}`,
  back: { en: "Back", zu: "Emuva" },
  next: { en: "Next", zu: "Okulandelayo" },
  finish: { en: "Finish", zu: "Qeda" },
  nextGuideBtn: { en: "Next guide →", zu: "Esilandelayo →" },
  upNextLabel: { en: "Up next", zu: "Okulandelayo" },
  skip: { en: "Skip", zu: "Yeqa" },
  exploreOwn: { en: "Explore on my own", zu: "Ngizozibonela" },
  interactiveSequence: { en: "Interactive sequence", zu: "Uchungechunge lwezinyathelo" },
  start: { en: "Start", zu: "Qala" },
  replay: { en: "Replay", zu: "Phinda" },
  restart: { en: "Restart", zu: "Qala kabusha" },
  done: { en: "Done", zu: "Kwenziwe" },
  guidesCount: (count: number, locale: KhombisaLocale) =>
    locale === "zu" ? `${count} iziqondiso` : `${count} guides`,
  studioGuidesTitle: { en: "Khombisa Guides", zu: "Iziqondiso ze-Khombisa" },
  suggestedForYou: { en: "Suggested for you", zu: "Okuphakanyiselwe wena" },
  allRoleGuides: (role: UserRole, locale: KhombisaLocale) =>
    locale === "zu"
      ? role === "manager"
        ? "Zonke iziqondiso zomphathi"
        : "Zonke iziqondiso zesisebenzi"
      : role === "manager"
        ? "All manager guides"
        : "All employee guides",
  searchPlaceholder: {
    en: "Search guides for your role...",
    zu: "Sesha iziqondiso zendima yakho...",
  },
  noGuidesMatched: { en: "No guides matched", zu: "Azikho iziqondiso ezitholakele:" },
  clearSearch: { en: "Clear search", zu: "Sula ukusesha" },
  cantFindIt: { en: "Can't find it?", zu: "Awukutholi?" },
  hideSupport: { en: "Hide support", zu: "Vala usizo" },
  supportTitle: {
    en: "Need a human? Contact People Ops",
    zu: "Udinga usizo? Xhumana ne-People Ops",
  },
  supportBody: {
    en: "Email people-ops@demohr.co.za or message #ask-people-ops on Slack. Typical response under 2 hours (Mon–Fri, 08:00–17:00 SAST).",
    zu: "Thumela i-imeyili ku-people-ops@demohr.co.za noma ubhale ku-Slack #ask-people-ops. Impendulo ijwayele ukufika kungakapheli amahora ama-2.",
  },
  welcomeDialogLink: { en: "Welcome dialog", zu: "Iwindi lokwamukela" },
  checklistBadge: { en: "Checklist", zu: "Uhlu" },
  checklistProgress: (done: number, total: number, locale: KhombisaLocale) =>
    locale === "zu" ? `${done} kwangu-${total} kwenziwe` : `${done} of ${total} done`,
  checklistAllDone: {
    en: "All role guides done — you've mastered this workspace.",
    zu: "Zonke iziqondiso ziphelile — usuyazi kahle le sistimu.",
  },
  confidenceHeadline: {
    en: "You've got this.",
    zu: "Uyakwazi lokhu.",
  },
  confidenceSub: (guideTitle: string, locale: KhombisaLocale) =>
    locale === "zu"
      ? `Uqede isiqondiso: “${guideTitle}”. Ungasiphinda noma nini.`
      : `You completed “${guideTitle}”. Replay it anytime from Khombisa.`,
  feedbackPrompt: {
    en: "Was this guide helpful?",
    zu: "Ngabe lesi siqondiso sikusizile?",
  },
  feedbackThanks: {
    en: "Thanks — your feedback improves these guides.",
    zu: "Siyabonga — impendulo yakho ithuthukisa iziqondiso.",
  },
  pageTipBadge: {
    en: "Khombisa Tip",
    zu: "Ithiphu le-Khombisa",
  },
  launchGuide: {
    en: "Show me",
    zu: "Ngikhombise",
  },
  guidesTab: {
    en: "Guides",
    zu: "Iziqondiso",
  },
  askAiTab: {
    en: "Ask AI",
    zu: "Buza i-AI",
  },
  askAiDockLabel: {
    en: "Ask AI",
    zu: "Buza i-AI",
  },
  askAiTitle: {
    en: "Khombisa Assistant",
    zu: "Umsizi we-Khombisa",
  },
  askAiWelcome: {
    en: "Ask me anything about Demo HR — leave balances, public holidays, approvals, or how to use any feature.",
    zu: "Ngibuze noma yini nge-Demo HR — izinsuku zekhefu, amaholide omphakathi, ukuvunywa, noma indlela yokusebenzisa lolu hlelo.",
  },
  askAiPlaceholder: {
    en: "Ask a question about Demo HR...",
    zu: "Buza umbuzo nge-Demo HR...",
  },
  askAiSend: {
    en: "Send",
    zu: "Thumela",
  },
  askAiThinking: {
    en: "Thinking...",
    zu: "Iyacabanga...",
  },
  askAiClear: {
    en: "New chat",
    zu: "Qala kabusha",
  },
  askAiInstead: {
    en: "Ask AI instead",
    zu: "Buza i-AI esikhundleni",
  },
  askAiLaunchGuide: {
    en: "Launch interactive guide →",
    zu: "Qala isiqondiso esisebenzisanayo →",
  },
  askAiTryAsking: {
    en: "Try asking",
    zu: "Zama ukubuza",
  },
};

export const ROLE_PERSONAS: Record<UserRole, RolePersona> = {
  employee: {
    role: "employee",
    name: "Sipho Dlamini",
    title: "Product Designer",
    department: "Design & Research",
    initials: "SD",
    welcomeHeadline: {
      en: "Sawubona, Sipho — let Khombisa show you around",
      zu: "Sawubona, Sipho — ake i-Khombisa ikubonise indlela",
    },
    welcomeBody: {
      en: "“Khombisa” means “show” in isiZulu. Instead of reading a static manual, follow a live walkthrough right inside Demo HR to submit your first leave request.",
      zu: "Igama elithi “Khombisa” lisho ukubonisa ngesiZulu. Landela izinyathelo ezibukhoma ngaphakathi kwe-Demo HR ukuze ufake isicelo sakho sekhefu kalula.",
    },
    primaryGuideId: "apply-for-leave",
    primaryCtaLabel: {
      en: "Start Leave Walkthrough (4 steps)",
      zu: "Qala Isiqondiso Sekhefu (izinyathelo ezi-4)",
    },
    checklistTitle: {
      en: "Employee Onboarding",
      zu: "Ukungeniswa Kwesisebenzi",
    },
  },
  manager: {
    role: "manager",
    name: "Lindiwe Ndlovu",
    title: "Engineering Manager",
    department: "Platform Engineering",
    initials: "LN",
    welcomeHeadline: {
      en: "Welcome, Lindiwe — guide and support your team",
      zu: "Siyakwamukela, Lindiwe — hola futhi usize ithimba lakho",
    },
    welcomeBody: {
      en: "As a Manager, you can approve pending leave requests inline and inspect Khombisa adoption analytics to spot where people get stuck.",
      zu: "Njengomphathi, ungagunyaza izicelo zekhefu zethimba lakho futhi uhlole izibalo ze-Khombisa ukuze ubone lapho abasebenzisi bedinga usizo khona.",
    },
    primaryGuideId: "approve-team-leave",
    primaryCtaLabel: {
      en: "Walkthrough: Approve Leave (3 steps)",
      zu: "Qala: Gunyaza Ikhefu (izinyathelo ezi-3)",
    },
    checklistTitle: {
      en: "Manager Onboarding",
      zu: "Ukungeniswa Komphathi",
    },
  },
};

export const INITIAL_LEAVE_BALANCES: LeaveBalance[] = [
  {
    id: "annual",
    type: "Annual Leave",
    available: 16,
    total: 21,
    used: 5,
    unit: "days",
    note: "Accrues 1.75 days/month",
  },
  {
    id: "sick",
    type: "Sick Leave",
    available: 28,
    total: 30,
    used: 2,
    unit: "days",
    note: "36-month statutory cycle",
  },
  {
    id: "family",
    type: "Family Responsibility",
    available: 3,
    total: 3,
    used: 0,
    unit: "days",
    note: "Resets 1 January",
  },
  {
    id: "study",
    type: "Study Leave",
    available: 4,
    total: 5,
    used: 1,
    unit: "days",
    note: "Exam & coursework days",
  },
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: "LR-1042",
    employeeName: "Thabo Mokoena",
    employeeRole: "Frontend Engineer",
    type: "Annual Leave",
    startDate: "2026-12-21",
    endDate: "2026-12-24",
    days: 4,
    status: "Pending",
    reason: "Year-end family trip to Durban",
    submittedAt: "2 hours ago",
  },
  {
    id: "LR-1041",
    employeeName: "Sipho Dlamini",
    employeeRole: "Product Designer",
    type: "Annual Leave",
    startDate: "2026-11-16",
    endDate: "2026-11-20",
    days: 5,
    status: "Approved",
    reason: "Spring recharge break",
    submittedAt: "3 weeks ago",
    isCurrentUser: true,
  },
  {
    id: "LR-1039",
    employeeName: "Amahle Khumalo",
    employeeRole: "QA Analyst",
    type: "Study Leave",
    startDate: "2026-12-15",
    endDate: "2026-12-16",
    days: 2,
    status: "Pending",
    reason: "Postgraduate certification exam",
    submittedAt: "Yesterday",
  },
  {
    id: "LR-1035",
    employeeName: "Sipho Dlamini",
    employeeRole: "Product Designer",
    type: "Sick Leave",
    startDate: "2026-10-08",
    endDate: "2026-10-09",
    days: 2,
    status: "Approved",
    reason: "Seasonal flu recovery",
    submittedAt: "2 months ago",
    isCurrentUser: true,
  },
];

/**
 * 8 Interactive Guides (4 Employee + 4 Manager)
 * Strictly scoped by role, with page suggestions and full EN/ZU copy.
 */
export const KHOMBISA_GUIDES: KhombisaGuide[] = [
  // ================= EMPLOYEE GUIDES (4) =================
  {
    id: "apply-for-leave",
    title: {
      en: "Apply for Leave",
      zu: "Faka Isicelo Sekhefu",
    },
    description: {
      en: "Cross-page walkthrough: open the leave form, choose a category, pick dates, and submit.",
      zu: "Izinyathelo ezibukhoma: vula ifomu lekhefu, khetha uhlobo, khetha izinsuku, bese uthumela.",
    },
    recommendedRole: "employee",
    suggestedRoutes: ["/", "/leave/new"],
    estimatedTime: "1 min",
    tags: ["leave", "time off", "annual", "sick", "apply", "form", "ikhefu"],
    steps: [
      {
        route: "/",
        selector: "#tour-open-leave",
        title: {
          en: "Open the leave form",
          zu: "Vula ifomu lekhefu",
        },
        description: {
          en: "Click “Apply for leave” (or press Next) on your HR Overview to open the application workspace.",
          zu: "Chofoza “Apply for leave” (noma Okulandelayo) ukuze uvule ikhasi lokufaka isicelo.",
        },
        side: "bottom",
      },
      {
        route: "/leave/new",
        selector: "#tour-leave-type",
        title: {
          en: "Choose your leave type",
          zu: "Khetha uhlobo lwekhefu",
        },
        description: {
          en: "Select Annual, Sick, Family Responsibility, or Study leave based on your available entitlement.",
          zu: "Khetha uhlobo lwekhefu oluhambisana nesikhathi sakho sokuphumula.",
        },
        side: "bottom",
      },
      {
        route: "/leave/new",
        selector: "#tour-leave-dates",
        title: {
          en: "Pick your start and end dates",
          zu: "Khetha usuku lokuqala nolokugcina",
        },
        description: {
          en: "Choose the first and last day away. Weekends are excluded automatically from your day count.",
          zu: "Khetha izinsuku zekhefu. Izimpelasonto zikhishwa ngokuzenzakalelayo.",
        },
        side: "top",
      },
      {
        route: "/leave/new",
        selector: "#tour-leave-submit",
        title: {
          en: "Submit your application",
          zu: "Thumela isicelo sakho",
        },
        description: {
          en: "Click “Submit leave request” to notify your manager and add it to the live schedule.",
          zu: "Chofoza “Submit leave request” ukuze uthumele isicelo kumqondisi wakho.",
        },
        side: "top",
      },
    ],
  },
  {
    id: "check-leave-balances",
    title: {
      en: "Check Leave Balances & Accrual",
      zu: "Hlola Izinsuku Zekhefu Ezisele",
    },
    description: {
      en: "Understand your remaining days, segmented meters, and approval statuses on the Overview page.",
      zu: "Bona ukuthi zingaki izinsuku ezisele kanye nesimo sezicelo osuvele wazithumela.",
    },
    recommendedRole: "employee",
    suggestedRoutes: ["/"],
    estimatedTime: "45 sec",
    tags: ["balances", "accrual", "days left", "status", "izinsuku"],
    steps: [
      {
        route: "/",
        selector: "#tour-balance-cards",
        title: {
          en: "Review available entitlements",
          zu: "Buka izinsuku ezitholakalayo",
        },
        description: {
          en: "Each module displays your remaining days alongside your cycle total and monthly accrual rule.",
          zu: "Ikhadi ngalinye likhombisa izinsuku ezisele kanye nomthetho wokwanda kwazo.",
        },
        side: "bottom",
      },
      {
        route: "/",
        selector: "#tour-requests-table",
        title: {
          en: "Track approval status",
          zu: "Landelela isimo sesicelo",
        },
        description: {
          en: "Check whether your submitted applications are Pending or Approved in the live ledger.",
          zu: "Bona ukuthi izicelo zakho zisalindile (Pending) noma zigunyaziwe (Approved).",
        },
        side: "top",
      },
      {
        route: "/",
        selector: "#tour-open-leave",
        title: {
          en: "Start a new request anytime",
          zu: "Faka isicelo esisha noma nini",
        },
        description: {
          en: "Once you verify your balance, launch a new leave application right from this button.",
          zu: "Uma usubhekile izinsuku zakho, ungaqala isicelo esisha lapha.",
        },
        side: "bottom",
      },
    ],
  },
  {
    id: "filter-personal-schedule",
    title: {
      en: "Filter Personal vs. Team Schedule",
      zu: "Hlunga Ikhefu Lakho Nelethimba",
    },
    description: {
      en: "Isolate your own leave history and check public holidays before booking time away.",
      zu: "Hlukanisa izicelo zakho nezezakwenu bese ubheka amaholidi omphakathi.",
    },
    recommendedRole: "employee",
    suggestedRoutes: ["/"],
    estimatedTime: "45 sec",
    tags: ["filter", "schedule", "holiday", "mine", "team", "iholidi"],
    steps: [
      {
        route: "/",
        selector: "#tour-schedule-filter",
        title: {
          en: "Filter to your own requests",
          zu: "Hlunga izicelo zakho kuphela",
        },
        description: {
          en: "Switch between “All” and “Mine” to focus solely on your personal leave history.",
          zu: "Shintsha phakathi kuka-“All” no-“Mine” ukuze ubone izicelo zakho zodwa.",
        },
        side: "bottom",
      },
      {
        route: "/",
        selector: "#tour-sprint-coverage",
        title: {
          en: "Check upcoming public holidays",
          zu: "Bheka amaholidi azayo",
        },
        description: {
          en: "Public holidays like 16 December are listed here so you don't waste annual leave days.",
          zu: "Amaholidi omphakathi akhonjiswa lapha ukuze ungasebenzisi izinsuku zakho mahhala.",
        },
        side: "left",
      },
      {
        route: "/",
        selector: "#tour-requests-table",
        title: {
          en: "Coordinate with teammates",
          zu: "Hlela ngokubambisana nethimba",
        },
        description: {
          en: "Scan upcoming team windows so handover coverage stays smooth while you are away.",
          zu: "Bheka izinsuku zabanye ukuze umsebenzi uqhubeke kahle uma ungekho.",
        },
        side: "top",
      },
    ],
  },
  {
    id: "verify-working-days",
    title: {
      en: "Preview Balance Impact & Handover",
      zu: "Hlola Umthelela Wekhefu Nomlayezo",
    },
    description: {
      en: "Use the real-time request inspector on the leave form to preview net days and add handover notes.",
      zu: "Sebenzisa iwindi lokuhlola elibukhoma ukuze ubone izinsuku ezizodonswa bese ufaka umlayezo.",
    },
    recommendedRole: "employee",
    suggestedRoutes: ["/leave/new"],
    estimatedTime: "1 min",
    tags: ["inspector", "working days", "handover", "note", "balance", "preview"],
    steps: [
      {
        route: "/leave/new",
        selector: "#tour-leave-dates",
        title: {
          en: "Automatic business-day math",
          zu: "Ukubalwa kwezinsuku zomsebenzi",
        },
        description: {
          en: "Pick any date window and Demo HR immediately computes working days excluding weekends.",
          zu: "Khetha izinsuku; i-Demo HR ibala izinsuku zomsebenzi ngaphandle kwezimpelasonto.",
        },
        side: "bottom",
      },
      {
        route: "/leave/new",
        selector: "#tour-handover-note",
        title: {
          en: "Add a clear handover note",
          zu: "Faka umlayezo wokudlulisa umsebenzi",
        },
        description: {
          en: "Mention who is covering urgent tasks so your manager can approve without follow-up questions.",
          zu: "Chaza ukuthi ubani ozobamba umsebenzi ophuthumayo ngenkathi ungekho.",
        },
        side: "top",
      },
      {
        route: "/leave/new",
        selector: "#tour-live-inspector",
        title: {
          en: "Verify projected remaining balance",
          zu: "Qinisekisa izinsuku ezizosala",
        },
        description: {
          en: "The Live Inspector updates in real time to show your exact post-approval leave balance.",
          zu: "Iwindi lokuhlola likukhombisa ngaso leso sikhathi izinsuku ezizosala emva kwesicelo.",
        },
        side: "left",
      },
    ],
  },

  // ================= MANAGER GUIDES (4) =================
  {
    id: "approve-team-leave",
    title: {
      en: "Approve a Leave Request",
      zu: "Gunyaza Isicelo Sekhefu",
    },
    description: {
      en: "Step-by-step manager walkthrough: inspect a pending request, verify coverage, and approve inline.",
      zu: "Isiqondiso somphathi: hlola isicelo esilindile, bheka ithimba, bese usigunyaza.",
    },
    recommendedRole: "manager",
    suggestedRoutes: ["/"],
    estimatedTime: "1 min",
    tags: ["approve", "decline", "pending", "team", "manager", "requests", "gunyaza"],
    steps: [
      {
        route: "/",
        selector: "#tour-requests-table",
        title: {
          en: "Review pending team requests",
          zu: "Hlola izicelo zethimba ezilindile",
        },
        description: {
          en: "Pending submissions from your direct reports appear at the top of the Team Approvals ledger.",
          zu: "Izicelo ezisalinde ukugunyazwa zivela phezulu ohlwini lwethimba.",
        },
        side: "top",
      },
      {
        route: "/",
        selector: "#tour-sprint-coverage",
        title: {
          en: "Verify sprint headcount coverage",
          zu: "Qinisekisa ukutholakala kwethimba",
        },
        description: {
          en: "Confirm active team availability (92% online) and upcoming public holidays before deciding.",
          zu: "Bheka ukuthi bangaki abasebenzisi abakhona ngaphambi kokugunyaza ikhefu.",
        },
        side: "left",
      },
      {
        route: "/",
        selector: "#tour-manager-approve-target",
        fallbackSelector: "#tour-requests-table",
        title: {
          en: "Approve or decline inline",
          zu: "Gunyaza noma uqabe khona lapha",
        },
        description: {
          en: "Click “Approve” to confirm the leave immediately (or “Decline” if dates conflict with delivery).",
          zu: "Chofoza “Approve” ukuze ugunyaze isicelo ngaso leso sikhathi.",
        },
        side: "left",
      },
    ],
  },
  {
    id: "manager-analytics-tour",
    title: {
      en: "Tour Adoption & Drop-off Analytics",
      zu: "Hlola Izibalo Zokufunda Nokuyeka",
    },
    description: {
      en: "Explore guides started, completion rates, and the step-by-step retention funnel.",
      zu: "Bona iziqondiso eziqaliwe, izinga lokuqeda, kanye nalapho abasebenzisi beyeka khona.",
    },
    recommendedRole: "manager",
    suggestedRoutes: ["/analytics", "/"],
    estimatedTime: "1 min",
    tags: ["analytics", "drop-off", "completion", "funnel", "metrics", "izibalo"],
    steps: [
      {
        route: "/analytics",
        selector: "#tour-analytics-kpis",
        title: {
          en: "Track starts, completions & rate",
          zu: "Bheka iziqondiso eziqaliwe neziqediwe",
        },
        description: {
          en: "Monitor total guides started, guides completed, overall completion rate, and median duration.",
          zu: "Hlola isibalo seziqondiso eziqaliwe, eziqediwe, nesikhathi esijwayelekile.",
        },
        side: "bottom",
      },
      {
        route: "/analytics",
        selector: "#tour-guide-selector",
        title: {
          en: "Switch between walkthrough funnels",
          zu: "Khetha isiqondiso ofuna ukusihlola",
        },
        description: {
          en: "Filter the retention pipeline to inspect any Employee or Manager guide individually.",
          zu: "Khetha noma yisiphi isiqondiso ukuze ubone ukusebenza kwaso.",
        },
        side: "bottom",
      },
      {
        route: "/analytics",
        selector: "#tour-dropoff-funnel",
        title: {
          en: "Read step-by-step drop-off",
          zu: "Funda izinga lokuyeka ngesinyathelo",
        },
        description: {
          en: "Each node shows how many users reached the step and the percentage who exited before advancing.",
          zu: "Isinyathelo ngasinye sikhombisa abafikile kanyeochithekile ngaphambi kokuqhubeka.",
        },
        side: "top",
      },
    ],
  },
  {
    id: "diagnose-struggle-topics",
    title: {
      en: "Act on Struggle Steps & Search Gaps",
      zu: "Thola Izingqinamba Nezihloko Eziseshwayo",
    },
    description: {
      en: "Pinpoint the step with the highest drop-off, review recommended fixes, and spot missing help topics.",
      zu: "Thola isinyathelo esinobunzima kakhulu, funda isiphakamiso, bese ubona okuseshwa kakhulu.",
    },
    recommendedRole: "manager",
    suggestedRoutes: ["/analytics"],
    estimatedTime: "1 min",
    tags: ["struggle", "action", "search", "topics", "friction", "gaps"],
    steps: [
      {
        route: "/analytics",
        selector: "#tour-struggle-callout",
        title: {
          en: "Where users struggle & suggested fix",
          zu: "Lapho abasebenzisi bethwala kanzima khona",
        },
        description: {
          en: "Khombisa flags the step with the highest drop-off and recommends a concrete UX or tooltip action.",
          zu: "I-Khombisa ikhomba isinyathelo esinokuyeka okuphezulu bese iphakamisa isixazululo.",
        },
        side: "top",
      },
      {
        route: "/analytics",
        selector: "#tour-search-topics",
        title: {
          en: "Audit most searched help topics",
          zu: "Hlola izihloko eziseshwa kakhulu",
        },
        description: {
          en: "See what employees search for most and identify topics marked “Content gap” that need a new guide.",
          zu: "Bona ukuthi abasebenzisi basesha ini kakhulu ukuze wengeze iziqondiso ezintsha.",
        },
        side: "left",
      },
      {
        route: "/analytics",
        selector: "#tour-guide-benchmarks",
        title: {
          en: "Compare guide completion benchmarks",
          zu: "Qhathanisa izinga lokuqeda iziqondiso",
        },
        description: {
          en: "Click any benchmark card to pivot the drop-off pipeline and compare workflows.",
          zu: "Chofoza noma yiliphi ikhadi ukuze uqhathanise iziqondiso ezahlukene.",
        },
        side: "left",
      },
    ],
  },
  {
    id: "audit-team-coverage",
    title: {
      en: "Check Team Capacity Before Holidays",
      zu: "Hlola Amandla Ethimba Ngaphambi Kwamaholidi",
    },
    description: {
      en: "Cross-check sprint availability, overlapping leave dates, and jump to adoption metrics.",
      zu: "Qhathanisa abasebenzisi abakhona nezinsuku zekhefu ngaphambi kwamaholidi.",
    },
    recommendedRole: "manager",
    suggestedRoutes: ["/"],
    estimatedTime: "45 sec",
    tags: ["capacity", "coverage", "holidays", "sprint", "headcount"],
    steps: [
      {
        route: "/",
        selector: "#tour-sprint-coverage",
        title: {
          en: "Check active sprint headcount",
          zu: "Bheka isibalo sethimba elikhona",
        },
        description: {
          en: "Review current online headcount (11 / 12) and statutory holidays in the Studio Context card.",
          zu: "Hlola abasebenzisi abakhona (11 / 12) kanye namaholidi asemthethweni.",
        },
        side: "left",
      },
      {
        route: "/",
        selector: "#tour-requests-table",
        title: {
          en: "Scan overlapping leave windows",
          zu: "Bheka izinsuku zekhefu ezingqubuzanayo",
        },
        description: {
          en: "Compare start and end dates across engineers and analysts to prevent sprint bottlenecks.",
          zu: "Qhathanisa izinsuku zekhefu zethimba ukuze umsebenzi ungami.",
        },
        side: "top",
      },
      {
        route: "/",
        selector: "#tour-nav-analytics",
        title: {
          en: "Open Adoption Analytics",
          zu: "Vula Izibalo ze-Khombisa",
        },
        description: {
          en: "Switch to Adoption Analytics in the top dock anytime to review team onboarding health.",
          zu: "Chofoza i-Adoption Analytics phezulu ukuze ubone izibalo zethimba.",
        },
        side: "bottom",
      },
    ],
  },
];

export const CONTEXTUAL_BEACONS: Record<string, ContextualBeaconDef> = {
  "open-leave": {
    id: "open-leave",
    title: {
      en: "Book time away",
      zu: "Cela isikhathi sekhefu",
    },
    body: {
      en: "Opens the leave form where business days and your remaining balance are calculated automatically.",
      zu: "Ivula ifomu lekhefu lapho izinsuku zomsebenzi nezisele zibalwa ngokuzenzakalelayo.",
    },
    relatedGuideId: "apply-for-leave",
  },
  balances: {
    id: "balances",
    title: {
      en: "How leave balances accrue",
      zu: "Ukubalwa kwezinsuku zekhefu",
    },
    body: {
      en: "Annual leave accrues at 1.75 days/month (21 days/year). Public holidays and weekends never deduct from your balance.",
      zu: "Ikhefu lonyaka landa ngezinsuku eziyi-1.75 ngenyanga. Izimpelasonto namaholidi azidonswa.",
    },
    relatedGuideId: "check-leave-balances",
  },
  "manager-approvals": {
    id: "manager-approvals",
    title: {
      en: "Inline manager approvals",
      zu: "Ukugunyaza komphathi",
    },
    body: {
      en: "Approving updates the employee's schedule immediately. Check Sprint Availability on the right before approving overlapping dates.",
      zu: "Ukugunyaza kubuyekeza uhlelo lwesisebenzi ngaso leso sikhathi. Bheka ithimba elikhona kwesokudla kuqala.",
    },
    relatedGuideId: "approve-team-leave",
  },
  "leave-type": {
    id: "leave-type",
    title: {
      en: "Choosing the right category",
      zu: "Ukukhetha uhlobo olufanele",
    },
    body: {
      en: "Sick leave (>2 consecutive days) requires a medical certificate on return. Study leave covers approved exam and prep days.",
      zu: "Ikhefu lokugula (>2 izinsuku) lidinga incwadi kadokotela. Ikhefu lokufundaumboza izinsuku zezivivinyo.",
    },
  },
  "leave-dates": {
    id: "leave-dates",
    title: {
      en: "Weekends & public holidays",
      zu: "Izimpelasonto namaholidi",
    },
    body: {
      en: "Saturdays and Sundays are automatically excluded from the working-day count. Ensure end date is on or after start date.",
      zu: "UMgqibelo neSonto akubalwa ezinsukwini zomsebenzi. Qinisekisa ukuthi usuku lokugcina alukho ngaphambi kolokuqala.",
    },
  },
  "leave-submit": {
    id: "leave-submit",
    title: {
      en: "What happens after submitting?",
      zu: "Kwenzekani emva kokuthumela?",
    },
    body: {
      en: "Your request is logged as Pending, deducted from your projected balance, and routed to your manager for 1-click approval.",
      zu: "Isicelo sakho sibhalwa njengesilindile (Pending) bese sithunyelwa kumqondisi wakho ukuze asigunyaze.",
    },
  },
  "analytics-dropoff": {
    id: "analytics-dropoff",
    title: {
      en: "Reading step drop-off",
      zu: "Ukufunda izinga lokuyeka",
    },
    body: {
      en: "Step drop-off % measures users who reached that step but closed or skipped the walkthrough before advancing to the next step.",
      zu: "Izinga lokuyeka likala abasebenzisi abafike kuleso sinyathelo kodwa bayeka ngaphambi kokudlulela kwesilandelayo.",
    },
    relatedGuideId: "diagnose-struggle-topics",
  },
};

export const PAGE_CONTEXTUAL_TIPS: PageContextualTipDef[] = [
  {
    id: "emp-overview",
    route: "/",
    role: "employee",
    message: {
      en: "Planning year-end time off? Let Khombisa walk you through a leave request step by step.",
      zu: "Uhlela ikhefu? Ake i-Khombisa ikuhole ngesinyathelo ngesinyathelo ukufaka isicelo.",
    },
    guideId: "apply-for-leave",
  },
  {
    id: "emp-leave-new",
    route: "/leave/new",
    role: "employee",
    message: {
      en: "Tip: Weekends are excluded automatically — check the Live Inspector on the right before submitting.",
      zu: "Ithiphu: Izimpelasonto azibalwa — hlola iwindi elibukhoma kwesokudla ngaphambi kokuthumela.",
    },
    guideId: "verify-working-days",
  },
  {
    id: "mgr-overview",
    route: "/",
    role: "manager",
    message: {
      en: "Pending team leave requests are ready for review. Need a quick walkthrough of inline approvals?",
      zu: "Kunezicelo zekhefu zethimba ezilindile. Ufuna ukuboniswa indlela yokuzigunyaza?",
    },
    guideId: "approve-team-leave",
  },
  {
    id: "mgr-leave-new",
    route: "/leave/new",
    role: "manager",
    message: {
      en: "Managers use this same form for personal leave — balance impact previews live on the right.",
      zu: "Abaphathi basebenzisa leli fomu ukucela ikhefu labo — izinsuku ezisele zivela kwesokudla.",
    },
    guideId: "audit-team-coverage",
  },
  {
    id: "mgr-analytics",
    route: "/analytics",
    role: "manager",
    message: {
      en: "Step 03 (“Pick start & end dates”) has the highest drop-off (12.3%). Inspect the suggested action below.",
      zu: "Isinyathelo 03 (“Khetha izinsuku”) sinokuyeka okuphezulu (12.3%). Bheka isixazululo esiphakanyisiwe ngezansi.",
    },
    guideId: "diagnose-struggle-topics",
  },
];

export const SAMPLE_ANALYTICS_SUMMARY = {
  periodLabel: "Last 30 days · Demo HR Workspace",
  totalGuidesStarted: 1284,
  totalGuidesCompleted: 1007,
  overallCompletionRatePct: 78.4,
  totalDropoffs: 277,
  medianCompletionTime: "46s",
};

export const SAMPLE_GUIDE_ANALYTICS: GuideAnalyticsSample[] = [
  {
    guideId: "apply-for-leave",
    guideTitle: "Apply for Leave (4 steps)",
    targetRole: "Employee",
    started: 640,
    completed: 486,
    completionRatePct: 75.9,
    avgDuration: "52s",
    struggleSummary:
      "71 employees (12.3% step drop-off) exit at Step 03 (“Pick start & end dates”) while leaving the form to check public holidays and team overlap.",
    suggestedAction:
      "Keep the contextual “?” beacon enabled on Date range and surface public holiday dates inline so users don’t abandon the form mid-tour.",
    steps: [
      {
        stepNumber: 1,
        stepTitle: "Open leave form",
        reached: 640,
        dropped: 28,
        dropoffRatePct: 4.4,
        retainedPct: 100,
        insight: "Strong entry from Overview CTA",
      },
      {
        stepNumber: 2,
        stepTitle: "Choose leave type",
        reached: 612,
        dropped: 34,
        dropoffRatePct: 5.6,
        retainedPct: 95.6,
        insight: "Smooth cross-page transition to /leave/new",
      },
      {
        stepNumber: 3,
        stepTitle: "Pick start & end dates",
        reached: 578,
        dropped: 71,
        dropoffRatePct: 12.3,
        retainedPct: 90.3,
        insight: "Highest drop-off — users pause to confirm dates & holidays",
      },
      {
        stepNumber: 4,
        stepTitle: "Submit application",
        reached: 507,
        dropped: 21,
        dropoffRatePct: 4.1,
        retainedPct: 79.2,
        insight: "95.9% of users reaching Submit complete the workflow",
      },
    ],
  },
  {
    guideId: "check-leave-balances",
    guideTitle: "Check Leave Balances & Accrual (3 steps)",
    targetRole: "Employee",
    started: 412,
    completed: 351,
    completionRatePct: 85.2,
    avgDuration: "31s",
    struggleSummary:
      "24 employees (5.8% drop-off) exit at Step 01 after immediately seeing their remaining annual leave days.",
    suggestedAction:
      "Shorten Step 01 copy so users who want accrual details advance to the ledger check in Step 02.",
    steps: [
      {
        stepNumber: 1,
        stepTitle: "Review available entitlements",
        reached: 412,
        dropped: 24,
        dropoffRatePct: 5.8,
        retainedPct: 100,
      },
      {
        stepNumber: 2,
        stepTitle: "Track approval status",
        reached: 388,
        dropped: 22,
        dropoffRatePct: 5.7,
        retainedPct: 94.2,
      },
      {
        stepNumber: 3,
        stepTitle: "Start a new request anytime",
        reached: 366,
        dropped: 15,
        dropoffRatePct: 4.1,
        retainedPct: 88.8,
      },
    ],
  },
  {
    guideId: "approve-team-leave",
    guideTitle: "Approve a Leave Request (3 steps)",
    targetRole: "Manager",
    started: 232,
    completed: 170,
    completionRatePct: 73.3,
    avgDuration: "39s",
    struggleSummary:
      "31 managers (14.5% step drop-off) pause at Step 02 (“Verify sprint headcount coverage”) to cross-check overlapping engineering dates.",
    suggestedAction:
      "Highlight conflicting team leave windows directly next to the Approve button to cut manager review friction.",
    steps: [
      {
        stepNumber: 1,
        stepTitle: "Review pending team requests",
        reached: 232,
        dropped: 18,
        dropoffRatePct: 7.8,
        retainedPct: 100,
      },
      {
        stepNumber: 2,
        stepTitle: "Verify sprint headcount coverage",
        reached: 214,
        dropped: 31,
        dropoffRatePct: 14.5,
        retainedPct: 92.2,
        insight: "Highest drop-off — managers stop to check sprint overlap",
      },
      {
        stepNumber: 3,
        stepTitle: "Approve or decline inline",
        reached: 183,
        dropped: 13,
        dropoffRatePct: 7.1,
        retainedPct: 78.9,
      },
    ],
  },
];

export const SAMPLE_SEARCHED_TOPICS: SearchedTopicSample[] = [
  {
    topic: "annual leave dates & weekends",
    searches: 318,
    hasGuide: true,
    mappedGuideTitle: "Apply for Leave",
  },
  {
    topic: "carry-over unused leave days",
    searches: 204,
    hasGuide: false,
    mappedGuideTitle: "Content gap — create guide",
  },
  {
    topic: "sick note medical certificate",
    searches: 176,
    hasGuide: true,
    mappedGuideTitle: "Contextual ? beacon (Leave type)",
  },
  {
    topic: "approve pending team request",
    searches: 149,
    hasGuide: true,
    mappedGuideTitle: "Approve a Leave Request",
  },
  {
    topic: "study leave exam entitlement",
    searches: 112,
    hasGuide: true,
    mappedGuideTitle: "Check Leave Balances & Accrual",
  },
];
