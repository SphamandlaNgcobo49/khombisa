"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, RotateCcw, Sparkles } from "lucide-react";
import {
  KHOMBISA_UI,
  normalizeRoute,
  pickText,
} from "@/lib/demo-data";
import { getStarterPrompts } from "@/lib/khombisa-ai";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaBrandMark } from "@/components/khombisa-brand-mark";

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded border border-white/[0.08] bg-[#15171C] px-1 py-0.5 font-mono text-[11px] text-zinc-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function KhombisaChatbot() {
  const route = normalizeRoute(usePathname());
  const {
    role,
    locale,
    guides,
    startGuide,
    chatMessages,
    isChatLoading,
    sendChatMessage,
    clearChatMessages,
  } = useKhombisa();

  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const starterPrompts = useMemo(
    () => getStarterPrompts(role, route, locale),
    [role, route, locale]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isChatLoading) return;
    const text = input;
    setInput("");
    void sendChatMessage(text);
    inputRef.current?.focus();
  };

  return (
    <div
      data-testid="khombisa-chatbot"
      className="flex flex-col h-[340px]"
    >
      {/* Scrollable conversation area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 space-y-3"
      >
        {/* Welcome / Empty state */}
        <div className="flex items-start gap-2">
          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0D0E11]">
            <KhombisaBrandMark className="h-3.5 w-3.5" />
          </div>
          <div className="rounded-2xl rounded-tl-sm border border-white/[0.07] bg-[#0D0E11] px-3 py-2 text-[12px] leading-relaxed text-zinc-300">
            {pickText(KHOMBISA_UI.askAiWelcome, locale)}
          </div>
        </div>

        {chatMessages.length === 0 && (
          <div className="pl-8 space-y-1.5">
            <div className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              <Sparkles className="h-2.5 w-2.5 text-[#F04E32]" aria-hidden="true" />
              <span>{pickText(KHOMBISA_UI.askAiTryAsking, locale)}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendChatMessage(prompt)}
                  className="text-left rounded-xl border border-white/[0.08] bg-[#0D0E11]/80 px-2.5 py-1.5 text-[11.5px] text-zinc-300 transition-colors hover:border-[#F04E32]/50 hover:text-white cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        {chatMessages.map((msg) => {
          if (msg.role === "user") {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#F04E32] px-3 py-2 text-[12px] leading-relaxed text-white">
                  {msg.content}
                </div>
              </div>
            );
          }

          const suggestedGuide = msg.suggestedGuideId
            ? guides.find((g) => g.id === msg.suggestedGuideId)
            : undefined;

          return (
            <div key={msg.id} className="flex items-start gap-2">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0D0E11]">
                <KhombisaBrandMark className="h-3.5 w-3.5" />
              </div>
              <div className="max-w-[86%] space-y-2">
                <div className="rounded-2xl rounded-tl-sm border border-white/[0.07] bg-[#0D0E11] px-3 py-2 text-[12px] leading-relaxed text-zinc-300">
                  {renderFormattedText(msg.content)}
                </div>
                {suggestedGuide && (
                  <button
                    type="button"
                    onClick={() => startGuide(suggestedGuide.id)}
                    data-testid={`chat-launch-guide-${suggestedGuide.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F04E32]/40 bg-[#F04E32]/15 px-2.5 py-1 text-[11px] font-medium text-[#FF816B] transition-colors hover:bg-[#F04E32] hover:text-white cursor-pointer"
                  >
                    <span>
                      {pickText(suggestedGuide.title, locale)} ·{" "}
                      {pickText(KHOMBISA_UI.askAiLaunchGuide, locale)}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {isChatLoading && (
          <div className="flex items-start gap-2">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0D0E11]">
              <KhombisaBrandMark className="h-3.5 w-3.5" />
            </div>
            <div className="rounded-2xl rounded-tl-sm border border-white/[0.07] bg-[#0D0E11] px-3 py-2 text-[11.5px] text-zinc-400">
              {pickText(KHOMBISA_UI.askAiThinking, locale)}
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-white/[0.07] bg-[#0D0E11]/90 p-2.5"
      >
        <div className="flex items-center gap-1.5">
          {chatMessages.length > 0 && (
            <button
              type="button"
              onClick={clearChatMessages}
              title={pickText(KHOMBISA_UI.askAiClear, locale)}
              aria-label={pickText(KHOMBISA_UI.askAiClear, locale)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#15171C] text-zinc-400 transition-colors hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={pickText(KHOMBISA_UI.askAiPlaceholder, locale)}
            aria-label={pickText(KHOMBISA_UI.askAiPlaceholder, locale)}
            data-testid="khombisa-chat-input"
            disabled={isChatLoading}
            className="h-8 flex-1 rounded-lg border border-white/[0.08] bg-[#15171C] px-2.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-white/25 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isChatLoading || !input.trim()}
            aria-label={pickText(KHOMBISA_UI.askAiSend, locale)}
            data-testid="khombisa-chat-send"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F04E32] text-white transition-colors hover:bg-[#DC4328] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
