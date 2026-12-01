import { NextRequest, NextResponse } from "next/server";

export function getCorsHeaders(
  origin?: string | null,
  methods = "GET, POST, OPTIONS"
): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Origin": origin || "*",
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (origin) {
    headers["Vary"] = "Origin";
  }

  return headers;
}

function normalizeDomainPattern(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
}

function matchesDomainPattern(originUrl: URL, rawPattern: string): boolean {
  const pattern = normalizeDomainPattern(rawPattern);
  if (!pattern) return false;
  if (pattern === "*") return true;

  const originHost = originUrl.host.toLowerCase();
  const originHostname = originUrl.hostname.toLowerCase();

  if (pattern.startsWith("*.")) {
    const base = pattern.slice(2);
    if (!base) return false;
    if (base.includes(":")) {
      return originHost === base || originHost.endsWith(`.${base}`);
    }
    return originHostname === base || originHostname.endsWith(`.${base}`);
  }

  if (pattern.includes(":")) {
    return originHost === pattern;
  }

  return originHostname === pattern || originHost === pattern;
}

export function isOriginAllowed(
  request: NextRequest,
  allowedDomains?: string | null
): boolean {
  const origin = request.headers.get("origin");

  // Non-CORS / same-origin GETs or server-to-server requests without an Origin header
  if (!origin) {
    return true;
  }

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  // Always allow same-origin requests (e.g. Khombisa Dashboard & /demo preview)
  const requestHost =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (requestHost && originUrl.host.toLowerCase() === requestHost.toLowerCase()) {
    return true;
  }
  if (originUrl.origin === request.nextUrl.origin) {
    return true;
  }

  const patterns = (allowedDomains || "*")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (patterns.length === 0 || patterns.includes("*")) {
    return true;
  }

  return patterns.some((pattern) => matchesDomainPattern(originUrl, pattern));
}

export function forbiddenOriginResponse() {
  return NextResponse.json(
    { error: "Origin not allowed for this project" },
    {
      status: 403,
      headers: { Vary: "Origin" },
    }
  );
}
