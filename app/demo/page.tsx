"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";

interface Project {
  id: string;
  name: string;
  projectKey: string;
}

const ROTATING_WORDS = [
  "Workflows",
  "Billing Operations",
  "Reporting Tools",
  "Account Setup",
];

export default function DemoHostPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("admin");
  const [isNewUser, setIsNewUser] = useState<boolean>(true);
  const [language, setLanguage] = useState<"zu" | "en">("zu");
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [projectsCount, setProjectsCount] = useState<number>(4);

  // Rotating Word Index for Figma-style kinetic typography
  const [wordIndex, setWordIndex] = useState<number>(0);
  const [isWordFlipping, setIsWordFlipping] = useState<boolean>(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsWordFlipping(true);
      setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
        setIsWordFlipping(false);
      }, 300);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  // Load available projects to connect to
  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        const list: Project[] = data.projects || [];
        setProjects(list);
        if (list.length > 0 && !selectedKey) {
          setSelectedKey(list[0].projectKey);
        }
      })
      .catch((err) => console.error("Failed to load projects", err));
  }, []);

  const initKhombisaSDK = () => {
    if (typeof window !== "undefined" && (window as unknown as { Khombisa?: { init: (cfg: unknown) => void } }).Khombisa && selectedKey) {
      const khombisa = (window as unknown as { Khombisa: { init: (cfg: unknown) => void } }).Khombisa;
      khombisa.init({
        projectKey: selectedKey,
        apiBaseUrl: window.location.origin,
        language: language,
        user: {
          id: `demo_${userRole}`,
          role: userRole,
          isNewUser: isNewUser,
        },
      });
    }
  };

  useEffect(() => {
    if (selectedKey) {
      initKhombisaSDK();
    }
  }, [selectedKey, userRole, isNewUser, language]);

  const handleResetChecklist = () => {
    if (typeof window !== "undefined") {
      const prefix = `khombisa_${selectedKey}_demo_${userRole}`;
      localStorage.removeItem(`${prefix}_completed_guides`);
      localStorage.removeItem(`${prefix}_dismissed_beacons`);
      initKhombisaSDK();
    }
  };

  const handleLaunchRecorder = () => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("khombisa_recorder", "true");
      window.location.href = url.toString();
    }
  };

  const handleCreateProjectClick = () => {
    setProjectsCount((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans" style={{ background: "#E9E4E0", color: "#172A39" }}>
      {/* 1. TOP SIMULATION & ROLE CONTROLLER */}
      <header
        className="px-6 py-3 border-b flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50 backdrop-blur-md"
        style={{ background: "rgba(23, 42, 57, 0.96)", borderColor: "#273D50" }}
      >
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center px-3 py-1.5 text-xs font-bold rounded-lg transition"
            style={{ background: "#273D50", color: "#E9E4E0" }}
          >
            Admin Console
          </Link>
          <div className="h-4 w-px" style={{ background: "#3A5164" }} />
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded"
              style={{ background: "#FC563C", color: "#FFFFFF" }}
            >
              Demo App
            </span>
            <span className="text-xs font-medium" style={{ color: "#E9E4E0" }}>
              Preview User Experience
            </span>
          </div>
        </div>

        {/* Live Simulation Controls */}
        <div className="flex items-center flex-wrap gap-2.5 text-xs">
          {projects.length > 1 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background: "#273D50" }}>
              <label className="text-[11px] font-semibold" style={{ color: "#A8B4BA" }}>App:</label>
              <select
                value={selectedKey}
                onChange={(e) => setSelectedKey(e.target.value)}
                className="bg-transparent font-bold outline-none cursor-pointer"
                style={{ color: "#E9E4E0" }}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.projectKey} style={{ background: "#172A39", color: "#E9E4E0" }}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Language Switcher */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background: "#273D50" }}>
            <label className="text-[11px] font-semibold" style={{ color: "#A8B4BA" }}>Ulimi (Language):</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as "zu" | "en")}
              className="bg-transparent font-bold outline-none cursor-pointer"
              style={{ color: "#FC563C" }}
            >
              <option value="zu" style={{ background: "#172A39", color: "#E9E4E0" }}>isiZulu</option>
              <option value="en" style={{ background: "#172A39", color: "#E9E4E0" }}>English</option>
            </select>
          </div>

          {/* User Role Switcher */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background: "#273D50" }}>
            <label className="text-[11px] font-semibold" style={{ color: "#A8B4BA" }}>Role:</label>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="bg-transparent font-bold outline-none cursor-pointer capitalize"
              style={{ color: "#E9E4E0" }}
            >
              <option value="admin" style={{ background: "#172A39", color: "#E9E4E0" }}>Admin</option>
              <option value="manager" style={{ background: "#172A39", color: "#E9E4E0" }}>Manager</option>
              <option value="viewer" style={{ background: "#172A39", color: "#E9E4E0" }}>Viewer</option>
            </select>
          </div>

          {/* New User Simulation */}
          <label
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg cursor-pointer"
            style={{ background: "#273D50" }}
          >
            <input
              type="checkbox"
              checked={isNewUser}
              onChange={(e) => setIsNewUser(e.target.checked)}
              className="rounded cursor-pointer"
              style={{ accentColor: "#FC563C" }}
            />
            <span className="text-[11px] font-medium" style={{ color: "#E9E4E0" }}>New User Tour</span>
          </label>

          {/* Visual Step Recorder */}
          <button
            onClick={handleLaunchRecorder}
            className="px-3 py-1 rounded-lg font-bold transition shadow-sm"
            style={{ background: "#FC563C", color: "#FFFFFF" }}
          >
            Visual Recorder
          </button>

          {/* Reset Onboarding Progress */}
          <button
            onClick={handleResetChecklist}
            className="px-3 py-1 rounded-lg font-semibold transition"
            style={{ background: "#273D50", color: "#E9E4E0" }}
            title="Reset checklist progress in localStorage"
          >
            Reset State
          </button>
        </div>
      </header>

      {/* 2. DEMO SAAS APP (Acme CRM) */}
      <div className="flex-1 flex">
        {/* Sleek Dark Obsidian Aside Navigation */}
        <aside
          className="w-64 p-6 flex flex-col justify-between border-r shadow-xl"
          style={{ background: "#172A39", borderColor: "#273D50", color: "#E9E4E0" }}
        >
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-lg animate-float"
                style={{ background: "#FC563C", boxShadow: "0 8px 20px rgba(252, 86, 60, 0.35)" }}
              >
                K
              </div>
              <div>
                <h2 className="text-base font-black tracking-tight leading-none" style={{ color: "#E9E4E0" }}>
                  Acme CRM
                </h2>
                <p className="text-[10px] font-medium tracking-wide mt-1 uppercase" style={{ color: "#6E7575" }}>
                  Workspace
                </p>
              </div>
            </div>

            {/* Navigation links with beacons */}
            <nav className="space-y-1.5">
              {[
                { id: "dashboard", label: "Overview" },
                {
                  id: "analytics",
                  label: "Adoption & Metrics",
                  testId: "analytics-nav",
                  beacon: "Live user telemetry, retention funnels, and completion metrics.",
                  beaconTitle: "Adoption Analytics",
                },
                { id: "settings", label: "Workspace Settings", testId: "settings-nav" },
                { id: "team", label: "Team Members", testId: "team-nav" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  data-testid={item.testId}
                  data-khombisa-beacon={item.beacon}
                  data-khombisa-title={item.beaconTitle}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all duration-200 ${
                    activeTab === item.id
                      ? "shadow-md"
                      : "hover:bg-slate-800/50"
                  }`}
                  style={{
                    background: activeTab === item.id ? "#FC563C" : "transparent",
                    color: activeTab === item.id ? "#FFFFFF" : "#E9E4E0",
                  }}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div
            className="p-3.5 rounded-xl border"
            style={{ background: "#1F3547", borderColor: "#273D50" }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "#6E7575" }}>
              Active Session
            </div>
            <div className="text-xs font-bold mt-0.5 capitalize flex items-center justify-between" style={{ color: "#E9E4E0" }}>
              <span>{userRole} User</span>
              <span className="w-2 h-2 rounded-full" style={{ background: "#FC563C" }} />
            </div>
          </div>
        </aside>

        {/* CRM Main Canvas */}
        <main className="flex-1 p-10 overflow-y-auto max-w-6xl">
          {/* FIGMA-GRADE KINETIC HERO BANNER WITH ROTATING TEXT & STAGGERED REVEAL */}
          <div className="mb-10 animate-reveal">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold mb-3 border"
              style={{ background: "rgba(252, 86, 60, 0.1)", borderColor: "rgba(252, 86, 60, 0.3)", color: "#FC563C" }}
            >
              <span>Khombisa In-App Guidance</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
              <span>Interactive guides for </span>
              <span
                className="inline-block transition-all duration-300 font-black relative"
                style={{
                  color: "#FC563C",
                  transform: isWordFlipping ? "translateY(12px) scale(0.95)" : "translateY(0) scale(1)",
                  opacity: isWordFlipping ? 0 : 1,
                }}
              >
                {ROTATING_WORDS[wordIndex]}
              </span>
            </h1>

            <p className="text-sm mt-2 font-medium max-w-2xl leading-relaxed" style={{ color: "#3E4D59" }}>
              Step-by-step walkthroughs, checklists, and adoption telemetry.
            </p>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b animate-reveal delay-1" style={{ borderColor: "rgba(23, 42, 57, 0.12)" }}>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "#3E4D59" }}>
                Active CRM Pipeline
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: "#172A39", color: "#E9E4E0" }}>
                Q4 Target
              </span>
            </div>

            <button
              onClick={handleCreateProjectClick}
              data-testid="create-project-btn"
              className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2"
              style={{
                background: "#FC563C",
                color: "#FFFFFF",
                boxShadow: "0 6px 16px rgba(252, 86, 60, 0.3)",
              }}
            >
              <span>+</span>
              <span>Create Workspace</span>
            </button>
          </div>

          {/* KPI CARDS WITH GRAVITY HOVER */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Active Pipelines", val: projectsCount, sub: "2 new this week", color: "#FC563C" },
              { label: "Pipeline Value", val: "$342,800", sub: "9 active leads", color: "#172A39" },
              { label: "Onboarding Rate", val: "88.6%", sub: "Target exceeded", color: "#047857" },
              { label: "Time-to-Value", val: "4.2 mins", sub: "Median duration", color: "#172A39" },
            ].map((kpi, idx) => (
              <div
                key={kpi.label}
                className={`p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1 shadow-sm animate-reveal delay-${idx + 1}`}
                style={{
                  background: "#FFFFFF",
                  borderColor: "rgba(23, 42, 57, 0.08)",
                  boxShadow: "0 4px 14px rgba(23, 42, 57, 0.04)",
                }}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: "#3E4D59" }}>
                  {kpi.label}
                </span>
                <div className="text-2xl font-black mt-1" style={{ color: "#172A39" }}>
                  {kpi.val}
                </div>
                <span className="text-[11px] font-bold mt-1 block" style={{ color: kpi.color }}>
                  {kpi.sub}
                </span>
              </div>
            ))}
          </div>

          {/* SUBSCRIPTION & BEACON CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-reveal delay-3">
            <div
              className="p-6 rounded-2xl border shadow-sm relative transition-all duration-300 hover:-translate-y-1"
              data-testid="billing-card"
              data-khombisa-beacon="Inspect active team seat allocation and configure billing invoices."
              data-khombisa-title="Billing & Seats"
              style={{
                background: "#FFFFFF",
                borderColor: "rgba(23, 42, 57, 0.08)",
                boxShadow: "0 4px 14px rgba(23, 42, 57, 0.04)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm" style={{ color: "#172A39" }}>Seats & Subscription</h3>
                <span
                  className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                  style={{ background: "#E9E4E0", color: "#172A39" }}
                >
                  Growth Tier
                </span>
              </div>
              <p className="text-xs leading-relaxed mb-4" style={{ color: "#3E4D59" }}>
                Your organization is actively utilizing <strong>12 of 15</strong> allocated growth seats.
              </p>
              <div className="w-full h-2.5 rounded-full overflow-hidden mb-4" style={{ background: "#E9E4E0" }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: "80%", background: "#FC563C" }}
                />
              </div>
              <button
                className="text-xs font-bold transition hover:underline"
                style={{ color: "#FC563C" }}
              >
                Manage Licenses & Invoices
              </button>
            </div>

            <div
              className="p-6 rounded-2xl border shadow-sm transition-all duration-300 hover:-translate-y-1"
              data-testid="team-card"
              style={{
                background: "#FFFFFF",
                borderColor: "rgba(23, 42, 57, 0.08)",
                boxShadow: "0 4px 14px rgba(23, 42, 57, 0.04)",
              }}
            >
              <h3 className="font-bold text-sm mb-2" style={{ color: "#172A39" }}>Active Collaborators</h3>
              <p className="text-xs leading-relaxed mb-4" style={{ color: "#3E4D59" }}>
                4 team members are currently active in this workspace across Engineering and Success.
              </p>
              <div className="flex items-center gap-2">
                {[
                  { name: "Alex Chen", initial: "A" },
                  { name: "Sipho Dlamini", initial: "S" },
                  { name: "Lindiwe Ndlovu", initial: "L" },
                  { name: "Elena Rostova", initial: "E" },
                ].map((user) => (
                  <div
                    key={user.name}
                    className="w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center border-2 shadow-sm transition-transform hover:scale-110"
                    style={{
                      background: "#172A39",
                      color: "#E9E4E0",
                      borderColor: "#FFFFFF",
                    }}
                    title={user.name}
                  >
                    {user.initial}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* 3. LOAD KHOMBISA CLIENT SDK */}
      <Script
        src="/khombisa.js"
        strategy="afterInteractive"
        onLoad={() => {
          initKhombisaSDK();
        }}
      />
    </div>
  );
}
