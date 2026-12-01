import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface PhosphorTheme {
  id: string;
  bg: string;
  ink: string;
  accent: string;
  glow: string;
}

const PHOSPHOR_THEMES: PhosphorTheme[] = [
  {
    id: "cyan",
    bg: "#c7eef7",
    ink: "#0c2b35",
    accent: "#6bcbe0",
    glow: "rgba(122, 218, 240, 0.42)",
  },
  {
    id: "amber",
    bg: "#fce0a6",
    ink: "#3a2204",
    accent: "#f2aa4c",
    glow: "rgba(255, 186, 82, 0.38)",
  },
  {
    id: "green",
    bg: "#baf4c6",
    ink: "#083014",
    accent: "#4fdc7c",
    glow: "rgba(92, 232, 138, 0.36)",
  },
  {
    id: "platinum",
    bg: "#eaeef4",
    ink: "#161a22",
    accent: "#a9b4c4",
    glow: "rgba(218, 226, 238, 0.32)",
  },
];

// 4x4 Bayer threshold matrix normalized 0..1 for authentic 1-bit Macintosh dithering
const BAYER_4X4 = [
  [0.0, 0.5, 0.125, 0.625],
  [0.75, 0.25, 0.875, 0.375],
  [0.1875, 0.6875, 0.0625, 0.5625],
  [0.9375, 0.4375, 0.8125, 0.3125],
];

function playMacAudio(kind: "click" | "snap" | "power") {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    if (kind === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } else if (kind === "snap") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  } catch {
    // AudioContext blocked
  }
}

/**
 * Renders a crisp 1-bit dithered Macintosh OS System-6 style window containing
 * a stylized monochrome designer portrait for Tushar.
 */
function renderDitheredPortrait(canvas: HTMLCanvasElement, theme: PhosphorTheme) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 76;
  const H = 58;
  canvas.width = W;
  canvas.height = H;

  // Render shaded grayscale buffer first, then quantize via Bayer 4x4 into 1-bit pixels
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const g = off.getContext("2d");
  if (!g) return;

  // Classic Mac OS desktop stipple background
  g.fillStyle = "#c8c8c8";
  g.fillRect(0, 0, W, H);

  // Inner application window frame
  const wx = 12;
  const wy = 4;
  const ww = W - 24;
  const wh = H - 7;
  g.fillStyle = "#ffffff";
  g.fillRect(wx, wy, ww, wh);
  g.strokeStyle = "#181818";
  g.lineWidth = 1;
  g.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);

  // Horizontal striped System 6 title bar
  for (let y = wy + 2; y < wy + 8; y += 2) {
    g.fillStyle = "#181818";
    g.fillRect(wx + 2, y, ww - 4, 1);
  }
  // Close box
  g.fillStyle = "#ffffff";
  g.fillRect(wx + 4, wy + 2, 5, 5);
  g.strokeStyle = "#181818";
  g.strokeRect(wx + 4.5, wy + 2.5, 4, 4);

  // Subtle shaded backdrop inside window
  const innerX = wx + 2;
  const innerY = wy + 10;
  const innerW = ww - 4;
  const innerH = wh - 12;
  const grad = g.createRadialGradient(W * 0.5, innerY + innerH * 0.42, 4, W * 0.5, innerY + innerH * 0.45, 28);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(1, "#cfd4d8");
  g.fillStyle = grad;
  g.fillRect(innerX, innerY, innerW, innerH);

  // Clip portrait inside window interior
  g.save();
  g.beginPath();
  g.rect(innerX, innerY, innerW, innerH);
  g.clip();

  const cx = W * 0.5;
  const cy = innerY + 18;

  // Shoulders / dark crewneck tee
  g.fillStyle = "#222222";
  g.beginPath();
  g.ellipse(cx, innerY + innerH + 4, 19, 13, 0, Math.PI, Math.PI * 2);
  g.fill();

  // Neck
  g.fillStyle = "#8a8a8a";
  g.fillRect(cx - 4.2, cy + 8, 8.4, 9);

  // Head silhouette with subtle radial shading
  const faceGrad = g.createRadialGradient(cx - 2, cy - 2, 1, cx, cy + 1, 13);
  faceGrad.addColorStop(0, "#f5f5f5");
  faceGrad.addColorStop(0.65, "#cfcfcf");
  faceGrad.addColorStop(1, "#7c7c7c");
  g.fillStyle = faceGrad;
  g.beginPath();
  g.ellipse(cx, cy, 9.5, 11.5, 0, 0, Math.PI * 2);
  g.fill();

  // Short hair cap
  g.fillStyle = "#1c1c1c";
  g.beginPath();
  g.ellipse(cx, cy - 7.2, 9.8, 5.5, 0, Math.PI * 0.95, Math.PI * 2.05);
  g.fill();
  g.fillRect(cx - 9.8, cy - 7.5, 2.2, 5.2);
  g.fillRect(cx + 7.6, cy - 7.5, 2.2, 5.2);

  // Clean minimalist beard / jawline shadow
  g.fillStyle = "rgba(35, 35, 35, 0.72)";
  g.beginPath();
  g.ellipse(cx, cy + 5.2, 8.2, 6.2, 0, 0.15, Math.PI - 0.15);
  g.fill();

  // Mouth highlight / warm smile
  g.fillStyle = "#efefef";
  g.fillRect(cx - 3, cy + 4.2, 6, 1.6);

  // Eyes + brows
  g.fillStyle = "#141414";
  g.fillRect(cx - 4.8, cy - 2.6, 2.8, 1);
  g.fillRect(cx + 2.0, cy - 2.6, 2.8, 1);
  g.fillRect(cx - 4.2, cy - 0.6, 1.8, 1.8);
  g.fillRect(cx + 2.4, cy - 0.6, 1.8, 1.8);

  g.restore();

  // Convert grayscale pixels -> 1-bit phosphor bitmap using Bayer 4x4 threshold
  const src = g.getImageData(0, 0, W, H).data;
  const out = ctx.createImageData(W, H);

  const hexToRgb = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const bgRgb = hexToRgb(theme.bg);
  const inkRgb = hexToRgb(theme.ink);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const lum = (src[idx] * 0.299 + src[idx + 1] * 0.587 + src[idx + 2] * 0.114) / 255;
      const threshold = BAYER_4X4[y & 3][x & 3];
      const isLit = lum > threshold * 0.85 + 0.08;
      const rgb = isLit ? bgRgb : inkRgb;
      out.data[idx] = rgb[0];
      out.data[idx + 1] = rgb[1];
      out.data[idx + 2] = rgb[2];
      out.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}

const SNAP_DISTANCE = 135;

export function MiniMac() {
  const isReduced = useReducedMotion();
  const [themeIdx, setThemeIdx] = useState(0);
  const [powered, setPowered] = useState(true);
  const [snapped, setSnapped] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
    moved: boolean;
    startedOnScreen: boolean;
  } | null>(null);

  const activeTheme = PHOSPHOR_THEMES[themeIdx];

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    renderDitheredPortrait(c, activeTheme);
  }, [activeTheme]);

  const handleMacPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      const startedOnScreen = Boolean(target.closest("[data-mac-screen]"));
      e.preventDefault();
      dragStartRef.current = {
        pointerX: e.clientX,
        pointerY: e.clientY,
        originX: dragOffset.x,
        originY: dragOffset.y,
        moved: false,
        startedOnScreen,
      };
      setIsDragging(true);
    },
    [dragOffset.x, dragOffset.y],
  );

  useEffect(() => {
    if (!isDragging) return;

    const onMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const dx = e.clientX - start.pointerX;
      const dy = e.clientY - start.pointerY;
      if (Math.hypot(dx, dy) > 4) {
        start.moved = true;
      }
      const nextX = Math.max(-165, Math.min(115, start.originX + dx));
      const nextY = Math.max(-60, Math.min(85, start.originY + dy));

      if (!snapped && Math.hypot(nextX, nextY) > SNAP_DISTANCE) {
        playMacAudio("snap");
        setSnapped(true);
        setPowered(false);
        setDragOffset({ x: nextX * 0.96, y: nextY * 0.96 });
        dragStartRef.current = null;
        setIsDragging(false);
        return;
      }
      setDragOffset({ x: nextX, y: nextY });
    };

    const onUp = () => {
      const start = dragStartRef.current;
      dragStartRef.current = null;
      setIsDragging(false);
      if (start && !start.moved && start.startedOnScreen && powered && !snapped) {
        playMacAudio("click");
        setThemeIdx((i) => (i + 1) % PHOSPHOR_THEMES.length);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [isDragging, powered, snapped]);

  const handleReconnect = useCallback(() => {
    playMacAudio("power");
    setDragOffset({ x: 0, y: 0 });
    setSnapped(false);
    setPowered(true);
  }, []);

  const handleOutletClick = useCallback(() => {
    if (snapped) {
      handleReconnect();
      return;
    }
    playMacAudio("power");
    setPowered((p) => !p);
  }, [handleReconnect, snapped]);

  // Outlet rests on the right wall at (200, 62). Unplugged shifts plug down-left slightly from socket well.
  const plugDetached = !powered || snapped;
  const macAnchorX = 110 + dragOffset.x;
  const macAnchorY = 102 + dragOffset.y;
  const socketX = 200;
  const socketY = 58;
  const outletX = plugDetached && !snapped ? socketX - 5 : socketX;
  const outletY = plugDetached && !snapped ? socketY + 11 : socketY + 2;

  const restDist = Math.hypot(socketX - 110, socketY + 2 - 102);
  const cordDist = Math.hypot(outletX - macAnchorX, outletY - macAnchorY);
  const tension = Math.max(0, Math.min(1, (cordDist - restDist) / 70));

  // Smooth horizontal-tangent cubic Bezier matching the gentle hanging wire in the reference
  const sag = (1 - tension) * 14;
  const cp1X = macAnchorX + 34 * (1 - tension * 0.45);
  const cp1Y = macAnchorY + sag * 0.4;
  const cp2X = outletX - 6;
  const cp2Y = Math.max(macAnchorY + sag * 0.85, outletY + 20 * (1 - tension * 0.55));
  const cordPath = `M ${macAnchorX} ${macAnchorY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${outletX} ${outletY}`;

  // Dangling separated cord ends when snapped
  const macStubPath = `M ${macAnchorX} ${macAnchorY} Q ${macAnchorX + 16} ${macAnchorY + 8} ${macAnchorX + 20} ${macAnchorY + 22}`;
  const outletStubPath = `M ${socketX} ${socketY + 3} Q ${socketX - 3} ${socketY + 18} ${socketX - 10} ${socketY + 28}`;

  return (
    <div className="mini-mac-stage" data-snapped={snapped ? "true" : undefined}>
      <AnimatePresence>
        {snapped ? (
          <motion.button
            key="reconnect"
            type="button"
            className="mini-mac-reconnect"
            onClick={handleReconnect}
            initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.92 }}
            animate={isReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={isReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.92 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            data-cursor="Plug in"
          >
            Reconnect
          </motion.button>
        ) : null}
      </AnimatePresence>

      <div className="mini-mac-rig">
        {/* Continuous stretchy cubic wire OR dangling snapped stubs */}
        <svg
          className="mini-mac-cord-svg"
          viewBox="0 0 232 148"
          fill="none"
          aria-hidden="true"
        >
          {snapped ? (
            <>
              <path d={macStubPath} className="mini-mac-cord-line is-snapped" />
              <path d={outletStubPath} className="mini-mac-cord-line is-snapped" />
            </>
          ) : (
            <path d={cordPath} className="mini-mac-cord-line" />
          )}
        </svg>

        {/* Interactive Wall Socket Faceplate + Physical Detachable Plug Hook */}
        <button
          type="button"
          className={`mini-mac-outlet${powered && !snapped ? " is-live" : ""}`}
          onClick={handleOutletClick}
          aria-label={snapped ? "Reconnect power cord" : powered ? "Unplug Macintosh" : "Plug in Macintosh"}
          title={snapped ? "Reconnect cord" : powered ? "Click to unplug" : "Click to plug in"}
          data-cursor={snapped ? "Plug in" : powered ? "Unplug" : "Plug in"}
        >
          <span className="mini-mac-outlet-plate" aria-hidden="true">
            <span className="mini-mac-outlet-well">
              <span className="mini-mac-outlet-holes" />
            </span>
          </span>
          <motion.span
            className="mini-mac-plug-hook"
            animate={
              plugDetached && !snapped
                ? { x: -5, y: 9, rotate: -14 }
                : { x: 0, y: 0, rotate: 0 }
            }
            transition={
              isReduced
                ? { duration: 0.05 }
                : { type: "spring", stiffness: 420, damping: 26 }
            }
            aria-hidden="true"
          >
            <span className="mini-mac-plug-cap" />
            <span className="mini-mac-plug-neck" />
          </motion.span>
        </button>

        {/* Draggable Vintage Macintosh 128K Hardware */}
        <motion.div
          className={`mini-mac-body${isDragging ? " is-dragging" : ""}`}
          onPointerDown={handleMacPointerDown}
          animate={{ x: dragOffset.x, y: dragOffset.y }}
          transition={
            isDragging || isReduced
              ? { duration: 0 }
              : { type: "spring", stiffness: 320, damping: 24, mass: 0.7 }
          }
          data-cursor={isDragging ? "Drag" : "Drag"}
        >
          <div className="mini-mac-casing">
            <div className="mini-mac-bezel-recess">
              <div
                className="mini-mac-crt"
                data-mac-screen="true"
                data-powered={powered ? "on" : "off"}
                title="Click screen to cycle CRT color"
                data-cursor="CRT"
                style={{
                  boxShadow: powered ? `0 0 14px ${activeTheme.glow}` : "none",
                }}
              >
                <motion.div
                  className="mini-mac-crt-beam"
                  initial={false}
                  animate={
                    isReduced
                      ? { opacity: powered ? 1 : 0 }
                      : powered
                        ? {
                            scaleY: [0.025, 0.025, 1],
                            scaleX: [0.04, 1.03, 1],
                            opacity: [0.9, 1, 1],
                            filter: ["brightness(2.4)", "brightness(1.8)", "brightness(1)"],
                          }
                        : {
                            scaleY: [1, 0.025, 0.025, 0],
                            scaleX: [1, 1.04, 0.03, 0],
                            opacity: [1, 1, 1, 0],
                            filter: [
                              "brightness(1)",
                              "brightness(2.6)",
                              "brightness(3)",
                              "brightness(1)",
                            ],
                          }
                  }
                  transition={
                    isReduced
                      ? { duration: 0.06 }
                      : powered
                        ? { duration: 0.34, times: [0, 0.4, 1], ease: [0.22, 1, 0.36, 1] }
                        : { duration: 0.36, times: [0, 0.38, 0.78, 1], ease: [0.4, 0, 0.2, 1] }
                  }
                >
                  <canvas ref={canvasRef} className="mini-mac-canvas" />
                  <span className="mini-mac-scanlines" aria-hidden="true" />
                </motion.div>
              </div>
            </div>

            <div className="mini-mac-lower-deck">
              <span className="mini-mac-badge">
                <span className="mini-mac-rainbow" aria-hidden="true" />
                <span className="mini-mac-wordmark">Macintosh 128K</span>
              </span>
              <span className="mini-mac-floppy" aria-hidden="true">
                <span className="mini-mac-floppy-eject" />
              </span>
            </div>
          </div>
          <div className="mini-mac-foot" aria-hidden="true" />
        </motion.div>
      </div>
    </div>
  );
}
