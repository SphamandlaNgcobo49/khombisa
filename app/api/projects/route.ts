import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET all projects (with guide & event counts)
export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { guides: true, events: true },
      },
    },
  });

  return NextResponse.json({ projects });
}

// POST create a new project
export async function POST(request: NextRequest) {
  try {
    const { name, allowedDomains } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Project name is required" }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        allowedDomains: allowedDomains?.trim() || "*",
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}