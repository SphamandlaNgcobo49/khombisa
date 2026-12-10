"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { KHOMBISA_UI, ROLE_PERSONAS, pickText } from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import {
  KhombisaBrandMark,
  KhombisaLangToggle,
} from "@/components/khombisa-brand-mark";

export function KhombisaWelcomeDialog() {
  const {
    welcomeOpenForRole,
    dismissWelcome,
    startGuide,
    guides,
    locale,
    setLocale,
  } = useKhombisa();

  if (!welcomeOpenForRole) return null;

  const persona = ROLE_PERSONAS[welcomeOpenForRole];
  const primaryGuide = guides.find((g) => g.id === persona.primaryGuideId);

  return (
    <Dialog
      open={Boolean(welcomeOpenForRole)}
      onOpenChange={(open) => {
        if (!open) dismissWelcome();
      }}
    >
      <DialogContent
        data-testid="khombisa-welcome-dialog"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          const primary = document.querySelector<HTMLButtonElement>(
            '[data-testid="welcome-start-tour-btn"]'
          );
          primary?.focus();
        }}
        className="max-w-[468px] rounded-[20px] border-white/[0.1] bg-[#0D0E11] p-2 text-zinc-100"
      >
        <div className="rounded-[14px] border border-white/[0.07] bg-[#15171C] p-5 sm:p-6 space-y-5">
          <DialogHeader className="space-y-2.5">
            <div className="flex items-center justify-between pr-7 gap-2">
              <div className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-200">
                <KhombisaBrandMark className="h-3.5 w-3.5" />
                <span>Khombisa</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                  {persona.role}
                </span>
                <KhombisaLangToggle
                  locale={locale}
                  onChange={setLocale}
                  testIdPrefix="welcome-lang"
                />
              </div>
            </div>

            <DialogTitle className="pt-1 text-[18px] font-semibold tracking-[-0.025em] text-white">
              {pickText(persona.welcomeHeadline, locale)}
            </DialogTitle>

            <DialogDescription className="text-[13px] leading-relaxed text-zinc-400">
              {pickText(persona.welcomeBody, locale)}
            </DialogDescription>
          </DialogHeader>

          {primaryGuide && (
            <div className="rounded-xl border border-white/[0.07] bg-[#0D0E11] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                <span>{pickText(KHOMBISA_UI.interactiveSequence, locale)}</span>
                <span className="tabular-nums">
                  {primaryGuide.steps.length} steps · {primaryGuide.estimatedTime}
                </span>
              </div>
              <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {primaryGuide.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5 text-[12px] text-zinc-300"
                  >
                    <span className="font-mono text-[10.5px] text-[#F04E32] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="truncate">
                      {pickText(step.title, locale)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <DialogFooter className="sm:justify-between pt-1">
            <Button
              type="button"
              variant="khombisaGhost"
              size="sm"
              onClick={dismissWelcome}
              data-testid="welcome-skip-btn"
            >
              {pickText(KHOMBISA_UI.exploreOwn, locale)}
            </Button>
            <Button
              type="button"
              variant="khombisa"
              size="sm"
              onClick={() => startGuide(persona.primaryGuideId)}
              data-testid="welcome-start-tour-btn"
              className="px-4"
            >
              {pickText(persona.primaryCtaLabel, locale)}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
