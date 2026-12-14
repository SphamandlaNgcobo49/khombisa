"use client";

import React, { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  CONTEXTUAL_BEACONS,
  KHOMBISA_UI,
  pickText,
} from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import {
  KhombisaBrandMark,
  KhombisaLangToggle,
} from "@/components/khombisa-brand-mark";

export function KhombisaBeacon({
  beaconId,
  align = "center",
  side = "top",
}: {
  beaconId: string;
  align?: "start" | "center" | "end";
  side?: "top" | "bottom" | "left" | "right";
}) {
  const { locale, setLocale, startGuide } = useKhombisa();
  const [open, setOpen] = useState(false);

  const beacon = CONTEXTUAL_BEACONS[beaconId];
  if (!beacon) return null;

  const title = pickText(beacon.title, locale);
  const body = pickText(beacon.body, locale);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid={`khombisa-beacon-${beaconId}`}
          aria-label={`Khombisa help: ${title}`}
          onClick={(e) => e.stopPropagation()}
          className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0D0E11] font-mono text-[10.5px] font-semibold text-white transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F04E32] focus-visible:ring-offset-1 cursor-pointer align-middle"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-0.5 rounded-full border border-[#F04E32] animate-beacon-ring"
          />
          <span>?</span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        side={side}
        sideOffset={8}
        data-testid={`khombisa-beacon-popover-${beaconId}`}
        className="w-72 rounded-2xl border-white/[0.12] bg-[#0D0E11] p-1.5 text-zinc-100 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.55)]"
      >
        <div className="rounded-xl border border-white/[0.07] bg-[#15171C] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5">
              <KhombisaBrandMark className="h-3.5 w-3.5" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                Khombisa
              </span>
            </div>
            <KhombisaLangToggle
              locale={locale}
              onChange={setLocale}
              testIdPrefix={`beacon-lang-${beaconId}`}
            />
          </div>

          <div className="space-y-1">
            <h4 className="text-[12.5px] font-semibold leading-snug text-white">
              {title}
            </h4>
            <p className="text-[12px] leading-relaxed text-zinc-400">{body}</p>
          </div>

          {beacon.relatedGuideId && (
            <div className="pt-1 border-t border-white/[0.06] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  if (beacon.relatedGuideId) {
                    startGuide(beacon.relatedGuideId);
                  }
                }}
                className="font-mono text-[11px] font-medium text-[#F04E32] hover:underline cursor-pointer"
              >
                {pickText(KHOMBISA_UI.launchGuide, locale)} →
              </button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
