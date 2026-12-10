"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  INITIAL_LEAVE_BALANCES,
  INITIAL_LEAVE_REQUESTS,
  KHOMBISA_GUIDES,
  normalizeRoute,
  type KhombisaGuide,
  type KhombisaLocale,
  type LeaveBalance,
  type LeaveRequest,
  type UserRole,
} from "@/lib/demo-data";

export interface ActiveTourState {
  guideId: string;
  stepIndex: number;
}

export type GuideRating = "up" | "down";

interface NewLeavePayload {
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
}

interface KhombisaContextValue {
  role: UserRole;
  switchRole: (nextRole: UserRole) => void;
  locale: KhombisaLocale;
  setLocale: (nextLocale: KhombisaLocale) => void;
  welcomeOpenForRole: UserRole | null;
  dismissWelcome: () => void;
  reopenWelcome: () => void;
  activeTour: ActiveTourState | null;
  startGuide: (guideId: string) => void;
  setTourStep: (stepIndex: number) => void;
  skipTour: () => void;
  completeTour: () => void;
  getNextIncompleteGuide: (fromGuideId: string) => KhombisaGuide | null;
  advanceToNextGuide: (fromGuideId?: string) => void;
  completedGuideIds: string[];
  celebratingGuideId: string | null;
  dismissCelebration: () => void;
  guideRatings: Record<string, GuideRating>;
  rateGuide: (guideId: string, rating: GuideRating) => void;
  guides: KhombisaGuide[];
  helpOpen: boolean;
  setHelpOpen: (open: boolean) => void;
  checklistOpen: boolean;
  setChecklistOpen: (open: boolean) => void;
  balances: LeaveBalance[];
  leaveRequests: LeaveRequest[];
  submitLeaveRequest: (payload: NewLeavePayload) => LeaveRequest;
  updateLeaveStatus: (id: string, status: "Approved" | "Declined") => void;
  lastToast: string | null;
  clearToast: () => void;
}

const KhombisaContext = createContext<KhombisaContextValue | null>(null);

export function KhombisaProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const rawPathname = usePathname();
  const pathname = normalizeRoute(rawPathname);

  const [role, setRole] = useState<UserRole>("employee");
  const [locale, setLocale] = useState<KhombisaLocale>("en");
  const [seenWelcomeRoles, setSeenWelcomeRoles] = useState<Record<UserRole, boolean>>({
    employee: false,
    manager: false,
  });
  const [welcomeOpenForRole, setWelcomeOpenForRole] = useState<UserRole | null>("employee");

  const [activeTour, setActiveTour] = useState<ActiveTourState | null>(null);
  const [completedGuideIds, setCompletedGuideIds] = useState<string[]>([]);
  const [celebratingGuideId, setCelebratingGuideId] = useState<string | null>(null);
  const [guideRatings, setGuideRatings] = useState<Record<string, GuideRating>>({});

  const [helpOpen, setHelpOpen] = useState(false);
  const [checklistOpen, setChecklistOpen] = useState(false);

  const [balances, setBalances] = useState<LeaveBalance[]>(INITIAL_LEAVE_BALANCES);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [lastToast, setLastToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setLastToast(msg);
  }, []);

  const clearToast = useCallback(() => {
    setLastToast(null);
  }, []);

  const dismissCelebration = useCallback(() => {
    setCelebratingGuideId(null);
  }, []);

  const rateGuide = useCallback((guideId: string, rating: GuideRating) => {
    setGuideRatings((prev) => ({ ...prev, [guideId]: rating }));
  }, []);

  const switchRole = useCallback(
    (nextRole: UserRole) => {
      if (nextRole === role) return;
      setActiveTour(null);
      setCelebratingGuideId(null);
      setHelpOpen(false);
      setChecklistOpen(false);
      setRole(nextRole);

      if (nextRole === "employee" && pathname === "/analytics") {
        router.push("/");
      }

      if (!seenWelcomeRoles[nextRole]) {
        setWelcomeOpenForRole(nextRole);
      }
    },
    [role, pathname, router, seenWelcomeRoles]
  );

  const dismissWelcome = useCallback(() => {
    if (welcomeOpenForRole) {
      setSeenWelcomeRoles((prev) => ({ ...prev, [welcomeOpenForRole]: true }));
    }
    setWelcomeOpenForRole(null);
  }, [welcomeOpenForRole]);

  const reopenWelcome = useCallback(() => {
    setActiveTour(null);
    setCelebratingGuideId(null);
    setHelpOpen(false);
    setChecklistOpen(false);
    setWelcomeOpenForRole(role);
  }, [role]);

  const startGuide = useCallback(
    (guideId: string) => {
      const guide = KHOMBISA_GUIDES.find((g) => g.id === guideId);
      if (!guide || guide.steps.length === 0) return;

      setSeenWelcomeRoles((prev) => ({ ...prev, [role]: true }));
      setWelcomeOpenForRole(null);
      setCelebratingGuideId(null);
      setHelpOpen(false);
      setChecklistOpen(false);

      if (guide.recommendedRole === "manager" && role !== "manager") {
        setRole("manager");
        setSeenWelcomeRoles((prev) => ({ ...prev, manager: true }));
      } else if (guide.recommendedRole === "employee" && role !== "employee") {
        setRole("employee");
        setSeenWelcomeRoles((prev) => ({ ...prev, employee: true }));
      }

      const firstRoute = guide.steps[0].route;
      setActiveTour({ guideId, stepIndex: 0 });
      if (pathname !== firstRoute) {
        router.push(firstRoute);
      }
    },
    [pathname, role, router]
  );

  const setTourStep = useCallback(
    (stepIndex: number) => {
      if (!activeTour) return;
      const guide = KHOMBISA_GUIDES.find((g) => g.id === activeTour.guideId);
      if (!guide) return;
      const clamped = Math.max(0, Math.min(stepIndex, guide.steps.length - 1));
      const targetRoute = guide.steps[clamped].route;
      setActiveTour({ guideId: activeTour.guideId, stepIndex: clamped });
      if (pathname !== targetRoute) {
        router.push(targetRoute);
      }
    },
    [activeTour, pathname, router]
  );

  const skipTour = useCallback(() => {
    setActiveTour(null);
  }, []);

  const completeTour = useCallback(() => {
    if (activeTour) {
      const finishedGuideId = activeTour.guideId;
      setCompletedGuideIds((ids) =>
        ids.includes(finishedGuideId) ? ids : [...ids, finishedGuideId]
      );
      setCelebratingGuideId(finishedGuideId);
    }
    setActiveTour(null);
  }, [activeTour]);

  const getNextIncompleteGuide = useCallback(
    (fromGuideId: string): KhombisaGuide | null => {
      const roleGuides = KHOMBISA_GUIDES.filter(
        (g) => g.recommendedRole === role
      );
      if (roleGuides.length <= 1) return null;

      const currentIdx = roleGuides.findIndex((g) => g.id === fromGuideId);
      const startOffset = currentIdx >= 0 ? currentIdx + 1 : 0;

      for (let i = 0; i < roleGuides.length; i++) {
        const candidate = roleGuides[(startOffset + i) % roleGuides.length];
        if (
          candidate.id !== fromGuideId &&
          !completedGuideIds.includes(candidate.id)
        ) {
          return candidate;
        }
      }
      return null;
    },
    [role, completedGuideIds]
  );

  const advanceToNextGuide = useCallback(
    (fromGuideId?: string) => {
      const sourceId = fromGuideId ?? activeTour?.guideId ?? celebratingGuideId;
      if (!sourceId) return;

      const nextGuide = getNextIncompleteGuide(sourceId);

      setCompletedGuideIds((ids) =>
        ids.includes(sourceId) ? ids : [...ids, sourceId]
      );
      setCelebratingGuideId(null);
      setHelpOpen(false);
      setChecklistOpen(false);

      if (!nextGuide) {
        setActiveTour(null);
        setCelebratingGuideId(sourceId);
        return;
      }

      const firstRoute = nextGuide.steps[0].route;
      setActiveTour({ guideId: nextGuide.id, stepIndex: 0 });
      if (pathname !== firstRoute) {
        router.push(firstRoute);
      }
    },
    [
      activeTour,
      celebratingGuideId,
      getNextIncompleteGuide,
      pathname,
      router,
    ]
  );

  const submitLeaveRequest = useCallback(
    (payload: NewLeavePayload): LeaveRequest => {
      const newReq: LeaveRequest = {
        id: `LR-${1043 + leaveRequests.length}`,
        employeeName: role === "manager" ? "Lindiwe Ndlovu" : "Sipho Dlamini",
        employeeRole: role === "manager" ? "Engineering Manager" : "Product Designer",
        type: payload.type,
        startDate: payload.startDate,
        endDate: payload.endDate,
        days: payload.days,
        status: "Pending",
        reason: payload.reason.trim() || "Personal time off",
        submittedAt: "Just now",
        isCurrentUser: true,
      };

      setLeaveRequests((prev) => [newReq, ...prev]);
      setBalances((prev) =>
        prev.map((b) =>
          b.type === payload.type
            ? {
                ...b,
                available: Math.max(0, b.available - payload.days),
                used: b.used + payload.days,
              }
            : b
        )
      );

      if (activeTour?.guideId === "apply-for-leave") {
        setCompletedGuideIds((ids) =>
          ids.includes("apply-for-leave") ? ids : [...ids, "apply-for-leave"]
        );
        setCelebratingGuideId("apply-for-leave");
        setActiveTour(null);
      }

      showToast(
        `Leave request ${newReq.id} submitted (${payload.days} ${payload.days === 1 ? "day" : "days"})`
      );
      return newReq;
    },
    [activeTour, leaveRequests.length, role, showToast]
  );

  const updateLeaveStatus = useCallback(
    (id: string, status: "Approved" | "Declined") => {
      setLeaveRequests((prev) =>
        prev.map((req) => (req.id === id ? { ...req, status } : req))
      );

      if (activeTour?.guideId === "approve-team-leave") {
        setCompletedGuideIds((ids) =>
          ids.includes("approve-team-leave") ? ids : [...ids, "approve-team-leave"]
        );
        setCelebratingGuideId("approve-team-leave");
        setActiveTour(null);
      }

      showToast(`Request ${id} marked as ${status}`);
    },
    [activeTour, showToast]
  );

  return (
    <KhombisaContext.Provider
      value={{
        role,
        switchRole,
        locale,
        setLocale,
        welcomeOpenForRole,
        dismissWelcome,
        reopenWelcome,
        activeTour,
        startGuide,
        setTourStep,
        skipTour,
        completeTour,
        getNextIncompleteGuide,
        advanceToNextGuide,
        completedGuideIds,
        celebratingGuideId,
        dismissCelebration,
        guideRatings,
        rateGuide,
        guides: KHOMBISA_GUIDES,
        helpOpen,
        setHelpOpen,
        checklistOpen,
        setChecklistOpen,
        balances,
        leaveRequests,
        submitLeaveRequest,
        updateLeaveStatus,
        lastToast,
        clearToast,
      }}
    >
      {children}
    </KhombisaContext.Provider>
  );
}

export function useKhombisa() {
  const ctx = useContext(KhombisaContext);
  if (!ctx) {
    throw new Error("useKhombisa must be used within a KhombisaProvider");
  }
  return ctx;
}
