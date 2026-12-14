"use client";

import React, { useMemo } from "react";
import { Check, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  KHOMBISA_UI,
  ROLE_PERSONAS,
  pickText,
} from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import {
  KhombisaBrandMark,
  KhombisaLangToggle,
} from "@/components/khombisa-brand-mark";

export function KhombisaChecklist() {
  const {
    role,
    locale,
    setLocale,
    guides,
    completedGuideIds,
    checklistOpen,
    setChecklistOpen,
    helpOpen,
    setHelpOpen,
    startGuide,
  } = useKhombisa();

  const persona = ROLE_PERSONAS[role];

  const roleGuides = useMemo(
    () => guides.filter((g) => g.recommendedRole === role),
    [guides, role]
  );

  const completedCount = useMemo(
    () => roleGuides.filter((g) => completedGuideIds.includes(g.id)).length,
    [roleGuides, completedGuideIds]
  );

  const totalCount = roleGuides.length;
  const allDone = totalCount > 0 && completedCount === totalCount;

  const handleOpenChange = (next: boolean) => {
    if (next) setHelpOpen(false);
    setChecklistOpen(next);
  };

  return (
    <Popover open={checklistOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid="khombisa-checklist-button"
          aria-label={`${pickText(persona.checklistTitle, locale)}: ${KHOMBISA_UI.checklistProgress(completedCount, totalCount, locale)}`}
          className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.12] bg-[#0D0E11] px-3 py-2 text-xs font-medium text-zinc-100 shadow-[0_14px_32px_-8px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#15171C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04E32] focus-visible:ring-offset-2 cursor-pointer"
        >
          <span className="hidden sm:inline text-[12px] text-zinc-300">
            {pickText(KHOMBISA_UI.checklistBadge, locale)}
          </span>
          <span
            data-testid="khombisa-checklist-counter"
            className={`rounded-lg px-2 py-0.5 font-mono text-[11px] tabular-nums ${
              allDone
                ? "bg-[#F04E32] font-semibold text-white"
                : "border border-white/[0.08] bg-[#15171C] text-zinc-200"
            }`}
          >
            {KHOMBISA_UI.checklistProgress(completedCount, totalCount, locale)}
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="top"
        sideOffset={10}
        data-testid="khombisa-checklist-panel"
        onCloseAutoFocus={(e) => {
          if (helpOpen) e.preventDefault();
        }}
        onFocusOutside={(e) => {
          const target = e.target as HTMLElement | null;
          if (target?.closest("[data-khombisa-dock]")) {
            e.preventDefault();
          }
        }}
        className="w-[calc(100vw-2.5rem)] max-w-[352px] rounded-[20px] border-white/[0.11] bg-[#0D0E11] p-1.5 text-zinc-100 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.55)]"
      >
        <div className="overflow-hidden rounded-[14px] border border-white/[0.07] bg-[#15171C]">
          {/* Header */}
          <div className="border-b border-white/[0.07] px-4 pt-3.5 pb-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <KhombisaBrandMark className="h-4 w-4 shrink-0" />
                <h2 className="truncate text-[13px] font-semibold tracking-[-0.01em] text-white">
                  {pickText(persona.checklistTitle, locale)}
                </h2>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <KhombisaLangToggle
                  locale={locale}
                  onChange={setLocale}
                  testIdPrefix="checklist-lang"
                />
                <button
                  type="button"
                  onClick={() => setChecklistOpen(false)}
                  aria-label="Close onboarding checklist"
                  className="rounded-md p-1 text-zinc-500 transition-colors hover:text-zinc-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Segmented progress bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10.5px] text-zinc-400 tabular-nums">
                <span>
                  {KHOMBISA_UI.checklistProgress(
                    completedCount,
                    totalCount,
                    locale
                  )}
                </span>
                <span>
                  {totalCount > 0
                    ? `${Math.round((completedCount / totalCount) * 100)}%`
                    : "0%"}
                </span>
              </div>
              <div className="flex gap-1" aria-hidden="true">
                {roleGuides.map((g, i) => (
                  <span
                    key={g.id}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i < completedCount ? "bg-[#F04E32]" : "bg-white/[0.1]"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Checklist Items */}
          <ul className="divide-y divide-white/[0.06] max-h-[300px] overflow-y-auto">
            {roleGuides.map((guide) => {
              const done = completedGuideIds.includes(guide.id);
              const title = pickText(guide.title, locale);

              return (
                <li
                  key={guide.id}
                  data-testid={`checklist-item-${guide.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        done
                          ? "border-[#F04E32] bg-[#F04E32] text-white"
                          : "border-white/20 bg-[#0D0E11]"
                      }`}
                    >
                      {done && <Check className="h-2.5 w-2.5 stroke-[2.75]" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-[12.5px] font-medium ${
                          done ? "text-zinc-400 line-through" : "text-zinc-100"
                        }`}
                      >
                        {title}
                      </p>
                      <span className="font-mono text-[10.5px] text-zinc-500">
                        {guide.estimatedTime}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startGuide(guide.id)}
                    data-testid={`checklist-start-${guide.id}`}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      done
                        ? "border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
                        : "bg-[#F04E32] text-white hover:bg-[#DC4328]"
                    }`}
                  >
                    {done
                      ? pickText(KHOMBISA_UI.replay, locale)
                      : pickText(KHOMBISA_UI.start, locale)}
                  </button>
                </li>
              );
            })}
          </ul>

          {allDone && (
            <div className="border-t border-white/[0.07] bg-[#0D0E11] px-4 py-2.5 text-[11.5px] font-medium text-[#F04E32]">
              {pickText(KHOMBISA_UI.checklistAllDone, locale)}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
