"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Project {
  id: string;
  name: string;
  projectKey: string;
  allowedDomains: string;
  _count?: { guides: number; events: number };
}

interface GuideStep {
  selector: string;
  title: string;
  content: string;
  advanceOn?: string;
}

interface FeedbackItem {
  id: string;
  guideId: string;
  rating: string;
  comment: string;
  userRole: string;
  createdAt: string;
  guide?: { title: string };
}

interface Guide {
  id: string;
  title: string;
  description: string;
  targetRoles: string;
  urlPattern: string;
  autoStartNewUsers: boolean;
  isPublished: boolean;
  steps: GuideStep[];
  feedbacks?: FeedbackItem[];
}

interface AnalyticsEvent {
  id: number;
  externalUserId: string;
  userRole: string;
  eventName: string;
  metadata: string;
  createdAt: string;
  guideId?: string | null;
  guide?: { title: string } | null;
}

interface ResourceLink {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  createdAt: string;
}

export default function KhombisaDashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<"guides" | "analytics" | "resources" | "install">("guides");

  // New Project form
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDomains, setNewProjectDomains] = useState("*");

  // Guides, Events, Resources & Feedback
  const [guides, setGuides] = useState<Guide[]>([]);
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [resources, setResources] = useState<ResourceLink[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [csatData, setCsatData] = useState<{ score: number; positive: number; negative: number; total: number }>({
    score: 0,
    positive: 0,
    negative: 0,
    total: 0,
  });

  // Guide Form (Create & Edit Mode)
  const [editingGuideId, setEditingGuideId] = useState<string | null>(null);
  const [guideTitle, setGuideTitle] = useState("");
  const [guideDesc, setGuideDesc] = useState("");
  const [targetRoles, setTargetRoles] = useState("all");
  const [urlPattern, setUrlPattern] = useState("*");
  const [autoStart, setAutoStart] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [steps, setSteps] = useState<GuideStep[]>([
    { selector: "", title: "", content: "", advanceOn: "next_button" },
  ]);

  // New Resource form
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resCategory, setResCategory] = useState("documentation");
  const [resDesc, setResDesc] = useState("");

  // Funnel Guide Selector
  const [selectedFunnelGuideId, setSelectedFunnelGuideId] = useState<string>("");

  const loadProjects = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    const list: Project[] = data.projects || [];
    setProjects(list);
    if (!selectedProject && list.length > 0) {
      setSelectedProject(list[0]);
    }
  };

  const loadProjectData = async (project: Project) => {
    const [gRes, eRes, rRes, fRes] = await Promise.all([
      fetch(`/api/guides?projectKey=${encodeURIComponent(project.projectKey)}&role=all&includeDrafts=true`),
      fetch(`/api/events?projectId=${encodeURIComponent(project.id)}`),
      fetch(`/api/resources?projectKey=${encodeURIComponent(project.projectKey)}`),
      fetch(`/api/feedback?projectKey=${encodeURIComponent(project.projectKey)}`),
    ]);
    const gData = await gRes.json();
    const eData = await eRes.json();
    const rData = await rRes.json();
    const fData = await fRes.json();

    const guideList: Guide[] = gData.guides || [];
    setGuides(guideList);
    setEvents(eData.events || []);
    setResources(rData.resources || []);
    setFeedbacks(fData.feedbacks || []);
    setCsatData({
      score: fData.csatScore || 0,
      positive: fData.positive || 0,
      negative: fData.negative || 0,
      total: fData.total || 0,
    });

    if (guideList.length > 0 && !selectedFunnelGuideId) {
      setSelectedFunnelGuideId(guideList[0].id);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadProjectData(selectedProject);
    }
  }, [selectedProject]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newProjectName, allowedDomains: newProjectDomains }),
    });
    if (res.ok) {
      const { project } = await res.json();
      setNewProjectName("");
      await loadProjects();
      setSelectedProject(project);
    }
  };

  const resetGuideForm = () => {
    setEditingGuideId(null);
    setGuideTitle("");
    setGuideDesc("");
    setTargetRoles("all");
    setUrlPattern("*");
    setAutoStart(false);
    setIsPublished(true);
    setSteps([{ selector: "", title: "", content: "", advanceOn: "next_button" }]);
  };

  const startEditGuide = (guide: Guide) => {
    setEditingGuideId(guide.id);
    setGuideTitle(guide.title);
    setGuideDesc(guide.description || "");
    setTargetRoles(guide.targetRoles || "all");
    setUrlPattern(guide.urlPattern || "*");
    setAutoStart(Boolean(guide.autoStartNewUsers));
    setIsPublished(guide.isPublished);
    setSteps(
      guide.steps.length > 0
        ? guide.steps.map((s) => ({
            selector: s.selector,
            title: s.title,
            content: s.content,
            advanceOn: s.advanceOn || "next_button",
          }))
        : [{ selector: "", title: "", content: "", advanceOn: "next_button" }]
    );
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !guideTitle.trim()) return;

    const validSteps = steps.filter((s) => s.selector.trim() && s.title.trim());
    if (validSteps.length === 0) return;

    const payload = {
      projectKey: selectedProject.projectKey,
      title: guideTitle,
      description: guideDesc,
      targetRoles,
      urlPattern,
      autoStartNewUsers: autoStart,
      isPublished,
      steps: validSteps,
    };

    if (editingGuideId) {
      await fetch("/api/guides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingGuideId, ...payload }),
      });
    } else {
      await fetch("/api/guides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    resetGuideForm();
    await loadProjectData(selectedProject);
  };

  const handleDeleteGuide = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this guide?")) return;
    await fetch(`/api/guides?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editingGuideId === id) resetGuideForm();
    if (selectedProject) await loadProjectData(selectedProject);
  };

  const handleTogglePublish = async (guide: Guide) => {
    await fetch("/api/guides", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: guide.id,
        title: guide.title,
        description: guide.description,
        targetRoles: guide.targetRoles,
        urlPattern: guide.urlPattern,
        autoStartNewUsers: guide.autoStartNewUsers,
        isPublished: !guide.isPublished,
      }),
    });
    if (selectedProject) await loadProjectData(selectedProject);
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !resTitle.trim() || !resUrl.trim()) return;

    const res = await fetch("/api/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectKey: selectedProject.projectKey,
        title: resTitle,
        url: resUrl,
        category: resCategory,
        description: resDesc,
      }),
    });

    if (res.ok) {
      setResTitle("");
      setResUrl("");
      setResDesc("");
      await loadProjectData(selectedProject);
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!selectedProject) return;
    await fetch(`/api/resources?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadProjectData(selectedProject);
  };

  // --- ANALYTICS CALCULATIONS ---
  const starts = events.filter((e) => e.eventName === "guide_started").length;
  const completions = events.filter((e) => e.eventName === "guide_completed").length;
  const dropoffs = events.filter((e) => e.eventName === "guide_dismissed").length;
  const completionRate = starts > 0 ? Math.round((completions / starts) * 100) : 0;

  const parseEventMetadata = (raw: string): Record<string, unknown> => {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === "string") {
        const inner = JSON.parse(parsed);
        return typeof inner === "object" && inner !== null ? inner : {};
      }
      return typeof parsed === "object" && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  };

  // Unanswered Search Queries
  const failedSearchEvents = events.filter((e) => e.eventName === "help_search_no_results");
  const queryCounts: Record<string, { count: number; lastSeen: string }> = {};
  failedSearchEvents.forEach((ev) => {
    const meta = parseEventMetadata(ev.metadata);
    const q = String(meta.query || "").trim().toLowerCase();
    if (q) {
      if (!queryCounts[q]) {
        queryCounts[q] = { count: 0, lastSeen: ev.createdAt };
      }
      queryCounts[q].count += 1;
    }
  });

  const knowledgeGaps = Object.entries(queryCounts)
    .map(([query, data]) => ({ query, ...data }))
    .sort((a, b) => b.count - a.count);

  // Role Breakdown
  const roleGroups: Record<string, { starts: number; completions: number; dropoffs: number }> = {};
  events.forEach((ev) => {
    const role = ev.userRole || "viewer";
    if (!roleGroups[role]) {
      roleGroups[role] = { starts: 0, completions: 0, dropoffs: 0 };
    }
    if (ev.eventName === "guide_started") roleGroups[role].starts += 1;
    if (ev.eventName === "guide_completed") roleGroups[role].completions += 1;
    if (ev.eventName === "guide_dismissed") roleGroups[role].dropoffs += 1;
  });

  // Funnel calculations for active guide
  const funnelGuide = guides.find((g) => g.id === selectedFunnelGuideId) || guides[0];
  const funnelStepsData = funnelGuide
    ? funnelGuide.steps.map((step, idx) => {
        const reachedEvents = events.filter((ev) => {
          if (ev.guideId !== funnelGuide.id || ev.eventName !== "step_reached") return false;
          const meta = parseEventMetadata(ev.metadata);
          return meta.stepIndex === idx;
        });

        const droppedEvents = events.filter((ev) => {
          if (ev.guideId !== funnelGuide.id || ev.eventName !== "guide_dismissed") return false;
          const meta = parseEventMetadata(ev.metadata);
          return meta.stepIndex === idx;
        });

        return {
          stepIndex: idx + 1,
          title: step.title,
          selector: step.selector,
          advanceOn: step.advanceOn,
          reachedCount: reachedEvents.length,
          droppedCount: droppedEvents.length,
        };
      })
    : [];

  const guideTotalStarts = funnelGuide
    ? events.filter((ev) => ev.guideId === funnelGuide.id && ev.eventName === "guide_started").length
    : 0;
  const guideTotalCompletions = funnelGuide
    ? events.filter((ev) => ev.guideId === funnelGuide.id && ev.eventName === "guide_completed").length
    : 0;

  return (
    <div className="min-h-screen flex font-sans" style={{ background: "#E9E4E0", color: "#172A39" }}>
      {/* Sidebar: Projects & Apps Management */}
      <aside
        className="w-72 p-6 flex flex-col justify-between border-r shadow-xl z-20 shrink-0"
        style={{ background: "#172A39", borderColor: "#273D50", color: "#E9E4E0" }}
      >
        <div>
          {/* Logo Brand Header */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-lg animate-float"
              style={{ background: "#FC563C", boxShadow: "0 8px 20px rgba(252, 86, 60, 0.35)" }}
            >
              K
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight leading-none" style={{ color: "#E9E4E0" }}>
                Khombisa
              </h1>
              <p className="text-[10px] font-semibold tracking-wider uppercase mt-1" style={{ color: "#6E7575" }}>
                Digital Adoption Platform
              </p>
            </div>
          </div>

          {/* Quick Demo Launch Link */}
          <div className="mb-6">
            <Link
              href="/demo"
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition shadow-sm"
              style={{ background: "rgba(252, 86, 60, 0.12)", border: "1px solid rgba(252, 86, 60, 0.3)", color: "#FC563C" }}
            >
              <span>Open Demo App</span>
              <span className="text-[10px] uppercase font-mono tracking-wider">Preview</span>
            </Link>
          </div>

          {/* Connected Applications List */}
          <div className="mb-6">
            <h2 className="text-[11px] uppercase font-bold tracking-wider mb-2.5" style={{ color: "#6E7575" }}>
              Connected Applications ({projects.length})
            </h2>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {projects.map((p) => {
                const isSelected = selectedProject?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProject(p);
                      resetGuideForm();
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center justify-between ${
                      isSelected
                        ? "shadow-md"
                        : "hover:bg-slate-800/60"
                    }`}
                    style={{
                      background: isSelected ? "#FC563C" : "transparent",
                      color: isSelected ? "#FFFFFF" : "#E9E4E0",
                      border: isSelected ? "none" : "1px solid rgba(110, 117, 117, 0.2)",
                    }}
                  >
                    <div>
                      <div className="font-bold text-sm tracking-tight">{p.name}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">
                        {p._count?.guides ?? 0} guides · {p._count?.events ?? 0} events
                      </div>
                    </div>
                  </button>
                );
              })}
              {projects.length === 0 && (
                <p className="text-xs py-2" style={{ color: "#6E7575" }}>
                  No applications registered yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Create Application Form */}
        <form
          onSubmit={handleCreateProject}
          className="pt-4 border-t space-y-2.5"
          style={{ borderColor: "#273D50" }}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "#6E7575" }}>
            Register New App
          </p>
          <input
            type="text"
            placeholder="App Name (e.g. Acme CRM)"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg outline-none font-medium"
            style={{
              background: "#1F3547",
              border: "1px solid #273D50",
              color: "#E9E4E0",
            }}
            required
          />
          <input
            type="text"
            placeholder="Allowed Domain (e.g. * or acme.com)"
            value={newProjectDomains}
            onChange={(e) => setNewProjectDomains(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg outline-none font-medium"
            style={{
              background: "#1F3547",
              border: "1px solid #273D50",
              color: "#E9E4E0",
            }}
          />
          <button
            type="submit"
            className="w-full text-xs font-bold py-2 rounded-lg shadow-sm transition hover:opacity-95"
            style={{
              background: "#FC563C",
              color: "#FFFFFF",
              boxShadow: "0 4px 12px rgba(252, 86, 60, 0.3)",
            }}
          >
            + Register Application
          </button>
        </form>
      </aside>

      {/* Main Administrative Workspace */}
      <main className="flex-1 p-8 md:p-10 max-w-6xl overflow-y-auto">
        {!selectedProject ? (
          <div
            className="p-12 rounded-2xl border text-center shadow-sm animate-reveal"
            style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
          >
            <h2 className="text-2xl font-black mb-2" style={{ color: "#172A39" }}>
              Welcome to Project Khombisa
            </h2>
            <p className="text-sm max-w-md mx-auto leading-relaxed" style={{ color: "#3E4D59" }}>
              Select or register an application in the left panel to configure interactive walkthroughs, beacons, and monitor user struggle analytics.
            </p>
          </div>
        ) : (
          <>
            {/* Top Workspace Header */}
            <header className="flex flex-wrap items-center justify-between mb-8 pb-5 border-b gap-4" style={{ borderColor: "rgba(23, 42, 57, 0.12)" }}>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-3xl font-black tracking-tight" style={{ color: "#172A39" }}>
                    {selectedProject.name}
                  </h2>
                  <span
                    className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{ background: "#172A39", color: "#E9E4E0" }}
                  >
                    Active Suite
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1.5">
                  <span
                    className="text-xs font-mono px-2 py-0.5 rounded border"
                    style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.12)", color: "#172A39" }}
                  >
                    Key: {selectedProject.projectKey}
                  </span>
                  <span className="text-xs font-medium" style={{ color: "#3E4D59" }}>
                    Domain: {selectedProject.allowedDomains}
                  </span>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div
                className="flex gap-1.5 p-1 rounded-xl border"
                style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 2px 8px rgba(23, 42, 57, 0.03)" }}
              >
                {(["guides", "analytics", "resources", "install"] as const).map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all duration-200 ${
                        isActive ? "shadow-sm" : "hover:opacity-80"
                      }`}
                      style={{
                        background: isActive ? "#FC563C" : "transparent",
                        color: isActive ? "#FFFFFF" : "#172A39",
                      }}
                    >
                      {tab === "resources" ? "Docs & Resources" : tab}
                    </button>
                  );
                })}
              </div>
            </header>

            {/* TAB 1: GUIDES & WALKTHROUGHS MANAGEMENT */}
            {activeTab === "guides" && (
              <div className="space-y-8 animate-reveal">
                {/* List of Configured Guides */}
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                        Configured Walkthroughs ({guides.length})
                      </h3>
                      <p className="text-xs mt-0.5" style={{ color: "#3E4D59" }}>
                        Manage interactive walkthroughs and contextual tours deployed to your users.
                      </p>
                    </div>
                    {editingGuideId && (
                      <button
                        onClick={resetGuideForm}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition"
                        style={{ background: "#E9E4E0", color: "#172A39" }}
                      >
                        Cancel Editing
                      </button>
                    )}
                  </div>

                  {guides.length === 0 ? (
                    <p className="text-xs py-8 text-center" style={{ color: "#3E4D59" }}>
                      No guides configured yet. Build your first interactive journey using the builder below.
                    </p>
                  ) : (
                    <div className="space-y-3.5">
                      {guides.map((g) => (
                        <div
                          key={g.id}
                          className="p-5 rounded-xl border transition-all flex flex-wrap justify-between items-start gap-4 hover:-translate-y-0.5"
                          style={{
                            background: "#F7F5F3",
                            borderColor: "rgba(23, 42, 57, 0.08)",
                            boxShadow: "0 2px 8px rgba(23, 42, 57, 0.04)",
                          }}
                        >
                          <div className="flex-1 min-w-[280px]">
                            <div className="flex items-center gap-2.5">
                              <span className="font-black text-sm" style={{ color: "#172A39" }}>
                                {g.title}
                              </span>
                              <span
                                className="text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase"
                                style={{
                                  background: g.isPublished ? "rgba(4, 120, 87, 0.12)" : "#E9E4E0",
                                  color: g.isPublished ? "#047857" : "#3E4D59",
                                }}
                              >
                                {g.isPublished ? "Live" : "Draft"}
                              </span>
                              {g.autoStartNewUsers && (
                                <span
                                  className="text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                                  style={{ background: "rgba(252, 86, 60, 0.15)", color: "#FC563C" }}
                                >
                                  Auto-Onboarding
                                </span>
                              )}
                            </div>

                            <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "#3E4D59" }}>
                              {g.description || "No description provided."}
                            </p>

                            <div className="flex items-center gap-3 mt-3 text-[11px]" style={{ color: "#172A39" }}>
                              <span><strong>Roles:</strong> {g.targetRoles}</span>
                              <span style={{ color: "#3E4D59" }}>•</span>
                              <span>
                                <strong>Route:</strong>{" "}
                                <code className="px-1.5 py-0.5 rounded font-mono text-[10px]" style={{ background: "#E9E4E0" }}>
                                  {g.urlPattern || "*"}
                                </code>
                              </span>
                              <span style={{ color: "#3E4D59" }}>•</span>
                              <span><strong>Steps:</strong> {g.steps.length}</span>
                            </div>
                          </div>

                          {/* Action Controls */}
                          <div className="flex items-center gap-2 text-xs">
                            <button
                              onClick={() => handleTogglePublish(g)}
                              className="px-3 py-1.5 rounded-lg font-bold border transition"
                              style={{
                                background: g.isPublished ? "#FFFFFF" : "#FC563C",
                                color: g.isPublished ? "#172A39" : "#FFFFFF",
                                borderColor: g.isPublished ? "rgba(23, 42, 57, 0.15)" : "transparent",
                              }}
                            >
                              {g.isPublished ? "Unpublish" : "Publish Live"}
                            </button>
                            <button
                              onClick={() => startEditGuide(g)}
                              className="px-3 py-1.5 rounded-lg font-bold transition"
                              style={{ background: "#172A39", color: "#E9E4E0" }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteGuide(g.id)}
                              className="px-2.5 py-1.5 rounded-lg font-bold transition hover:bg-rose-100"
                              style={{ color: "#e11d48" }}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Guide Editor Form */}
                <form
                  onSubmit={handleSaveGuide}
                  className="p-6 md:p-8 rounded-2xl border shadow-sm space-y-5"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                        {editingGuideId ? "Edit Walkthrough Guide" : "Create New Interactive Walkthrough"}
                      </h3>
                      <p className="text-xs mt-0.5" style={{ color: "#3E4D59" }}>
                        Configure CSS selectors, advancement triggers, and targeted user roles.
                      </p>
                    </div>
                    {editingGuideId && (
                      <span
                        className="text-[11px] font-black uppercase px-2.5 py-1 rounded"
                        style={{ background: "#FC563C", color: "#FFFFFF" }}
                      >
                        Editing Mode
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                        Guide Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Exporting Billing Reports"
                        value={guideTitle}
                        onChange={(e) => setGuideTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none transition"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.12)",
                          color: "#172A39",
                        }}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                        Target Roles (comma-separated or &apos;all&apos;)
                      </label>
                      <input
                        type="text"
                        placeholder="all or admin, manager"
                        value={targetRoles}
                        onChange={(e) => setTargetRoles(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none transition"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.12)",
                          color: "#172A39",
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                        Summary Description
                      </label>
                      <input
                        type="text"
                        placeholder="Brief summary of what this guide shows..."
                        value={guideDesc}
                        onChange={(e) => setGuideDesc(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none transition"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.12)",
                          color: "#172A39",
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                        URL Route Pattern
                      </label>
                      <input
                        type="text"
                        placeholder="* or /demo* or /billing"
                        value={urlPattern}
                        onChange={(e) => setUrlPattern(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none font-mono transition"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.12)",
                          color: "#172A39",
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold" style={{ color: "#172A39" }}>
                      <input
                        type="checkbox"
                        checked={autoStart}
                        onChange={(e) => setAutoStart(e.target.checked)}
                        className="rounded cursor-pointer"
                        style={{ accentColor: "#FC563C" }}
                      />
                      <span>Auto-start on first login for new users (Checklist Journey)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold" style={{ color: "#172A39" }}>
                      <input
                        type="checkbox"
                        checked={isPublished}
                        onChange={(e) => setIsPublished(e.target.checked)}
                        className="rounded cursor-pointer"
                        style={{ accentColor: "#FC563C" }}
                      />
                      <span>Published & Live for end users</span>
                    </label>
                  </div>

                  {/* Step Editor */}
                  <div className="pt-6 border-t space-y-3" style={{ borderColor: "rgba(23, 42, 57, 0.1)" }}>
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-black uppercase tracking-wider" style={{ color: "#3E4D59" }}>
                        Interactive Steps ({steps.length})
                      </h4>
                      <button
                        type="button"
                        onClick={() =>
                          setSteps([...steps, { selector: "", title: "", content: "", advanceOn: "next_button" }])
                        }
                        className="text-xs font-bold flex items-center gap-1 transition hover:opacity-80"
                        style={{ color: "#FC563C" }}
                      >
                        + Add Step
                      </button>
                    </div>

                    {steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl space-y-3 relative"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.08)",
                        }}
                      >
                        <div className="flex justify-between items-center">
                          <span
                            className="text-[11px] font-black uppercase px-2 py-0.5 rounded"
                            style={{ background: "#172A39", color: "#E9E4E0" }}
                          >
                            Step {idx + 1}
                          </span>
                          {steps.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setSteps(steps.filter((_, i) => i !== idx))}
                              className="text-xs font-bold text-rose-500 hover:text-rose-700"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <input
                            type="text"
                            placeholder="Selector (e.g. [data-testid='...'])"
                            value={step.selector}
                            onChange={(e) => {
                              const next = [...steps];
                              next[idx].selector = e.target.value;
                              setSteps(next);
                            }}
                            className="px-3 py-2 text-xs rounded-lg font-mono outline-none"
                            style={{
                              background: "#FFFFFF",
                              border: "1px solid rgba(23, 42, 57, 0.12)",
                              color: "#172A39",
                            }}
                            required
                          />
                          <input
                            type="text"
                            placeholder="Step Title"
                            value={step.title}
                            onChange={(e) => {
                              const next = [...steps];
                              next[idx].title = e.target.value;
                              setSteps(next);
                            }}
                            className="px-3 py-2 text-xs rounded-lg outline-none"
                            style={{
                              background: "#FFFFFF",
                              border: "1px solid rgba(23, 42, 57, 0.12)",
                              color: "#172A39",
                            }}
                            required
                          />
                          <select
                            value={step.advanceOn || "next_button"}
                            onChange={(e) => {
                              const next = [...steps];
                              next[idx].advanceOn = e.target.value;
                              setSteps(next);
                            }}
                            className="px-3 py-2 text-xs rounded-lg outline-none font-medium"
                            style={{
                              background: "#FFFFFF",
                              border: "1px solid rgba(23, 42, 57, 0.12)",
                              color: "#172A39",
                            }}
                          >
                            <option value="next_button">Trigger: Next Button Click</option>
                            <option value="click">Trigger: User Clicks Element</option>
                            <option value="input">Trigger: User Inputs Text</option>
                          </select>
                        </div>

                        <textarea
                          placeholder="Contextual guidance shown to the user on this step..."
                          value={step.content}
                          onChange={(e) => {
                            const next = [...steps];
                            next[idx].content = e.target.value;
                            setSteps(next);
                          }}
                          className="w-full px-3 py-2 text-xs rounded-lg outline-none"
                          style={{
                            background: "#FFFFFF",
                            border: "1px solid rgba(23, 42, 57, 0.12)",
                            color: "#172A39",
                          }}
                          rows={2}
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 pt-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
                      style={{
                        background: "#FC563C",
                        color: "#FFFFFF",
                        boxShadow: "0 6px 16px rgba(252, 86, 60, 0.35)",
                      }}
                    >
                      {editingGuideId ? "Update & Save Changes" : "Create & Deploy Guide"}
                    </button>
                    {editingGuideId && (
                      <button
                        type="button"
                        onClick={resetGuideForm}
                        className="px-4 py-2.5 rounded-xl font-bold text-xs transition"
                        style={{ background: "#E9E4E0", color: "#172A39" }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: ADOPTION, STRUGGLE & CSAT ANALYTICS */}
            {activeTab === "analytics" && (
              <div className="space-y-8 animate-reveal">
                {/* 1. High-Level KPI Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {[
                    { title: "Total Starts", value: starts, sub: "Across all active roles", color: "#172A39" },
                    { title: "Completions", value: completions, sub: `${completionRate}% Completion Rate`, color: "#047857" },
                    {
                      title: "Drop-offs",
                      value: dropoffs,
                      sub: `${starts > 0 ? Math.round((dropoffs / starts) * 100) : 0}% Abandonment`,
                      color: "#172A39",
                    },
                    {
                      title: "User CSAT Score",
                      value: `${csatData.score}%`,
                      sub: `${csatData.positive} Positive · ${csatData.negative} Negative (${csatData.total} ratings)`,
                      color: "#FC563C",
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.title}
                      className="p-6 rounded-2xl border shadow-sm transition hover:-translate-y-1"
                      style={{
                        background: "#FFFFFF",
                        borderColor: "rgba(23, 42, 57, 0.08)",
                        boxShadow: "0 4px 14px rgba(23, 42, 57, 0.04)",
                      }}
                    >
                      <div className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: "#3E4D59" }}>
                        {kpi.title}
                      </div>
                      <div className="text-3xl font-black mt-1" style={{ color: kpi.color }}>
                        {kpi.value}
                      </div>
                      <div className="text-[11px] font-semibold mt-1" style={{ color: "#3E4D59" }}>
                        {kpi.sub}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 2. Step-by-Step Drop-off Funnel Visualizer */}
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <div className="flex flex-wrap justify-between items-center mb-6 gap-3">
                    <div>
                      <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                        Step-by-Step Funnel & Friction Visualizer
                      </h3>
                      <p className="text-xs mt-0.5" style={{ color: "#3E4D59" }}>
                        Conversion and drop-off analysis by step.
                      </p>
                    </div>

                    {guides.length > 0 && (
                      <div className="flex items-center gap-2 text-xs">
                        <label className="font-bold" style={{ color: "#3E4D59" }}>Guide:</label>
                        <select
                          value={selectedFunnelGuideId}
                          onChange={(e) => setSelectedFunnelGuideId(e.target.value)}
                          className="px-3 py-1.5 rounded-lg font-bold outline-none"
                          style={{
                            background: "#F7F5F3",
                            border: "1px solid rgba(23, 42, 57, 0.12)",
                            color: "#172A39",
                          }}
                        >
                          {guides.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.title} ({g.steps.length} steps)
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {funnelStepsData.length === 0 ? (
                    <p className="text-xs text-center py-8" style={{ color: "#3E4D59" }}>
                      No steps found for this guide.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {funnelStepsData.map((s, idx) => {
                        const previousCount = idx === 0 ? guideTotalStarts : funnelStepsData[idx - 1].reachedCount;
                        const retentionPct = previousCount > 0 ? Math.round((s.reachedCount / previousCount) * 100) : 100;
                        const isHighFriction = s.droppedCount > 0 || (idx > 0 && retentionPct < 70);

                        return (
                          <div
                            key={idx}
                            className="p-4 rounded-xl border transition-all"
                            style={{
                              background: isHighFriction ? "rgba(252, 86, 60, 0.05)" : "#F7F5F3",
                              borderColor: isHighFriction ? "rgba(252, 86, 60, 0.3)" : "rgba(23, 42, 57, 0.08)",
                            }}
                          >
                            <div className="flex justify-between items-center mb-2.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-5 h-5 rounded-full text-white text-[10px] font-black flex items-center justify-center"
                                  style={{ background: "#172A39" }}
                                >
                                  {s.stepIndex}
                                </span>
                                <span className="font-bold text-xs" style={{ color: "#172A39" }}>
                                  {s.title}
                                </span>
                                <span
                                  className="text-[10px] font-mono px-2 py-0.5 rounded border"
                                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.1)", color: "#3E4D59" }}
                                >
                                  {s.selector}
                                </span>
                                {s.advanceOn === "click" && (
                                  <span
                                    className="text-[10px] font-bold px-2 py-0.5 rounded"
                                    style={{ background: "rgba(252, 86, 60, 0.15)", color: "#FC563C" }}
                                  >
                                    Trigger: On Click
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-3 text-xs">
                                <span className="font-bold" style={{ color: "#172A39" }}>
                                  {s.reachedCount} reached
                                </span>
                                {s.droppedCount > 0 && (
                                  <span className="font-bold" style={{ color: "#FC563C" }}>
                                    {s.droppedCount} abandoned
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ background: "#E9E4E0" }}>
                              <div
                                className="h-full rounded-full transition-all duration-700"
                                style={{
                                  width: `${Math.max(8, Math.min(100, retentionPct))}%`,
                                  background: isHighFriction ? "#FC563C" : "#172A39",
                                }}
                              />
                            </div>

                            {isHighFriction && (
                              <div
                                className="mt-2.5 text-[11px] flex items-center gap-1.5 font-bold"
                                style={{ color: "#FC563C" }}
                              >
                                <span>Friction Alert:</span>
                                <span className="font-medium" style={{ color: "#172A39" }}>
                                  Elevated abandonment detected at this step.
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <div
                        className="p-4 rounded-xl border flex justify-between items-center"
                        style={{ background: "rgba(4, 120, 87, 0.1)", borderColor: "rgba(4, 120, 87, 0.3)" }}
                      >
                        <span className="font-bold text-xs" style={{ color: "#047857" }}>
                          Walkthrough Completed
                        </span>
                        <span className="text-xs font-black" style={{ color: "#047857" }}>
                          {guideTotalCompletions} users finished ({guideTotalStarts > 0 ? Math.round((guideTotalCompletions / guideTotalStarts) * 100) : 0}%)
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. User Sentiment & End-of-Tour Feedback Log */}
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <div className="mb-4">
                    <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                      User Sentiment & Feedback ({feedbacks.length})
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: "#3E4D59" }}>
                      Direct feedback and ratings captured upon guide completion.
                    </p>
                  </div>

                  {feedbacks.length === 0 ? (
                    <p className="text-xs py-6 text-center" style={{ color: "#3E4D59" }}>
                      No feedback entries recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y text-xs" style={{ borderColor: "rgba(23, 42, 57, 0.08)" }}>
                      {feedbacks.map((f) => (
                        <div key={f.id} className="py-3 flex justify-between items-start gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                                style={{
                                  background: f.rating === "positive" ? "rgba(4, 120, 87, 0.12)" : "rgba(252, 86, 60, 0.15)",
                                  color: f.rating === "positive" ? "#047857" : "#FC563C",
                                }}
                              >
                                {f.rating}
                              </span>
                              <span className="font-bold" style={{ color: "#172A39" }}>
                                {f.guide?.title || "Walkthrough"}
                              </span>
                              <span className="text-[10px] capitalize font-medium" style={{ color: "#3E4D59" }}>
                                ({f.userRole})
                              </span>
                            </div>
                            {f.comment && (
                              <p className="text-xs mt-1 italic" style={{ color: "#172A39" }}>
                                &ldquo;{f.comment}&rdquo;
                              </p>
                            )}
                          </div>
                          <span className="text-[10px] font-mono" style={{ color: "#3E4D59" }}>
                            {new Date(f.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. Knowledge Gaps (0-Result Search Queries) */}
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <div className="mb-4">
                    <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                      Knowledge Gaps (Zero-Result Searches)
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: "#3E4D59" }}>
                      Questions users searched for in-app that had zero matching guides or resources.
                    </p>
                  </div>

                  {knowledgeGaps.length === 0 ? (
                    <p className="text-xs py-4 text-center" style={{ color: "#3E4D59" }}>
                      No unanswered search queries recorded yet.
                    </p>
                  ) : (
                    <div className="divide-y text-xs" style={{ borderColor: "rgba(23, 42, 57, 0.08)" }}>
                      {knowledgeGaps.map((item, idx) => (
                        <div key={idx} className="py-3 flex justify-between items-center">
                          <div>
                            <span
                              className="font-bold font-mono px-2 py-1 rounded border"
                              style={{ background: "#F7F5F3", borderColor: "rgba(23, 42, 57, 0.12)", color: "#172A39" }}
                            >
                              &ldquo;{item.query}&rdquo;
                            </span>
                            <span className="ml-2 text-xs" style={{ color: "#3E4D59" }}>
                              Searched {item.count} times
                            </span>
                          </div>
                          <button
                            onClick={() => {
                              setGuideTitle(`How to ${item.query}`);
                              setActiveTab("guides");
                            }}
                            className="font-bold px-3 py-1.5 rounded-lg text-xs transition"
                            style={{ background: "rgba(252, 86, 60, 0.12)", color: "#FC563C" }}
                          >
                            + Create Guide for this
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 5. Role-Based Adoption Breakdown */}
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <h3 className="font-black text-base mb-3" style={{ color: "#172A39" }}>
                    Role-Based Adoption Breakdown
                  </h3>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b font-bold" style={{ borderColor: "rgba(23, 42, 57, 0.12)", color: "#3E4D59" }}>
                        <th className="py-2.5">User Role</th>
                        <th className="py-2.5">Starts</th>
                        <th className="py-2.5">Completions</th>
                        <th className="py-2.5">Drop-offs</th>
                        <th className="py-2.5">Completion Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(roleGroups).map(([role, stats]) => {
                        const rate = stats.starts > 0 ? Math.round((stats.completions / stats.starts) * 100) : 0;
                        return (
                          <tr key={role} className="border-b" style={{ borderColor: "rgba(23, 42, 57, 0.06)" }}>
                            <td className="py-3 font-bold capitalize" style={{ color: "#172A39" }}>
                              {role}
                            </td>
                            <td className="py-3">{stats.starts}</td>
                            <td className="py-3 font-bold" style={{ color: "#FC563C" }}>
                              {stats.completions}
                            </td>
                            <td className="py-3" style={{ color: "#3E4D59" }}>
                              {stats.dropoffs}
                            </td>
                            <td className="py-3">
                              <span
                                className="font-extrabold px-2 py-0.5 rounded"
                                style={{ background: "#F7F5F3", color: "#172A39" }}
                              >
                                {rate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {Object.keys(roleGroups).length === 0 && (
                        <tr>
                          <td colSpan={5} className="py-6 text-center" style={{ color: "#3E4D59" }}>
                            No role telemetry recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* 6. Live Telemetry Stream */}
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                      Live Telemetry Stream
                    </h3>
                    <button
                      onClick={() => loadProjectData(selectedProject)}
                      className="text-xs font-bold transition hover:opacity-80"
                      style={{ color: "#FC563C" }}
                    >
                      Refresh Stream
                    </button>
                  </div>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b font-bold" style={{ borderColor: "rgba(23, 42, 57, 0.12)", color: "#3E4D59" }}>
                        <th className="py-2.5">Event</th>
                        <th className="py-2.5">User / Role</th>
                        <th className="py-2.5">Details</th>
                        <th className="py-2.5">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.map((ev) => (
                        <tr key={ev.id} className="border-b" style={{ borderColor: "rgba(23, 42, 57, 0.06)" }}>
                          <td className="py-2.5 font-mono font-bold" style={{ color: "#FC563C" }}>
                            {ev.eventName}
                          </td>
                          <td className="py-2.5">
                            <span className="font-bold" style={{ color: "#172A39" }}>
                              {ev.externalUserId}
                            </span>{" "}
                            <span style={{ color: "#3E4D59" }}>({ev.userRole})</span>
                          </td>
                          <td className="py-2.5 font-mono max-w-xs truncate" style={{ color: "#3E4D59" }}>
                            {ev.metadata}
                          </td>
                          <td className="py-2.5 font-mono text-[10px]" style={{ color: "#3E4D59" }}>
                            {new Date(ev.createdAt).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                      {events.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-6 text-center" style={{ color: "#3E4D59" }}>
                            No adoption events recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: RESOURCE CENTER & KNOWLEDGE DOCS */}
            {activeTab === "resources" && (
              <div className="space-y-8 animate-reveal">
                <div
                  className="p-6 md:p-8 rounded-2xl border shadow-sm"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <h3 className="font-black text-base mb-1" style={{ color: "#172A39" }}>
                    Knowledge & Support Links ({resources.length})
                  </h3>
                  <p className="text-xs mb-6" style={{ color: "#3E4D59" }}>
                    External documentation, tutorial videos, and support resources displayed in the user&apos;s guidance dock.
                  </p>

                  {resources.length === 0 ? (
                    <p className="text-xs py-8 text-center" style={{ color: "#3E4D59" }}>
                      No resources added yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {resources.map((r) => (
                        <div
                          key={r.id}
                          className="p-4 rounded-xl border flex flex-wrap justify-between items-center gap-3"
                          style={{
                            background: "#F7F5F3",
                            borderColor: "rgba(23, 42, 57, 0.08)",
                          }}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded"
                                style={{ background: "#172A39", color: "#E9E4E0" }}
                              >
                                {r.category}
                              </span>
                              <span className="font-black text-xs" style={{ color: "#172A39" }}>
                                {r.title}
                              </span>
                            </div>
                            <div className="text-xs mt-1 leading-relaxed" style={{ color: "#3E4D59" }}>
                              {r.description || r.url}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <a
                              href={r.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold hover:underline"
                              style={{ color: "#FC563C" }}
                            >
                              Visit
                            </a>
                            <button
                              onClick={() => handleDeleteResource(r.id)}
                              className="text-xs font-bold text-rose-500 hover:text-rose-700"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Add Resource Form */}
                <form
                  onSubmit={handleCreateResource}
                  className="p-6 md:p-8 rounded-2xl border shadow-sm space-y-4"
                  style={{ background: "#FFFFFF", borderColor: "rgba(23, 42, 57, 0.08)", boxShadow: "0 4px 16px rgba(23, 42, 57, 0.04)" }}
                >
                  <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                    Add Documentation or Support Resource
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                        Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Getting Started Video Walkthrough"
                        value={resTitle}
                        onChange={(e) => setResTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.12)",
                          color: "#172A39",
                        }}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                        Category
                      </label>
                      <select
                        value={resCategory}
                        onChange={(e) => setResCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none font-medium"
                        style={{
                          background: "#F7F5F3",
                          border: "1px solid rgba(23, 42, 57, 0.12)",
                          color: "#172A39",
                        }}
                      >
                        <option value="documentation">Documentation Article</option>
                        <option value="video">Video Walkthrough</option>
                        <option value="support">Help Desk / Support</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                      Target URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://docs.example.com/guide"
                      value={resUrl}
                      onChange={(e) => setResUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none font-mono"
                      style={{
                        background: "#F7F5F3",
                        border: "1px solid rgba(23, 42, 57, 0.12)",
                        color: "#172A39",
                      }}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1" style={{ color: "#172A39" }}>
                      Summary Description
                    </label>
                    <input
                      type="text"
                      placeholder="Brief description for in-app users..."
                      value={resDesc}
                      onChange={(e) => setResDesc(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl outline-none"
                      style={{
                        background: "#F7F5F3",
                        border: "1px solid rgba(23, 42, 57, 0.12)",
                        color: "#172A39",
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all duration-200 transform hover:-translate-y-0.5"
                    style={{
                      background: "#FC563C",
                      color: "#FFFFFF",
                      boxShadow: "0 4px 14px rgba(252, 86, 60, 0.3)",
                    }}
                  >
                    + Add Resource Link
                  </button>
                </form>
              </div>
            )}

            {/* TAB 4: PRODUCTION INSTALLATION SNIPPET */}
            {activeTab === "install" && (
              <div
                className="p-6 md:p-8 rounded-2xl border shadow-sm space-y-4 animate-reveal"
                style={{ background: "#FFFFFF", borderColor: "rgba(110, 117, 117, 0.2)" }}
              >
                <h3 className="font-black text-base" style={{ color: "#172A39" }}>
                  Embed Project Khombisa into Any Web App
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "#6E7575" }}>
                  Add this snippet right before the closing <code>&lt;/body&gt;</code> tag of your web application. It asynchronously loads the self-contained Khombisa runtime:
                </p>
                <pre
                  className="p-5 rounded-xl text-xs overflow-x-auto font-mono leading-relaxed"
                  style={{ background: "#172A39", color: "#E9E4E0", border: "1px solid #273D50" }}
                >
{`<script src="http://localhost:3000/khombisa.js"></script>
<script>
  window.addEventListener("khombisa:ready", () => {
    window.Khombisa.init({
      projectKey: "${selectedProject.projectKey}",
      apiBaseUrl: "http://localhost:3000",
      user: {
        id: "USER_ID_HERE",
        role: "admin", // Pass 'admin', 'manager', 'viewer', etc.
        isNewUser: true
      }
    });
  });
</script>`}
                </pre>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
