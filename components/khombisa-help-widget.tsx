"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Search, Sparkles, ThumbsDown, ThumbsUp, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  KHOMBISA_UI,
  normalizeRoute,
  pickText,
  type KhombisaGuide,
} from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import {
  KhombisaBrandMark,
  KhombisaLangToggle,
} from "@/components/khombisa-brand-mark";
import { KhombisaChecklist } from "@/components/khombisa-checklist";
import { KhombisaChatbot } from "@/components/khombisa-chatbot";

export function KhombisaHelpWidget() {
  const pathname = normalizeRoute(usePathname());
  const {
    role,
    locale,
    setLocale,
    guides,
    helpOpen,
    setHelpOpen,
    helpTab,
    setHelpTab,
    openAskAi,
    checklistOpen,
    setChecklistOpen,
    startGuide,
    completedGuideIds,
    guideRatings,
    reopenWelcome,
    activeTour,
  } = useKhombisa();

  const [query, setQuery] = useState("");
  const [supportOpen, setSupportOpen] = useState(false);

  // Strict role filtering: ONLY show guides relevant to the active role
  const roleGuides = useMemo(
    () => guides.filter((g) => g.recommendedRole === role),
    [guides, role]
  );

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return roleGuides;

    return roleGuides.filter((g) => {
      const titleEn = g.title.en.toLowerCase();
      const titleZu = g.title.zu.toLowerCase();
      const descEn = g.description.en.toLowerCase();
      const descZu = g.description.zu.toLowerCase();
      return (
        titleEn.includes(q) ||
        titleZu.includes(q) ||
        descEn.includes(q) ||
        descZu.includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [roleGuides, query]);

  const suggestedGuides = useMemo(
    () =>
      roleGuides.filter((g) =>
        g.suggestedRoutes.includes(pathname)
      ),
    [roleGuides, pathname]
  );

  const otherRoleGuides = useMemo(
    () =>
      roleGuides.filter(
        (g) => !g.suggestedRoutes.includes(pathname)
      ),
    [roleGuides, pathname]
  );

  const handleOpenChange = (next: boolean) => {
    if (next) setChecklistOpen(false);
    setHelpOpen(next);
  };

  const renderGuideCard = (guide: KhombisaGuide) => {
    const isCompleted = completedGuideIds.includes(guide.id);
    const isRunning = activeTour?.guideId === guide.id;
    const rating = guideRatings[guide.id];

    return (
      <div
        key={guide.id}
        data-testid={`guide-item-${guide.id}`}
        className="rounded-xl border border-white/[0.06] bg-[#0D0E11]/80 p-3 transition-colors hover:border-white/[0.14]"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="truncate text-[13px] font-medium text-zinc-100">
              {pickText(guide.title, locale)}
            </h3>
            {isCompleted && (
              <span className="shrink-0 rounded border border-white/[0.1] bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-300">
                {pickText(KHOMBISA_UI.done, locale)}
              </span>
            )}
          </div>
          {rating && (
            <span
              className="shrink-0 text-zinc-400"
              aria-label={`Rated ${rating === "up" ? "helpful" : "needs improvement"}`}
            >
              {rating === "up" ? (
                <ThumbsUp className="h-3 w-3 text-[#F04E32]" />
              ) : (
                <ThumbsDown className="h-3 w-3" />
              )}
            </span>
          )}
        </div>

        <p className="mt-1 text-[12px] leading-relaxed text-zinc-400">
          {pickText(guide.description, locale)}
        </p>

        <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-white/[0.05]">
          <span className="font-mono text-[10.5px] text-zinc-500 tabular-nums">
            {guide.steps.length} steps · {guide.estimatedTime}
          </span>

          <button
            type="button"
            onClick={() => startGuide(guide.id)}
            data-testid={`replay-guide-${guide.id}`}
            className="rounded-lg bg-[#F04E32] px-2.5 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-[#DC4328] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04E32] cursor-pointer"
          >
            {isCompleted
              ? pickText(KHOMBISA_UI.replay, locale)
              : isRunning
                ? pickText(KHOMBISA_UI.restart, locale)
                : pickText(KHOMBISA_UI.start, locale)}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      data-khombisa-dock="true"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2"
    >
      {/* Docked Role Onboarding Checklist */}
      <KhombisaChecklist />

      {/* Quick Ask AI Trigger */}
      <button
        type="button"
        onClick={() => {
          if (helpOpen && helpTab === "chat") {
            setHelpOpen(false);
          } else {
            openAskAi();
          }
        }}
        data-testid="khombisa-ask-ai-button"
        aria-label={pickText(KHOMBISA_UI.askAiDockLabel, locale)}
        className="inline-flex items-center gap-1.5 rounded-2xl border border-[#F04E32]/40 bg-[#0D0E11] px-3 py-2 text-xs font-medium text-zinc-100 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#15171C] hover:border-[#F04E32]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04E32] focus-visible:ring-offset-2 cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#F04E32]" aria-hidden="true" />
        <span>{pickText(KHOMBISA_UI.askAiDockLabel, locale)}</span>
      </button>

      {/* Floating Khombisa Help Button & Panel */}
      <Popover open={helpOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            type="button"
            onClick={() => setHelpTab("guides")}
            data-testid="khombisa-help-button"
            aria-label="Open Khombisa interactive guides"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.12] bg-[#0D0E11] p-1.5 pl-3 text-[13px] font-medium text-zinc-100 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#15171C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04E32] focus-visible:ring-offset-2 cursor-pointer"
          >
            <KhombisaBrandMark className="h-4 w-4 shrink-0" />
            <span className="tracking-[-0.01em]">Khombisa</span>
            <span className="rounded-xl border border-white/[0.08] bg-[#15171C] px-2 py-0.5 font-mono text-[11px] text-zinc-400 tabular-nums">
              {KHOMBISA_UI.guidesCount(roleGuides.length, locale)}
            </span>
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="end"
          side="top"
          sideOffset={10}
          data-testid="khombisa-help-panel"
          onCloseAutoFocus={(e) => {
            if (checklistOpen) e.preventDefault();
          }}
          onFocusOutside={(e) => {
            const target = e.target as HTMLElement | null;
            if (target?.closest("[data-khombisa-dock]")) {
              e.preventDefault();
            }
          }}
          className="w-[calc(100vw-2.5rem)] max-w-[384px] rounded-[20px] border-white/[0.11] bg-[#0D0E11] p-1.5 text-zinc-100 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.55)]"
        >
          <div className="overflow-hidden rounded-[14px] border border-white/[0.07] bg-[#15171C]">
            {/* Header with Brand Mark + EN/ZU Toggle */}
            <div className="border-b border-white/[0.07] px-4 pt-3.5 pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KhombisaBrandMark className="h-4 w-4 shrink-0" />
                  <h2 className="text-[13px] font-semibold tracking-[-0.01em] text-white">
                    {helpTab === "chat"
                      ? pickText(KHOMBISA_UI.askAiTitle, locale)
                      : pickText(KHOMBISA_UI.studioGuidesTitle, locale)}
                  </h2>
                  <span className="rounded border border-white/[0.08] bg-[#0D0E11] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-zinc-400">
                    {role}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <KhombisaLangToggle
                    locale={locale}
                    onChange={setLocale}
                    testIdPrefix="help-lang"
                  />
                  <button
                    type="button"
                    onClick={() => setHelpOpen(false)}
                    aria-label="Close guides menu"
                    className="rounded-md p-1 text-zinc-500 transition-colors hover:text-zinc-200 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Mode Switcher: Guides | Ask AI */}
              <div
                role="tablist"
                aria-label="Khombisa panel mode"
                className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg border border-white/[0.08] bg-[#0D0E11] p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={helpTab === "guides"}
                  onClick={() => setHelpTab("guides")}
                  data-testid="khombisa-tab-guides"
                  className={`rounded-md py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                    helpTab === "guides"
                      ? "bg-[#1E2028] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {pickText(KHOMBISA_UI.guidesTab, locale)}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={helpTab === "chat"}
                  onClick={() => setHelpTab("chat")}
                  data-testid="khombisa-tab-chat"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                    helpTab === "chat"
                      ? "bg-[#F04E32] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{pickText(KHOMBISA_UI.askAiTab, locale)}</span>
                </button>
              </div>

              {/* Search Input (Guides tab only) */}
              {helpTab === "guides" && (
                <div className="relative mt-2.5">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={pickText(KHOMBISA_UI.searchPlaceholder, locale)}
                    aria-label="Search interactive guides"
                    data-testid="khombisa-guide-search"
                    className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#0D0E11] pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/25 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {helpTab === "chat" ? (
              <KhombisaChatbot />
            ) : (
              /* Guide List with "Suggested for you" */
              <div className="max-h-[328px] overflow-y-auto p-2.5 space-y-3">
              {query.trim() ? (
                filteredGuides.length === 0 ? (
                  <div className="px-4 py-7 text-center space-y-2">
                    <p className="text-xs text-zinc-400">
                      {pickText(KHOMBISA_UI.noGuidesMatched, locale)} “{query}”
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openAskAi(query)}
                        data-testid="khombisa-ask-ai-instead"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#F04E32] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#DC4328] cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{pickText(KHOMBISA_UI.askAiInstead, locale)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="text-xs font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer"
                      >
                        {pickText(KHOMBISA_UI.clearSearch, locale)}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {filteredGuides.map(renderGuideCard)}
                  </div>
                )
              ) : (
                <>
                  {suggestedGuides.length > 0 && (
                    <div
                      data-testid="khombisa-suggested-section"
                      className="space-y-1.5"
                    >
                      <div className="flex items-center justify-between px-1">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F04E32]">
                          {pickText(KHOMBISA_UI.suggestedForYou, locale)}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500">
                          {pathname}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {suggestedGuides.map(renderGuideCard)}
                      </div>
                    </div>
                  )}

                  {otherRoleGuides.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="px-1 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                        {KHOMBISA_UI.allRoleGuides(role, locale)}
                      </div>
                      <div className="space-y-1.5">
                        {otherRoleGuides.map(renderGuideCard)}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Inline "Can't find it?" Contact Support Message */}
              {supportOpen && (
                <div
                  data-testid="khombisa-support-card"
                  className="rounded-xl border border-[#F04E32]/35 bg-[#0D0E11] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      {pickText(KHOMBISA_UI.supportTitle, locale)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSupportOpen(false)}
                      aria-label="Close support info"
                      className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-zinc-400">
                    {pickText(KHOMBISA_UI.supportBody, locale)}
                  </p>
                </div>
              )}
              </div>
            )}

            {/* Footer with "Can't find it?" & Welcome Dialog Link */}
            <div className="flex items-center justify-between border-t border-white/[0.07] bg-[#0D0E11] px-4 py-2.5 text-[11px] text-zinc-400">
              <button
                type="button"
                onClick={() => setSupportOpen((prev) => !prev)}
                data-testid="khombisa-cant-find-btn"
                className="font-medium text-zinc-300 transition-colors hover:text-[#F04E32] cursor-pointer"
              >
                {supportOpen
                  ? pickText(KHOMBISA_UI.hideSupport, locale)
                  : pickText(KHOMBISA_UI.cantFindIt, locale)}
              </button>

              <button
                type="button"
                onClick={reopenWelcome}
                data-testid="reopen-welcome-btn"
                className="font-medium text-zinc-400 transition-colors hover:text-zinc-100 cursor-pointer"
              >
                {pickText(KHOMBISA_UI.welcomeDialogLink, locale)}
              </button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
