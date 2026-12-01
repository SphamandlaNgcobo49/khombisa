import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenOriginResponse,
  getCorsHeaders,
  isOriginAllowed,
} from "@/lib/cors";

const METHODS = "GET, POST, DELETE, OPTIONS";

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
      resources: {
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

  return NextResponse.json({ resources: project.resources }, { headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const { projectKey, title, url, category, description } = await request.json();

    if (!projectKey || !title || !url) {
      return NextResponse.json({ error: "projectKey, title, and url are required" }, { status: 400, headers: corsHeaders });
    }

    const project = await prisma.project.findUnique({
      where: { projectKey },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404, headers: corsHeaders });
    }

    if (!isOriginAllowed(request, project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    const resource = await prisma.resourceLink.create({
      data: {
        projectId: project.id,
        title: title.trim(),
        url: url.trim(),
        category: category || "documentation",
        description: description?.trim() || "",
      },
    });

    return NextResponse.json({ resource }, { status: 201, headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: "Failed to create resource" }, { status: 500, headers: corsHeaders });
  }
}

export async function DELETE(request: NextRequest) {
  const origin = request.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin, METHODS);

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400, headers: corsHeaders });
    }

    const existing = await prisma.resourceLink.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404, headers: corsHeaders });
    }

    if (!isOriginAllowed(request, existing.project.allowedDomains)) {
      return forbiddenOriginResponse();
    }

    await prisma.resourceLink.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { headers: corsHeaders });
  } catch {
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500, headers: corsHeaders });
  }
}
