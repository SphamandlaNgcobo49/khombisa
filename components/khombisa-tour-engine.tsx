"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { driver, type Driver } from "driver.js";
import { KHOMBISA_UI, normalizeRoute, pickText } from "@/lib/demo-data";
import { useKhombisa } from "@/components/khombisa-provider";
import { KHOMBISA_MARK_SVG } from "@/components/khombisa-brand-mark";

export function KhombisaTourEngine() {
  const {
    activeTour,
    locale,
    setLocale,
    guides,
    setTourStep,
    skipTour,
    completeTour,
    getNextIncompleteGuide,
    advanceToNextGuide,
  } = useKhombisa();
  const pathname = normalizeRoute(usePathname());
  const router = useRouter();

  const driverRef = useRef<Driver | null>(null);
  const programmaticDestroyRef = useRef(false);

  const destroyCurrentDriver = () => {
    if (driverRef.current) {
      programmaticDestroyRef.current = true;
      try {
        driverRef.current.destroy();
      } catch {
        // ignore cleanup errors if already destroyed
      }
      driverRef.current = null;
      programmaticDestroyRef.current = false;
    }
  };

  useEffect(() => {
    return () => {
      destroyCurrentDriver();
    };
  }, []);

  // Keyboard navigation support (Escape, Left/Right arrows outside form inputs)
  useEffect(() => {
    if (!activeTour) return;
    const guide = guides.find((g) => g.id === activeTour.guideId);
    if (!guide) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        e.preventDefault();
        skipTour();
        return;
      }

      if (isEditable) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (activeTour.stepIndex >= guide.steps.length - 1) {
          if (getNextIncompleteGuide(guide.id)) {
            advanceToNextGuide(guide.id);
          } else {
            completeTour();
          }
        } else {
          setTourStep(activeTour.stepIndex + 1);
        }
      } else if (e.key === "ArrowLeft" && activeTour.stepIndex > 0) {
        e.preventDefault();
        setTourStep(activeTour.stepIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeTour,
    guides,
    setTourStep,
    skipTour,
    completeTour,
    getNextIncompleteGuide,
    advanceToNextGuide,
  ]);

  useEffect(() => {
    if (!activeTour) {
      destroyCurrentDriver();
      return;
    }

    const guide = guides.find((g) => g.id === activeTour.guideId);
    const step = guide?.steps[activeTour.stepIndex];

    if (!guide || !step) {
      destroyCurrentDriver();
      return;
    }

    // Cross-page support: wait until Next.js route matches step.route
    if (pathname !== step.route) {
      destroyCurrentDriver();
      router.push(step.route);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    const startedAt = performance.now();

    const mountHighlight = () => {
      if (cancelled) return;

      let resolvedSelector = step.selector;
      let el = document.querySelector(resolvedSelector);
      if (!el && step.fallbackSelector) {
        resolvedSelector = step.fallbackSelector;
        el = document.querySelector(resolvedSelector);
      }

      const rect = el?.getBoundingClientRect();
      const isReady = Boolean(el && rect && rect.width > 0 && rect.height > 0);

      if (!isReady) {
        if (performance.now() - startedAt < 3500) {
          rafId = window.requestAnimationFrame(mountHighlight);
        }
        return;
      }

      destroyCurrentDriver();

      const totalSteps = guide.steps.length;
      const currentNum = activeTour.stepIndex + 1;
      const isFirst = activeTour.stepIndex === 0;
      const isLast = activeTour.stepIndex === totalSteps - 1;

      const stepTitle = pickText(step.title, locale);
      const stepDesc = pickText(step.description, locale);
      const guideTitle = pickText(guide.title, locale);
      const stepLabel = KHOMBISA_UI.stepOf(currentNum, totalSteps, locale);
      const nextGuide = isLast ? getNextIncompleteGuide(guide.id) : null;

      const drv = driver({
        animate: true,
        smoothScroll: true,
        allowClose: true,
        allowKeyboardControl: false,
        overlayColor: "#09090B",
        overlayOpacity: 0.42,
        overlayClickBehavior: "none",
        stagePadding: 6,
        stageRadius: 10,
        popoverOffset: 12,
        popoverClass: "khombisa-popover",
        allowedElements: [
          "[data-radix-popper-content-wrapper]",
          '[role="listbox"]',
          '[role="option"]',
        ],
        onDestroyed: (_el, _st, opts) => {
          if (programmaticDestroyRef.current) return;
          if (opts.reason === "escape" || opts.reason === "close") {
            skipTour();
          }
        },
      });

      driverRef.current = drv;

      drv.highlight({
        element: resolvedSelector,
        popover: {
          title: stepTitle,
          description: stepDesc,
          side: step.side ?? "bottom",
          align: "start",
          onPopoverRender: (popover) => {
            popover.wrapper.setAttribute("role", "dialog");
            popover.wrapper.setAttribute(
              "aria-label",
              `Khombisa: ${guideTitle}, ${stepLabel}`
            );

            // 1. Header: Brand mark + KHOMBISA | EN/ZU toggle + Step X of Y
            const header = document.createElement("div");
            header.className = "kh-tour-header";

            const brandWrap = document.createElement("span");
            brandWrap.className = "kh-tour-brand";
            brandWrap.innerHTML = `${KHOMBISA_MARK_SVG}<span>Khombisa</span>`;

            const rightWrap = document.createElement("div");
            rightWrap.style.display = "inline-flex";
            rightWrap.style.alignItems = "center";
            rightWrap.style.gap = "6px";

            const langBtn = document.createElement("button");
            langBtn.type = "button";
            langBtn.setAttribute("data-testid", "khombisa-tour-lang-toggle");
            langBtn.setAttribute(
              "aria-label",
              locale === "en" ? "Switch Khombisa to isiZulu" : "Switch Khombisa to English"
            );
            langBtn.style.cssText =
              "appearance:none;border:1px solid rgba(255,255,255,0.1);background:#15171C;color:#E4E4E7;font-family:ui-monospace,monospace;font-size:10px;font-weight:600;padding:2px 6px;border-radius:5px;cursor:pointer;";
            langBtn.textContent = locale === "en" ? "EN · ZU" : "ZU · EN";
            langBtn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              setLocale(locale === "en" ? "zu" : "en");
            });

            const stepPill = document.createElement("span");
            stepPill.className = "kh-tour-step-pill";
            stepPill.setAttribute("data-testid", "khombisa-step-counter");
            stepPill.textContent = stepLabel;

            rightWrap.appendChild(langBtn);
            rightWrap.appendChild(stepPill);
            header.appendChild(brandWrap);
            header.appendChild(rightWrap);

            popover.title.parentElement?.insertBefore(header, popover.title);

            // 2. Segmented progress bar
            const progressTrack = document.createElement("div");
            progressTrack.className = "kh-tour-progress-track";
            progressTrack.setAttribute("aria-hidden", "true");
            for (let i = 0; i < totalSteps; i++) {
              const seg = document.createElement("span");
              seg.className =
                "kh-tour-progress-seg" +
                (i < activeTour.stepIndex
                  ? " is-done"
                  : i === activeTour.stepIndex
                    ? " is-active"
                    : "");
              progressTrack.appendChild(seg);
            }
            popover.description.insertAdjacentElement("afterend", progressTrack);

            let anchorAfterProgress: HTMLElement = progressTrack;

            // 2b. On final step, preview the next available walkthrough if one remains
            if (isLast && nextGuide) {
              const upNextBox = document.createElement("div");
              upNextBox.className = "kh-tour-upnext";
              upNextBox.setAttribute("data-testid", "khombisa-tour-upnext");

              const upNextTag = document.createElement("span");
              upNextTag.className = "kh-tour-upnext-label";
              upNextTag.textContent = pickText(KHOMBISA_UI.upNextLabel, locale);

              const upNextTitle = document.createElement("span");
              upNextTitle.className = "kh-tour-upnext-title";
              upNextTitle.textContent = `${pickText(nextGuide.title, locale)} · ${nextGuide.estimatedTime}`;

              upNextBox.appendChild(upNextTag);
              upNextBox.appendChild(upNextTitle);
              progressTrack.insertAdjacentElement("afterend", upNextBox);
              anchorAfterProgress = upNextBox;
            }

            // 3. Action bar:
            //    - Normal step: Skip | Back + Next
            //    - Final step with another guide queued: Finish | Back + Next guide →
            //    - Final step when all guides done: Skip | Back + Finish
            const actions = document.createElement("div");
            actions.className = "kh-tour-actions";

            const leftBtn = document.createElement("button");
            leftBtn.type = "button";
            leftBtn.className = "kh-tour-btn kh-tour-btn-skip";
            if (isLast && nextGuide) {
              leftBtn.textContent = pickText(KHOMBISA_UI.finish, locale);
              leftBtn.setAttribute("data-testid", "khombisa-tour-finish");
              leftBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                completeTour();
              });
            } else {
              leftBtn.textContent = pickText(KHOMBISA_UI.skip, locale);
              leftBtn.setAttribute("data-testid", "khombisa-tour-skip");
              leftBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                skipTour();
              });
            }

            const navGroup = document.createElement("div");
            navGroup.style.display = "flex";
            navGroup.style.alignItems = "center";
            navGroup.style.gap = "8px";

            const backBtn = document.createElement("button");
            backBtn.type = "button";
            backBtn.className = "kh-tour-btn kh-tour-btn-back";
            backBtn.textContent = pickText(KHOMBISA_UI.back, locale);
            backBtn.disabled = isFirst;
            backBtn.setAttribute("data-testid", "khombisa-tour-back");
            backBtn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              if (!isFirst) {
                setTourStep(activeTour.stepIndex - 1);
              }
            });

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "kh-tour-btn kh-tour-btn-next";
            if (isLast && nextGuide) {
              nextBtn.textContent = pickText(KHOMBISA_UI.nextGuideBtn, locale);
              nextBtn.setAttribute("data-testid", "khombisa-tour-next-guide");
              nextBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                advanceToNextGuide(guide.id);
              });
            } else {
              nextBtn.textContent = isLast
                ? pickText(KHOMBISA_UI.finish, locale)
                : pickText(KHOMBISA_UI.next, locale);
              nextBtn.setAttribute("data-testid", "khombisa-tour-next");
              nextBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                if (isLast) {
                  completeTour();
                } else {
                  setTourStep(activeTour.stepIndex + 1);
                }
              });
            }

            navGroup.appendChild(backBtn);
            navGroup.appendChild(nextBtn);
            actions.appendChild(leftBtn);
            actions.appendChild(navGroup);

            anchorAfterProgress.insertAdjacentElement("afterend", actions);

            window.requestAnimationFrame(() => {
              nextBtn.focus({ preventScroll: true });
            });
          },
        },
      });
    };

    rafId = window.requestAnimationFrame(mountHighlight);

    return () => {
      cancelled = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      destroyCurrentDriver();
    };
  }, [
    activeTour,
    locale,
    setLocale,
    guides,
    pathname,
    router,
    setTourStep,
    skipTour,
    completeTour,
    getNextIncompleteGuide,
    advanceToNextGuide,
  ]);

  return null;
}
