"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { useKhombisa } from "@/components/khombisa-provider";

export function KhombisaToast() {
  const { lastToast, clearToast } = useKhombisa();

  useEffect(() => {
    if (!lastToast) return;
    const timer = window.setTimeout(() => {
      clearToast();
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [lastToast, clearToast]);

  if (!lastToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="status-toast"
      className="fixed bottom-20 right-4 sm:right-5 z-30 flex max-w-xs sm:max-w-sm items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-800 shadow-md animate-fade-up"
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900"
        aria-hidden="true"
      />
      <span>{lastToast}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-zinc-400 hover:text-zinc-700 cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
