import { useEffect, type RefObject } from "react";

interface DeviceOrientationPermissionConstructor {
  requestPermission?: () => Promise<"granted" | "denied">;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function resetTiltVars(el: HTMLElement | null) {
  if (!el) return;
  el.style.setProperty("--tilt-x", "0");
  el.style.setProperty("--tilt-y", "0");
  el.style.setProperty("--tilt-hue", "0deg");
  el.style.setProperty("--tilt-angle", "135deg");
}

/**
 * Drives lightweight CSS custom properties (`--tilt-x`, `--tilt-y`, `--tilt-hue`, `--tilt-angle`)
 * directly on the active Home surface via requestAnimationFrame with zero React re-renders.
 * Uses hardware device orientation when tilted, smooth pointer parallax on desktop/fallback,
 * and a gentle ambient drift while idle.
 */
export function useHomeTilt(enabled: boolean, containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!enabled || !el || typeof window === "undefined") {
      resetTiltVars(el);
      return;
    }

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionQuery.matches) {
      resetTiltVars(el);
      return;
    }

    let rafId = 0;
    let disposed = false;

    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    let hasUserInput = false;
    let lastGyroAt = 0;
    let lastGyroChangeAt = 0;
    let baselineBeta: number | null = null;
    let prevGyroX = 0;
    let prevGyroY = 0;
    let gyroListenerAttached = false;
    let lastFrameTime = performance.now();

    const applyOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma === null && event.beta === null) return;
      const now = performance.now();
      lastGyroAt = now;

      const rawGamma = event.gamma ?? 0;
      const rawBeta = event.beta ?? 38;
      if (baselineBeta === null) {
        baselineBeta = clamp(rawBeta, -20, 75);
      } else {
        // Slowly re-center vertical resting angle for natural handheld comfort.
        baselineBeta += (clamp(rawBeta, -20, 75) - baselineBeta) * 0.015;
      }

      const nextX = clamp(rawGamma / 28, -1, 1);
      const nextY = clamp((rawBeta - baselineBeta) / 26, -1, 1);

      if (Math.abs(nextX - prevGyroX) > 0.012 || Math.abs(nextY - prevGyroY) > 0.012) {
        lastGyroChangeAt = now;
        prevGyroX = nextX;
        prevGyroY = nextY;
      }

      hasUserInput = true;
      targetX = nextX;
      targetY = nextY;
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
          // Pointer and ambient fallback remain active if permission is declined.
        });
    };

    if (!needsPermission && "DeviceOrientationEvent" in window) {
      attachGyro();
    } else if (needsPermission) {
      window.addEventListener("pointerdown", handleFirstTapForGyro, { once: true, passive: true });
    }

    const handlePointerMove = (event: PointerEvent) => {
      const now = performance.now();
      const gyroRecentlyChanged = now - lastGyroChangeAt < 450;
      if (event.pointerType !== "mouse" && now - lastGyroAt < 1200) return;
      if (gyroRecentlyChanged) return;

      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      hasUserInput = true;
      targetX = clamp((event.clientX / vw - 0.5) * 2, -1, 1);
      targetY = clamp((event.clientY / vh - 0.5) * 2, -1, 1);
    };

    const handlePointerLeave = () => {
      if (performance.now() - lastGyroAt > 1200) {
        hasUserInput = false;
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      if (!hasUserInput) {
        const t = now * 0.001;
        targetX = Math.sin(t * 0.42) * 0.16;
        targetY = Math.cos(t * 0.31) * 0.12;
      }

      const smoothing = 1 - Math.exp(-7.5 * dt);
      currentX += (targetX - currentX) * smoothing;
      currentY += (targetY - currentY) * smoothing;

      const hueDeg = currentX * 42 + currentY * 22;
      const sweepAngle = 135 + currentX * 64 - currentY * 38;

      el.style.setProperty("--tilt-x", currentX.toFixed(4));
      el.style.setProperty("--tilt-y", currentY.toFixed(4));
      el.style.setProperty("--tilt-hue", `${hueDeg.toFixed(2)}deg`);
      el.style.setProperty("--tilt-angle", `${sweepAngle.toFixed(2)}deg`);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handleFirstTapForGyro);
      document.removeEventListener("mouseleave", handlePointerLeave);
      if (gyroListenerAttached) {
        window.removeEventListener("deviceorientation", applyOrientation);
      }
      resetTiltVars(el);
    };
  }, [enabled, containerRef]);
}
