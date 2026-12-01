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

function normalizeMetadata(raw: unknown): string {
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null) {
        return JSON.stringify(parsed);
      }
      return JSON.stringify({ value: parsed });
    } catch {
      return JSON.stringify({ raw });
    }
  }
  if (raw && typeof raw === "object") {
    return JSON.stringify(raw);
  }
  return "{}";
}

// POST record a real adoption analytics event from the SDK
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const body = await request.json();
    const {
      projectKey,
      guideId,
      userId,
      externalUserId,
      role,
      userRole,
      eventName,
      metadata,
      pageUrl,
    } = body;

    if (!projectKey || !eventName) {
      return NextResponse.json(
        { error: "projectKey and eventName are required" },
        { status: 400, headers: corsHeaders }
      );
    }

    const project = await prisma.project.findUnique({
      where: { projectKey },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Invalid projectKey" },
        { status: 401, headers: corsHeaders }
      );
    }

    if (!isOriginAllowed(request, project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    await prisma.analyticsEvent.create({
      data: {
        projectId: project.id,
        guideId: guideId || null,
        externalUserId: String(userId || externalUserId || "anonymous"),
        userRole: String(role || userRole || "viewer"),
        eventName: String(eventName),
        metadata: normalizeMetadata(metadata),
        pageUrl: pageUrl ? String(pageUrl) : null,
      },
    });

    return NextResponse.json({ status: "recorded" }, { status: 201, headers: corsHeaders });
  } catch {
    return NextResponse.json(
      { error: "Failed to record event" },
      { status: 400, headers: corsHeaders }
    );
  }
}

// GET recent events & adoption summary for a project
export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");

  if (projectId) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (project && !isOriginAllowed(request, project.allowedDomains)) {
      return forbiddenOriginResponse();
    }
  }

  const where = projectId ? { projectId } : {};

  const events = await prisma.analyticsEvent.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      guide: { select: { title: true } },
    },
  });

  return NextResponse.json({ total: events.length, events }, { headers: corsHeaders });
}
