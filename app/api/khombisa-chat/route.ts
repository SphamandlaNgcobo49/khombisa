import { NextResponse } from "next/server";
import {
  normalizeRoute,
  type KhombisaLocale,
  type LeaveBalance,
  type UserRole,
} from "@/lib/demo-data";
import {
  buildKhombisaSystemPrompt,
  findBestMatchingGuide,
  generateLocalKhombisaReply,
  type ChatContextPayload,
} from "@/lib/khombisa-ai";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages?: IncomingMessage[];
  role?: UserRole;
  route?: string;
  locale?: KhombisaLocale;
  balances?: LeaveBalance[];
}

export async function POST(req: Request) {
  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastUserMessage = [...messages]
    .reverse()
    .find((m) => m.role === "user" && typeof m.content === "string");

  const question = lastUserMessage?.content.trim() ?? "";
  if (!question) {
    return NextResponse.json(
      { error: "A user message is required." },
      { status: 400 }
    );
  }

  const ctx: ChatContextPayload = {
    role: body.role === "manager" ? "manager" : "employee",
    route: normalizeRoute(body.route),
    locale: body.locale === "zu" ? "zu" : "en",
    balances: Array.isArray(body.balances) ? body.balances : undefined,
  };

  const gatewayKey = process.env.AI_GATEWAY_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;
  const apiKey = gatewayKey || openAiKey;

  if (apiKey) {
    try {
      const endpoint = gatewayKey
        ? "https://ai-gateway.vercel.sh/v1/chat/completions"
        : "https://api.openai.com/v1/chat/completions";
      const model = gatewayKey ? "openai/gpt-4o-mini" : "gpt-4o-mini";

      const upstreamRes = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 320,
          messages: [
            { role: "system", content: buildKhombisaSystemPrompt(ctx) },
            ...messages.slice(-8).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          ],
        }),
      });

      if (upstreamRes.ok) {
        const data = (await upstreamRes.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const aiText = data.choices?.[0]?.message?.content?.trim();
        if (aiText) {
          const matchedGuide = findBestMatchingGuide(question, ctx.role);
          return NextResponse.json({
            reply: aiText,
            suggestedGuideId: matchedGuide?.id,
            source: "ai-gateway" as const,
          });
        }
      }
    } catch {
      // Fall through cleanly to the grounded Khombisa Knowledge Engine
    }
  }

  const localResult = generateLocalKhombisaReply(question, ctx);
  return NextResponse.json({
    reply: localResult.content,
    suggestedGuideId: localResult.suggestedGuideId,
    source: "khombisa-knowledge" as const,
  });
}
