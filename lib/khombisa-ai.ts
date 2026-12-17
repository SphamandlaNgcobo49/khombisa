import {
  CONTEXTUAL_BEACONS,
  INITIAL_LEAVE_BALANCES,
  KHOMBISA_GUIDES,
  pickText,
  type AppRoute,
  type KhombisaGuide,
  type KhombisaLocale,
  type LeaveBalance,
  type UserRole,
} from "@/lib/demo-data";

export interface KhombisaChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedGuideId?: string;
  source?: "ai-gateway" | "khombisa-knowledge";
}

export interface ChatContextPayload {
  role: UserRole;
  route: AppRoute;
  locale: KhombisaLocale;
  balances?: LeaveBalance[];
}

export function getStarterPrompts(
  role: UserRole,
  route: AppRoute,
  locale: KhombisaLocale
): string[] {
  if (locale === "zu") {
    if (role === "manager") {
      if (route === "/analytics") {
        return [
          "Kufundwa kanjani i-step drop-off funnel?",
          "Yini i-Content gap ku-Most Searched Topics?",
          "Ngisiza ukwenza umbiko we-adoption yethimba",
        ];
      }
      return [
        "Ngivuma noma ngichitha kanjani isicelo sekhefu?",
        "Ngihlola kanjani umthamo wethimba ngaphambi kwamaholide?",
        "Ngiyithola kuphi i-Adoption Analytics?",
      ];
    }

    if (route === "/leave/new") {
      return [
        "Ngabe izimpelasonto namaholide omphakathi ayabalwa?",
        "Yiluphi uhlobo lwekhefu okufanele ngilukhethe?",
        "Kwenzekani ngemva kokuthumela isicelo?",
      ];
    }

    return [
      "Ngifaka kanjani isicelo sekhefu?",
      "Zingaki izinsuku zami zekhefu ezisele?",
      "Ngihlukanisa kanjani izicelo zami nezethimba?",
    ];
  }

  if (role === "manager") {
    if (route === "/analytics") {
      return [
        "How do I read the step drop-off funnel?",
        "What does 'Content gap' mean in searched topics?",
        "How do I approve a pending leave request?",
      ];
    }
    return [
      "How do I approve or decline a leave request?",
      "How do I check team capacity before holidays?",
      "Where can I view team adoption analytics?",
    ];
  }

  if (route === "/leave/new") {
    return [
      "Are weekends and public holidays counted?",
      "Which leave category should I choose?",
      "What happens after I submit my request?",
    ];
  }

  return [
    "How do I apply for leave?",
    "How do my leave balances accrue?",
    "How do I filter to my own leave requests?",
  ];
}

const STOP_WORDS = new Set([
  "how",
  "do",
  "i",
  "the",
  "a",
  "an",
  "to",
  "in",
  "on",
  "of",
  "for",
  "is",
  "are",
  "can",
  "what",
  "where",
  "why",
  "when",
  "my",
  "me",
  "this",
  "that",
  "it",
  "about",
  "does",
  "with",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

export function findBestMatchingGuide(
  query: string,
  role: UserRole
): KhombisaGuide | null {
  const tokens = tokenize(query);
  if (tokens.length === 0) return null;

  let bestGuide: KhombisaGuide | null = null;
  let bestScore = 0;

  for (const guide of KHOMBISA_GUIDES) {
    let score = guide.recommendedRole === role ? 2 : 0;
    const haystack = [
      guide.title.en,
      guide.title.zu,
      guide.description.en,
      guide.description.zu,
      ...guide.tags,
      ...guide.steps.flatMap((s) => [s.title.en, s.description.en]),
    ]
      .join(" ")
      .toLowerCase();

    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += guide.tags.some((t) => t.toLowerCase().includes(token)) ? 3 : 2;
      }
    }

    if (score > bestScore && score >= 4) {
      bestScore = score;
      bestGuide = guide;
    }
  }

  return bestGuide;
}

export function buildKhombisaSystemPrompt(ctx: ChatContextPayload): string {
  const balances = ctx.balances ?? INITIAL_LEAVE_BALANCES;
  const balanceSummary = balances
    .map((b) => `${b.type}: ${b.available}/${b.total} days (${b.note})`)
    .join("; ");

  const guidesSummary = KHOMBISA_GUIDES.map(
    (g) =>
      `- [${g.recommendedRole}] ${g.title.en} (${g.steps.length} steps, id="${g.id}"): ${g.description.en}`
  ).join("\n");

  const languageInstruction =
    ctx.locale === "zu"
      ? "Respond in natural, clear isiZulu (keeping Demo HR UI labels like 'Apply for leave', 'Approve', 'Decline', 'All', 'Mine' recognizable)."
      : "Respond in clear, concise English.";

  return [
    "You are Khombisa Assistant, the embedded AI helper inside Demo HR (a Digital Adoption Platform demo).",
    languageInstruction,
    `Current user role: ${ctx.role}. Current page route: ${ctx.route}.`,
    `Current leave balances for Sipho Dlamini: ${balanceSummary}.`,
    "Key Demo HR facts:",
    "- Applying for leave: Click 'Apply for leave' (top-right on Overview or in the top nav) to open /leave/new, pick a leave category, choose Start Date & End Date, add a reason, and click 'Submit leave request'.",
    "- Working days: Weekends (Sat/Sun) and South African public holidays (e.g. 16 Dec — Day of Reconciliation) are automatically excluded from leave day counts.",
    "- Filtering schedule: On Overview (/), use the 'All' / 'Mine' toggle above the Leave Ledger table to view team vs personal requests.",
    "- Manager actions: Switch role to 'Manager' in the top-right header to unlock inline 'Approve' and 'Decline' buttons on Pending requests, plus the 'Adoption Analytics' tab (/analytics).",
    "- Adoption Analytics (/analytics): Shows guides started/completed, completion rate, step-by-step drop-off funnel, 'Where users struggle + Suggested action', and 'Most Searched Help Topics' (with Content gaps).",
    "- Language toggle: Users can switch Khombisa between English (EN) and isiZulu (ZU) anytime using the EN | ZU toggle in Khombisa panels.",
    "- Human support: People Ops can be reached at people-ops@demohr.co.za or #ask-people-ops on Slack (Mon-Fri, 08:00-17:00 SAST).",
    "Available interactive guides:\n" + guidesSummary,
    "Keep answers short (2-4 sentences), practical, and directly reference the UI buttons or pages the user needs.",
  ].join("\n\n");
}

interface KnowledgeEntry {
  keywords: string[];
  guideId?: string;
  reply: (ctx: ChatContextPayload) => { en: string; zu: string };
}

const KNOWLEDGE_ENTRIES: KnowledgeEntry[] = [
  {
    keywords: ["apply", "book", "request", "submit", "leave form", "new leave", "faka", "isicelo"],
    guideId: "apply-for-leave",
    reply: () => ({
      en: "To apply for leave, click **Apply for leave** in the top-right of the Overview (or in the navigation bar) to open `/leave/new`. Choose your leave category, pick your start and end dates, add a brief reason, and click **Submit leave request** — weekends and public holidays (like 16 Dec) are excluded automatically.",
      zu: "Ukufaka isicelo sekhefu, chofoza u-**Apply for leave** phezulu kwesokudla noma kubha yokuzula ukuze uvule `/leave/new`. Khetha uhlobo lwekhefu, izinsuku zokuqala nezokuphela, ubhale isizathu, bese uchofoza u-**Submit leave request** — izimpelasonto namaholide omphakathi akabalwa.",
    }),
  },
  {
    keywords: ["weekend", "holiday", "holidays", "reconciliation", "16 dec", "working day", "count", "zimpelasonto", "amaholide"],
    guideId: "verify-working-days",
    reply: () => ({
      en: "Weekends (Saturday & Sunday) and statutory South African public holidays — such as **16 Dec (Day of Reconciliation)** — are automatically excluded when Demo HR calculates your leave days. You'll see the exact working-day count before submitting.",
      zu: "Izimpelasonto (uMgqibelo neSonto) namaholide omphakathi — njengo-**16 Dec (Day of Reconciliation)** — akabalwa uma i-Demo HR ibala izinsuku zakho zekhefu. Uzobona inani eliqondile lezinsuku zokusebenza ngaphambi kokuthumela.",
    }),
  },
  {
    keywords: ["balance", "balances", "accrue", "accrual", "days left", "remaining", "annual", "sick", "family", "study", "izinsuku", "ezisele"],
    guideId: "check-leave-balances",
    reply: (ctx) => {
      const balances = ctx.balances ?? INITIAL_LEAVE_BALANCES;
      const summaryEn = balances
        .map((b) => `**${b.type}**: ${b.available}/${b.total}d`)
        .join(" · ");
      return {
        en: `Your current balances: ${summaryEn}. **Annual Leave** accrues at **1.75 days/month** (21 days/year), **Sick Leave** follows a 36-month statutory cycle (30 days), **Family Responsibility** (3 days) resets on 1 January, and **Study Leave** (5 days) covers exams and coursework.`,
        zu: `Izinsuku zakho ezisele njengamanje: ${summaryEn}. I-**Annual Leave** ikhula nge-**1.75 days/month** (21 ngonyaka), i-**Sick Leave** ilandela umjikelezo wezinyanga ezingama-36 (30), i-**Family Responsibility** (3) ivuselelwa ngo-1 Januwari, kanti i-**Study Leave** (5) eyokubhala izivivinyo.`,
      };
    },
  },
  {
    keywords: ["filter", "mine", "all", "personal", "history", "ledger", "schedule", "hlukanisa"],
    guideId: "filter-personal-schedule",
    reply: () => ({
      en: "On the **Overview** page, look at the top-right of the **Team & Personal Schedule** (`01 // Leave_Ledger`) card. Click **Mine** to show only your own leave requests, or **All** to view the entire team's schedule.",
      zu: "Ekhasini le-**Overview**, bheka phezulu kwesokudla kwekhadi le-**Team & Personal Schedule** (`01 // Leave_Ledger`). Chofoza u-**Mine** ukuze ubone izicelo zakho kuphela, noma u-**All** ukubona ezethimba lonke.",
    }),
  },
  {
    keywords: ["approve", "decline", "reject", "pending", "manager", "vuma", "chitha"],
    guideId: "approve-team-leave",
    reply: (ctx) => ({
      en:
        ctx.role === "manager"
          ? "As a **Manager**, look for rows marked **Pending** in the **Team & Personal Schedule** table on Overview. You'll see inline **Approve** and **Decline** buttons on the right side of each pending row — clicking either updates the status immediately."
          : "Approvals are handled in **Manager** view. Switch your role to **Manager** using the toggle in the top-right header to reveal inline **Approve** and **Decline** buttons on every **Pending** request.",
      zu:
        ctx.role === "manager"
          ? "Njengo-**Manager**, bheka imigqa enophawu lwe-**Pending** kuthebula le-**Team & Personal Schedule** ku-Overview. Uzobona izinkinobho zoku-**Approve** noku-**Decline** ngakwesokudla ukuze usheshe uphendule."
          : "Ukuvunywa kwezicelo kwenziwa ku-**Manager** view. Shintsha indima yakho uye ku-**Manager** phezulu kwesokudla ukuze uveze izinkinobho zoku-**Approve** noku-**Decline** ezicelweni ezi-**Pending**.",
    }),
  },
  {
    keywords: ["capacity", "sprint", "availability", "headcount", "overlap", "coverage", "umthamo"],
    guideId: "audit-team-coverage",
    reply: () => ({
      en: "Check the **Studio Context** (`Sprint Availability`) card on the right side of the Overview page to see active online headcount (`11 / 12 online`, `92%`) and the next public holiday (`16 Dec`), then compare overlapping dates in the Leave Ledger before approving.",
      zu: "Hlola ikhadi le-**Studio Context** (`Sprint Availability`) ngakwesokudla ekhasini le-Overview ukuze ubone abasebenzi abakhona (`11 / 12 online`, `92%`) neholide elilandelayo (`16 Dec`), bese uqhathanisa izinsuku kuthebula ngaphambi kokuvuma.",
    }),
  },
  {
    keywords: ["analytics", "funnel", "drop-off", "dropoff", "struggle", "content gap", "searched", "telemetry", "umbiko"],
    guideId: "diagnose-struggle-topics",
    reply: (ctx) => ({
      en:
        ctx.role === "manager"
          ? "Open **Adoption Analytics** (`/analytics`) from the top navigation bar. You can inspect guide completion rates, click any guide to view its step-by-step drop-off funnel, see **Where users struggle + Suggested action**, and spot **Content gaps** in Most Searched Help Topics."
          : "Adoption Analytics is available in **Manager** view. Switch to **Manager** in the top-right header, then click **Adoption Analytics** in the navigation bar to view drop-off funnels, struggle points, and searched help topics.",
      zu:
        ctx.role === "manager"
          ? "Vula i-**Adoption Analytics** (`/analytics`) kubha yokuzula ephezulu. Ungahlola amazinga okuqedwa kweziqondiso, ubone i-step-by-step drop-off funnel, **Where users struggle**, kanye nama-**Content gaps** ezihlokweni eziseshwa kakhulu."
          : "I-Adoption Analytics itholakala ku-**Manager** view. Shintshela ku-**Manager** phezulu kwesokudla, bese uchofoza i-**Adoption Analytics** kubha yokuzula.",
    }),
  },
  {
    keywords: ["language", "isizulu", "zulu", "english", "translate", "en", "zu", "ulimi"],
    reply: () => ({
      en: "You can toggle Khombisa between **English (`EN`)** and **isiZulu (`ZU`)** anytime using the `EN | ZU` pill in the top-right of any Khombisa panel, welcome modal, or checklist. Demo HR stays in English while Khombisa's guidance layer translates instantly.",
      zu: "Ungashintsha i-Khombisa phakathi kwe-**English (`EN`)** ne-**isiZulu (`ZU`)** noma nini usebenzisa inkinobho ye-`EN | ZU` phezulu kwesokudla kunoma iliphi iwindi le-Khombisa.",
    }),
  },
  {
    keywords: ["role", "switch", "employee", "manager view", "persona", "indima"],
    reply: () => ({
      en: "Use the **employee | manager** switcher in the top-right header of Demo HR. **Employee** focuses on personal balances and applying for leave; **Manager** unlocks inline leave approvals and the **Adoption Analytics** dashboard.",
      zu: "Sebenzisa inkinobho ye-**employee | manager** phezulu kwesokudla ku-Demo HR. I-**Employee** igxile ekhefini lakho; i-**Manager** ivula ukuvunywa kwezicelo ne-**Adoption Analytics**.",
    }),
  },
  {
    keywords: ["human", "support", "people ops", "email", "slack", "contact", "helpdesk", "xhumana"],
    reply: () => ({
      en: "For human assistance, contact **People Ops** at `people-ops@demohr.co.za` or message `#ask-people-ops` on Slack. Typical response time is under 2 hours (Mon–Fri, 08:00–17:00 SAST).",
      zu: "Uma udinga usizo lomuntu, thintana ne-**People Ops** ku-`people-ops@demohr.co.za` noma ubhale ku-Slack `#ask-people-ops`. Impendulo ijwayele ukufika ngaphansi kwamahora ama-2 (Mon–Fri, 08:00–17:00 SAST).",
    }),
  },
  {
    keywords: ["what happens", "after submit", "submitted", "notification", "kwenzekani"],
    reply: () => ({
      en: "After you click **Submit leave request**, your request is immediately added to the **Leave Ledger** as **Pending**, your manager is notified for review, and you can track its status anytime on the Overview page.",
      zu: "Ngemva kokuchofoza u-**Submit leave request**, isicelo sakho sifakwa ngokushesha ku-**Leave Ledger** njenge-**Pending**, umphathi wakho uyaziswa, futhi ungalandelela isimo saso ekhasini le-Overview.",
    }),
  },
];

export function generateLocalKhombisaReply(
  question: string,
  ctx: ChatContextPayload
): { content: string; suggestedGuideId?: string } {
  const q = question.toLowerCase();

  let bestEntry: KnowledgeEntry | null = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_ENTRIES) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(kw)) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 2) {
    return {
      content: pickText(bestEntry.reply(ctx), ctx.locale),
      suggestedGuideId: bestEntry.guideId,
    };
  }

  // Check contextual beacons as a second layer
  for (const beacon of Object.values(CONTEXTUAL_BEACONS)) {
    const title = beacon.title.en.toLowerCase();
    const body = beacon.body.en.toLowerCase();
    const tokens = tokenize(question);
    const hits = tokens.filter((t) => title.includes(t) || body.includes(t));
    if (hits.length >= 2) {
      return {
        content: `${pickText(beacon.title, ctx.locale)}: ${pickText(beacon.body, ctx.locale)}`,
        suggestedGuideId: beacon.relatedGuideId,
      };
    }
  }

  // Check guides directly
  const matchedGuide = findBestMatchingGuide(question, ctx.role);
  if (matchedGuide) {
    const intro =
      ctx.locale === "zu"
        ? `Nansi indlela engakusiza ngayo: **${matchedGuide.title.zu}** — ${matchedGuide.description.zu}`
        : `Here's what you need: **${matchedGuide.title.en}** — ${matchedGuide.description.en}`;
    return {
      content: intro,
      suggestedGuideId: matchedGuide.id,
    };
  }

  // Helpful default response
  const fallbackGuideId =
    ctx.role === "manager"
      ? ctx.route === "/analytics"
        ? "diagnose-struggle-topics"
        : "approve-team-leave"
      : ctx.route === "/leave/new"
        ? "verify-working-days"
        : "apply-for-leave";

  return {
    content:
      ctx.locale === "zu"
        ? "Ngingakusiza nge-Demo HR — okufana nokufaka isicelo sekhefu, ukubheka izinsuku ezisele, ukuvuma izicelo zethimba, noma ukufunda i-Adoption Analytics. Ungazama futhi isiqondiso sethu esisebenzisanayo ngezansi noma uxhumane ne-People Ops ku-`people-ops@demohr.co.za`."
        : "I can help with anything in Demo HR — applying for leave, checking leave balances & accrual, public holiday exclusions, manager approvals, or Adoption Analytics. Try launching the interactive guide below, or ask a specific question!",
    suggestedGuideId: fallbackGuideId,
  };
}
