import { useEffect, type RefObject } from "react";

interface DeviceOrientationPermissionConstructor {
  requestPermission?: () => Promise<"granted" | "denied">;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function applyPrismTransforms(
  el: HTMLElement,
  planeA: HTMLElement | null,
  planeB: HTMLElement | null,
  planeC: HTMLElement | null,
  x: number,
  y: number,
  lightMode: "light" | "dark" | null
) {
  const opA = clamp(0.46 - x * 0.44 - y * 0.16, 0.08, 0.96);
  const opB = clamp(0.30 + x * 0.50 - y * 0.12, 0.06, 0.96);
  const opC = clamp(0.26 + y * 0.48 + Math.abs(x) * 0.20, 0.06, 0.96);

  if (planeA) {
    planeA.style.opacity = opA.toFixed(3);
    planeA.style.transform = `translate3d(${(x * 26).toFixed(1)}px, ${(y * 20).toFixed(1)}px, 0)`;
  }
  if (planeB) {
    planeB.style.opacity = opB.toFixed(3);
    planeB.style.transform = `translate3d(${(-x * 24).toFixed(1)}px, ${(y * 16).toFixed(1)}px, 0)`;
  }
  if (planeC) {
    planeC.style.opacity = opC.toFixed(3);
    planeC.style.transform = `translate3d(${(x * 16).toFixed(1)}px, ${(-y * 24).toFixed(1)}px, 0)`;
  }

  // Expose lightweight telemetry for verification tools without triggering outer-subtree recalcs.
  if (lightMode !== null) {
    el.dataset.tiltX = x.toFixed(3);
    el.dataset.tiltY = y.toFixed(3);
  }
}

/**
 * Pure GPU-composited tilt & pointer prism controller.
 * - Mutates ONLY `transform` and `opacity` on the 3 static child `.tilt-prism-plane` layers
 *   (zero per-frame `filter`, `hue-rotate`, or `background` repaints).
 * - Demand-driven RAF: springs to rest and sleeps at 0fps when settled or scrolled offscreen,
 *   keeping Android/iOS scroll completely lag-free.
 */
export function useHomeTilt(enabled: boolean, prismRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = prismRef.current;
    if (!el || typeof window === "undefined") return;

    const planeA = el.querySelector<HTMLElement>('[data-prism-plane="a"]');
    const planeB = el.querySelector<HTMLElement>('[data-prism-plane="b"]');
    const planeC = el.querySelector<HTMLElement>('[data-prism-plane="c"]');

    if (!enabled) {
      applyPrismTransforms(el, planeA, planeB, planeC, 0, 0, "light");
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionQuery.matches) {
      applyPrismTransforms(el, planeA, planeB, planeC, 0, 0, "light");
      return;
    }

    let rafId = 0;
    let disposed = false;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    let lastGyroAt = 0;
    let lastGyroChangeAt = 0;
    let baselineBeta: number | null = null;
    let prevGyroX = 0;
    let prevGyroY = 0;
    let gyroListenerAttached = false;
    let lastFrameTime = performance.now();

    applyPrismTransforms(el, planeA, planeB, planeC, 0, 0, "light");

    const isHeroVisibleInViewport = () => window.scrollY < window.innerHeight * 0.9;

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const smoothing = 1 - Math.exp(-8.5 * dt);
      currentX += (targetX - currentX) * smoothing;
      currentY += (targetY - currentY) * smoothing;

      const done =
        Math.abs(targetX - currentX) < 0.002 && Math.abs(targetY - currentY) < 0.002;

      if (done) {
        currentX = targetX;
        currentY = targetY;
      }

      applyPrismTransforms(el, planeA, planeB, planeC, currentX, currentY, "light");

      if (!done && isHeroVisibleInViewport()) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleSpring = () => {
      if (disposed || rafId !== 0 || !isHeroVisibleInViewport()) return;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const setTarget = (nextX: number, nextY: number) => {
      if (
        Math.abs(nextX - targetX) < 0.003 &&
        Math.abs(nextY - targetY) < 0.003
      ) {
        return;
      }
      targetX = nextX;
      targetY = nextY;
      scheduleSpring();
    };

    const applyOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null && event.beta === null) return;
      if (!isHeroVisibleInViewport()) return;

      const now = performance.now();
      lastGyroAt = now;

      const rawGamma = event.gamma ?? 0;
      const rawBeta = event.beta ?? 38;
      if (baselineBeta === null) {
        baselineBeta = clamp(rawBeta, -20, 75);
      } else {
        baselineBeta += (clamp(rawBeta, -20, 75) - baselineBeta) * 0.015;
      }

      const nextX = clamp(rawGamma / 26, -1, 1);
      const nextY = clamp((rawBeta - baselineBeta) / 24, -1, 1);

      if (Math.abs(nextX - prevGyroX) > 0.01 || Math.abs(nextY - prevGyroY) > 0.01) {
        lastGyroChangeAt = now;
        prevGyroX = nextX;
        prevGyroY = nextY;
      }

      setTarget(nextX, nextY);
    };

    const attachGyro = () => {
      if (gyroListenerAttached || disposed) return;
      window.addEventListener("deviceorientation", applyOrientation, { passive: true });
      gyroListenerAttached = true;
    };

    const DeviceOrientationCtor = window.DeviceOrientationEvent as unknown as
      | DeviceOrientationPermissionConstructor
      | undefined;
    const needsPermission = typeof DeviceOrientationCtor?.requestPermission === "function";

    const handleFirstTapForGyro = () => {
      if (!needsPermission || !DeviceOrientationCtor?.requestPermission) return;
      DeviceOrientationCtor.requestPermission()
        .then((state) => {
          if (state === "granted") {
            attachGyro();
          }
        })
        .catch(() => {
          // Pointer fallback remains active when orientation permission is unavailable.
        });
    };

    if (!needsPermission && "DeviceOrientationEvent" in window) {
      attachGyro();
    } else if (needsPermission) {
      window.addEventListener("pointerdown", handleFirstTapForGyro, { once: true, passive: true });
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!isHeroVisibleInViewport()) return;
      const now = performance.now();
      const gyroRecentlyChanged = now - lastGyroChangeAt < 450;
      if (event.pointerType !== "mouse" && now - lastGyroAt < 1200) return;
      if (gyroRecentlyChanged) return;

      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      setTarget(
        clamp((event.clientX / vw - 0.5) * 2, -1, 1),
        clamp((event.clientY / vh - 0.5) * 2, -1, 1)
      );
    };

    const handlePointerLeave = () => {
      if (performance.now() - lastGyroAt > 1200) {
        setTarget(0, 0);
      }
    };

    const handleScroll = () => {
      if (!isHeroVisibleInViewport() && rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointerdown", handleFirstTapForGyro);
      document.removeEventListener("mouseleave", handlePointerLeave);
      if (gyroListenerAttached) {
        window.removeEventListener("deviceorientation", applyOrientation);
      }
    };
  }, [enabled, prismRef]);
}
