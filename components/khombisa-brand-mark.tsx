"use client";

import React from "react";
import type { KhombisaLocale } from "@/lib/demo-data";

/**
 * Raw inline SVG string for use inside driver.js DOM popover header
 * so every Khombisa surface shares the exact same geometric mark.
 */
export const KHOMBISA_MARK_SVG = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="4" fill="#1E2028" stroke="rgba(255,255,255,0.16)" stroke-width="1"/><path d="M5 4.5V11.5M5 8L9.75 4.5M6.75 6.85L10.75 11.5" stroke="#FAFAFA" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11.5" cy="4.75" r="1.65" fill="#F04E32"/></svg>`;

export function KhombisaBrandMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="14"
        height="14"
        rx="4"
        fill="#1E2028"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1"
      />
      <path
        d="M5 4.5V11.5M5 8L9.75 4.5M6.75 6.85L10.75 11.5"
        stroke="#FAFAFA"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="11.5" cy="4.75" r="1.65" fill="#F04E32" />
    </svg>
  );
}

export function KhombisaLangToggle({
  locale,
  onChange,
  testIdPrefix = "khombisa-lang",
}: {
  locale: KhombisaLocale;
  onChange: (next: KhombisaLocale) => void;
  testIdPrefix?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Khombisa language: English or isiZulu"
      className="inline-flex items-center rounded-md border border-white/[0.1] bg-[#0D0E11] p-0.5 font-mono text-[10px]"
    >
      {(["en", "zu"] as KhombisaLocale[]).map((lang) => {
        const active = locale === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(lang);
            }}
            aria-pressed={active}
            data-testid={`${testIdPrefix}-${lang}`}
            className={`rounded-[4px] px-1.5 py-0.5 uppercase transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F04E32] ${
              active
                ? "bg-[#F04E32] font-semibold text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {lang === "en" ? "EN" : "ZU"}
          </button>
        );
      })}
    </div>
  );
}
