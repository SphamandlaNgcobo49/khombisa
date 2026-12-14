"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROLE_PERSONAS, normalizeRoute, type UserRole } from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KhombisaPageTip } from "@/components/khombisa-page-tip";
import { cn } from "@/lib/utils";

export function HRShell({ children }: { children: React.ReactNode }) {
  const pathname = normalizeRoute(usePathname());
  const { role, switchRole, activeTour, setTourStep } = useKhombisa();
  const persona = ROLE_PERSONAS[role];

  const navItems = [
    {
      href: "/",
      label: "Overview",
      id: "tour-nav-dashboard",
      visible: true,
    },
    {
      href: "/leave/new",
      label: "Apply for leave",
      id: "tour-nav-leave",
      visible: true,
    },
    {
      href: "/analytics",
      label: "Adoption Analytics",
      id: "tour-nav-analytics",
      visible: role === "manager",
    },
  ];

  const handleNavClick = (href: string) => {
    if (
      href === "/leave/new" &&
      activeTour?.guideId === "apply-for-leave" &&
      activeTour.stepIndex === 0
    ) {
      setTourStep(1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F7] text-zinc-950 studio-canvas-bg">
      {/* Codia-Inspired Floating Top Studio Dock */}
      <div className="sticky top-0 z-30 bg-gradient-to-b from-[#F6F6F7] via-[#F6F6F7]/95 to-transparent px-3 pt-3 pb-2 sm:px-6 sm:pt-4">
        <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/90 bg-white/90 px-3.5 py-2.5 shadow-[0_1px_2px_rgba(9,9,11,0.04)] backdrop-blur-md sm:px-5">
          {/* Left: Brand Identity */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/15"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-950 font-mono text-[11px] font-semibold text-white"
                aria-hidden="true"
              >
                DH
              </span>
              <div className="leading-none">
                <span className="text-[14px] font-semibold tracking-[-0.02em] text-zinc-950">
                  Demo HR
                </span>
                <span className="ml-2 hidden lg:inline-block rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-500">
                  v2.4
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Studio Navigation Pills (always mounted, single DOM tree for desktop + mobile) */}
          <nav
            aria-label="Primary HR navigation"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-zinc-100 pt-2 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0"
          >
            {navItems
              .filter((item) => item.visible)
              .map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    id={item.id}
                    onClick={() => handleNavClick(item.href)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "shrink-0 rounded-xl px-3.5 py-1.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/15",
                      isActive
                        ? "bg-zinc-950 font-medium text-white"
                        : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
          </nav>

          {/* Right: Role Mode Switcher + Persona */}
          <div className="order-2 flex items-center gap-3 sm:order-3">
            <div
              id="tour-role-switcher"
              role="group"
              aria-label="Switch active role"
              className="inline-flex items-center rounded-xl border border-zinc-200/90 bg-zinc-100/90 p-0.5"
            >
              {(["employee", "manager"] as UserRole[]).map((r) => {
                const isActive = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => switchRole(r)}
                    aria-pressed={isActive}
                    data-testid={`role-switch-${r}`}
                    className={cn(
                      "rounded-[9px] px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950/15",
                      isActive
                        ? "bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                        : "text-zinc-500 hover:text-zinc-900"
                    )}
                  >
                    {r}
                  </button>
                );
              })}
            </div>

            <div className="hidden xl:flex items-center gap-2 pl-2.5 border-l border-zinc-200/80">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 font-mono text-[10.5px] font-semibold text-zinc-700"
                aria-hidden="true"
              >
                {persona.initials}
              </div>
              <span className="text-xs font-medium text-zinc-700">
                {persona.name}
              </span>
            </div>
          </div>
        </header>
      </div>

      {/* Route-Aware Contextual Khombisa Tip */}
      <KhombisaPageTip />

      {/* Main Centered Bento Workspace Canvas */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-9 pb-28">
        {children}
      </main>
    </div>
  );
}
