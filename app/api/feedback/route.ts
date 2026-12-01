import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenOriginResponse,
  getCorsHeaders,
  isOriginAllowed,
} from "@/lib/cors";

const METHODS = "GET, POST, OPTIONS";

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin");
  return NextResponse.json({}, { headers: getCorsHeaders(origin, METHODS) });
}

export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);
  const { searchParams } = new URL(request.url);
  const projectKey = searchParams.get("projectKey");

  if (!projectKey) {
    return NextResponse.json({ error: "Missing projectKey" }, { status: 400, headers: corsHeaders });
  }

  const project = await prisma.project.findUnique({
    where: { projectKey },
    include: {
      feedbacks: {
        include: {
          guide: { select: { title: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Invalid projectKey" }, { status: 404, headers: corsHeaders });
  }

  if (!isOriginAllowed(request, project.allowedDomains)) {
    return forbiddenOriginResponse();
  }

  const total = project.feedbacks.length;
  const positive = project.feedbacks.filter((f) => f.rating === "positive").length;
  const csatScore = total > 0 ? Math.round((positive / total) * 100) : 0;

  return NextResponse.json(
    {
      feedbacks: project.feedbacks,
      total,
      positive,
      negative: total - positive,
      csatScore,
    },
    { headers: corsHeaders }
  );
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const { projectKey, guideId, externalUserId, userRole, rating, comment } = await request.json();

    if (!projectKey || !guideId || !rating) {
      return NextResponse.json(
        { error: "projectKey, guideId, and rating ('positive' | 'negative') are required" },
        { status: 400, headers: corsHeaders }
      );
    }

    const project = await prisma.project.findUnique({
      where: { projectKey },
    });

    if (!project) {
      return NextResponse.json({ error: "Invalid projectKey" }, { status: 404, headers: corsHeaders });
    }

    if (!isOriginAllowed(request, project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    const feedback = await prisma.guideFeedback.create({
      data: {
        projectId: project.id,
        guideId,
        externalUserId: externalUserId || "anonymous",
        userRole: userRole || "viewer",
        rating: rating === "positive" ? "positive" : "negative",
        comment: comment?.trim() || "",
      },
    });

    // Also record an AnalyticsEvent for unified telemetry logging
    await prisma.analyticsEvent.create({
      data: {
        projectId: project.id,
        guideId,
        externalUserId: externalUserId || "anonymous",
        userRole: userRole || "viewer",
        eventName: "guide_feedback_submitted",
        metadata: JSON.stringify({ rating, comment: comment?.trim() || "" }),
      },
    });

    return NextResponse.json({ feedback }, { status: 201, headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: "Failed to record feedback" }, { status: 500, headers: corsHeaders });
  }
}
