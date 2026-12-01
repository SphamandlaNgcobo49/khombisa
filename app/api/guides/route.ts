import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenOriginResponse,
  getCorsHeaders,
  isOriginAllowed,
} from "@/lib/cors";

const METHODS = "GET, POST, PUT, DELETE, OPTIONS";

export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get("origin");
  return NextResponse.json({}, { headers: getCorsHeaders(origin, METHODS) });
}

// GET guides for an external app or dashboard
export async function GET(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  const { searchParams } = new URL(request.url);
  const projectKey = searchParams.get("projectKey");
  const role = searchParams.get("role") || "viewer";
  const includeDrafts = searchParams.get("includeDrafts") === "true" || role === "all";
  const urlPath = searchParams.get("urlPath");

  if (!projectKey) {
    return NextResponse.json(
      { error: "Missing projectKey" },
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

  const whereCondition: Record<string, unknown> = {
    projectId: project.id,
  };

  if (!includeDrafts) {
    whereCondition.isPublished = true;
  }

  const guides = await prisma.guide.findMany({
    where: whereCondition,
    include: {
      steps: {
        orderBy: { stepOrder: "asc" },
      },
      feedbacks: {
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          userRole: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Filter guides by comma-separated targetRoles
  let matchingGuides = guides;
  if (!includeDrafts && role !== "all") {
    matchingGuides = guides.filter((g) => {
      const roles = g.targetRoles.split(",").map((r) => r.trim().toLowerCase());
      return roles.includes("all") || roles.includes(role.toLowerCase());
    });
  }

  // Filter by URL pattern if provided
  if (urlPath && !includeDrafts) {
    matchingGuides = matchingGuides.filter((g) => {
      if (!g.urlPattern || g.urlPattern === "*") return true;
      const pattern = g.urlPattern.replace(/\*/g, ".*");
      try {
        const regex = new RegExp(`^${pattern}$`, "i");
        return regex.test(urlPath);
      } catch {
        return true;
      }
    });
  }

  return NextResponse.json({ guides: matchingGuides }, { headers: corsHeaders });
}

// POST create a new guide with steps
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const {
      projectKey,
      title,
      description,
      targetRoles,
      urlPattern,
      autoStartNewUsers,
      isPublished,
      steps,
    } = await request.json();

    const project = await prisma.project.findUnique({
      where: { projectKey },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Invalid projectKey" },
        { status: 404, headers: corsHeaders }
      );
    }

    if (!isOriginAllowed(request, project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    const guide = await prisma.guide.create({
      data: {
        projectId: project.id,
        title: title.trim(),
        description: description || "",
        targetRoles: targetRoles || "all",
        urlPattern: urlPattern?.trim() || "*",
        autoStartNewUsers: Boolean(autoStartNewUsers),
        isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
        steps: {
          create: (steps || []).map(
            (
              s: { selector: string; title: string; content: string; advanceOn?: string },
              index: number
            ) => ({
              stepOrder: index + 1,
              selector: s.selector.trim(),
              title: s.title.trim(),
              content: s.content.trim(),
              advanceOn: s.advanceOn || "next_button",
            })
          ),
        },
      },
      include: { steps: { orderBy: { stepOrder: "asc" } } },
    });

    return NextResponse.json({ guide }, { status: 201, headers: corsHeaders });
  } catch {
    return NextResponse.json(
      { error: "Failed to create guide" },
      { status: 500, headers: corsHeaders }
    );
  }
}

// PUT update an existing guide
export async function PUT(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const {
      id,
      title,
      description,
      targetRoles,
      urlPattern,
      autoStartNewUsers,
      isPublished,
      steps,
    } = await request.json();

    if (!id) {
      return NextResponse.json({ error: "Guide id is required" }, { status: 400, headers: corsHeaders });
    }

    const existing = await prisma.guide.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404, headers: corsHeaders });
    }

    if (!isOriginAllowed(request, existing.project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    // Update main fields
    await prisma.guide.update({
      where: { id },
      data: {
        title: title.trim(),
        description: description || "",
        targetRoles: targetRoles || "all",
        urlPattern: urlPattern?.trim() || "*",
        autoStartNewUsers: Boolean(autoStartNewUsers),
        isPublished: Boolean(isPublished),
      },
    });

    // If steps provided, replace them cleanly
    if (Array.isArray(steps) && steps.length > 0) {
      await prisma.guideStep.deleteMany({
        where: { guideId: id },
      });

      await prisma.guideStep.createMany({
        data: steps.map(
          (
            s: { selector: string; title: string; content: string; advanceOn?: string },
            index: number
          ) => ({
            guideId: id,
            stepOrder: index + 1,
            selector: s.selector.trim(),
            title: s.title.trim(),
            content: s.content.trim(),
            advanceOn: s.advanceOn || "next_button",
          })
        ),
      });
    }

    const updated = await prisma.guide.findUnique({
      where: { id },
      include: { steps: { orderBy: { stepOrder: "asc" } } },
    });

    return NextResponse.json({ guide: updated }, { headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: "Failed to update guide" }, { status: 500, headers: corsHeaders });
  }
}

// DELETE a guide
export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Guide id is required" }, { status: 400, headers: corsHeaders });
    }

    const existing = await prisma.guide.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Guide not found" }, { status: 404, headers: corsHeaders });
    }

    if (!isOriginAllowed(request, existing.project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    await prisma.guide.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: "Failed to delete guide" }, { status: 500, headers: corsHeaders });
  }
}
