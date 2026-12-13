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

  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const g = off.getContext("2d");
  if (!g) return;

  g.fillStyle = "#c8c8c8";
  g.fillRect(0, 0, W, H);

  const wx = 12;
  const wy = 4;
  const ww = W - 24;
  const wh = H - 7;
  g.fillStyle = "#ffffff";
  g.fillRect(wx, wy, ww, wh);
  g.strokeStyle = "#181818";
  g.lineWidth = 1;
  g.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);

  for (let y = wy + 2; y < wy + 8; y += 2) {
    g.fillStyle = "#181818";
    g.fillRect(wx + 2, y, ww - 4, 1);
  }
  g.fillStyle = "#ffffff";
  g.fillRect(wx + 4, wy + 2, 5, 5);
  g.strokeStyle = "#181818";
  g.strokeRect(wx + 4.5, wy + 2.5, 4, 4);

  const innerX = wx + 2;
  const innerY = wy + 10;
  const innerW = ww - 4;
  const innerH = wh - 12;
  const grad = g.createRadialGradient(W * 0.5, innerY + innerH * 0.42, 4, W * 0.5, innerY + innerH * 0.45, 28);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(1, "#cfd4d8");
  g.fillStyle = grad;
  g.fillRect(innerX, innerY, innerW, innerH);

  g.save();
  g.beginPath();
  g.rect(innerX, innerY, innerW, innerH);
  g.clip();

  const cx = W * 0.5;
  const cy = innerY + 18;

  g.fillStyle = "#222222";
  g.beginPath();
  g.ellipse(cx, innerY + innerH + 4, 19, 13, 0, Math.PI, Math.PI * 2);
  g.fill();

  g.fillStyle = "#8a8a8a";
  g.fillRect(cx - 4.2, cy + 8, 8.4, 9);

  const faceGrad = g.createRadialGradient(cx - 2, cy - 2, 1, cx, cy + 1, 13);
  faceGrad.addColorStop(0, "#f5f5f5");
  faceGrad.addColorStop(0.65, "#cfcfcf");
  faceGrad.addColorStop(1, "#7c7c7c");
  g.fillStyle = faceGrad;
  g.beginPath();
  g.ellipse(cx, cy, 9.5, 11.5, 0, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#1c1c1c";
  g.beginPath();
  g.ellipse(cx, cy - 7.2, 9.8, 5.5, 0, Math.PI * 0.95, Math.PI * 2.05);
  g.fill();
  g.fillRect(cx - 9.8, cy - 7.5, 2.2, 5.2);
  g.fillRect(cx + 7.6, cy - 7.5, 2.2, 5.2);

  g.fillStyle = "rgba(35, 35, 35, 0.72)";
  g.beginPath();
  g.ellipse(cx, cy + 5.2, 8.2, 6.2, 0, 0.15, Math.PI - 0.15);
  g.fill();

  g.fillStyle = "#efefef";
  g.fillRect(cx - 3, cy + 4.2, 6, 1.6);

  g.fillStyle = "#141414";
  g.fillRect(cx - 4.8, cy - 2.6, 2.8, 1);
  g.fillRect(cx + 2.0, cy - 2.6, 2.8, 1);
  g.fillRect(cx - 4.2, cy - 0.6, 1.8, 1.8);
  g.fillRect(cx + 2.4, cy - 0.6, 1.8, 1.8);

  g.restore();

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

// Stage geometry constants inside 300x184 coordinate box (prevents any clipping)
const BASE_ANCHOR_X = 180;
const BASE_ANCHOR_Y = 112;
const SOCKET_X = 276;
const SOCKET_Y = 74;
const DETACH_PULL_THRESHOLD = 62;

export function MiniMac() {
  const isReduced = useReducedMotion();
  const [themeIdx, setThemeIdx] = useState(0);
  const [powered, setPowered] = useState(true);
  const [snapped, setSnapped] = useState(false);
  const [dragging, setDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const cordPathRef = useRef<SVGPathElement | null>(null);
  const plugGroupRef = useRef<SVGGElement | null>(null);

  // Unified physics refs so Mac casing, power cord, and molded plug stay lock-synced at 60fps
  const physicsRef = useRef({
    macX: 0,
    macY: 0,
    macVx: 0,
    macVy: 0,
    targetMacX: 0,
    targetMacY: 0,
    plugX: SOCKET_X,
    plugY: SOCKET_Y,
    plugVx: 0,
    plugVy: 0,
    dragging: false,
    snapped: false,
    powered: true,
    rafId: 0,
  });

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

  const paintRigGeometry = useCallback(() => {
    const p = physicsRef.current;
    if (bodyRef.current) {
      bodyRef.current.style.transform = `translate3d(${p.macX.toFixed(2)}px, ${p.macY.toFixed(2)}px, 0)`;
    }

    const ax = BASE_ANCHOR_X + p.macX;
    const ay = BASE_ANCHOR_Y + p.macY;
    const px = p.plugX;
    const py = p.plugY;

    const restDist = Math.hypot(SOCKET_X - BASE_ANCHOR_X, SOCKET_Y - BASE_ANCHOR_Y);
    const cordDist = Math.hypot(px - ax, py - ay);
    const tension = p.snapped ? 0 : Math.max(0, Math.min(1, (cordDist - restDist) / 56));
    const sag = (1 - tension) * (p.snapped ? 18 : 14);

    if (cordPathRef.current) {
      let d: string;
      if (p.snapped) {
        // Gentle pendulum cord drape hanging down to the free plug end
        const cp1x = ax + 18 + (px - ax) * 0.25;
        const cp1y = ay + 6 + Math.max(0, p.plugVx * 1.4);
        const cp2x = px - 4 + p.plugVx * 1.8;
        const cp2y = Math.max(ay + 18, py - 14);
        d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${px.toFixed(1)} ${py.toFixed(1)}`;
      } else {
        const cp1x = ax + 34 * (1 - tension * 0.45);
        const cp1y = ay + sag * 0.45;
        const cp2x = px - 14 * (1 - tension * 0.35);
        const cp2y = Math.max(ay + sag * 0.9, py + 18 * (1 - tension * 0.55));
        d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${px.toFixed(1)} ${py.toFixed(1)}`;
      }
      cordPathRef.current.setAttribute("d", d);
    }

    if (plugGroupRef.current) {
      let deg = 0;
      if (p.snapped) {
        deg = Math.max(38, Math.min(125, 86 - p.plugVx * 5.2));
      } else if (!p.powered) {
        deg = 22;
      }
      plugGroupRef.current.setAttribute(
        "transform",
        `translate(${px.toFixed(2)}, ${py.toFixed(2)}) rotate(${deg.toFixed(1)})`
      );
    }
  }, []);

  const schedulePhysics = useCallback(() => {
    const p = physicsRef.current;
    if (p.rafId) return;

    const tick = () => {
      p.rafId = 0;

      // Smoothly spring Mac casing toward target offset when not directly pointer-driven
      if (!p.dragging) {
        const fx = (p.targetMacX - p.macX) * 0.19;
        const fy = (p.targetMacY - p.macY) * 0.19;
        p.macVx = (p.macVx + fx) * 0.72;
        p.macVy = (p.macVy + fy) * 0.72;
        p.macX += p.macVx;
        p.macY += p.macVy;
      }

      // Compute exact target position of the molded 2-prong plug tip
      const ax = BASE_ANCHOR_X + p.macX;
      const ay = BASE_ANCHOR_Y + p.macY;
      let targetPlugX = SOCKET_X;
      let targetPlugY = SOCKET_Y;

      if (p.snapped) {
        targetPlugX = ax + 18;
        targetPlugY = ay + 36;
      } else if (!p.powered) {
        targetPlugX = SOCKET_X - 10;
        targetPlugY = SOCKET_Y + 12;
      }

      const springK = p.snapped ? 0.12 : 0.28;
      const damping = p.snapped ? 0.84 : 0.68;
      p.plugVx = (p.plugVx + (targetPlugX - p.plugX) * springK) * damping;
      p.plugVy = (p.plugVy + (targetPlugY - p.plugY) * springK) * damping;
      p.plugX += p.plugVx;
      p.plugY += p.plugVy;

      paintRigGeometry();

      const macSettled =
        !p.dragging &&
        Math.abs(p.targetMacX - p.macX) < 0.05 &&
        Math.abs(p.targetMacY - p.macY) < 0.05 &&
        Math.abs(p.macVx) < 0.05 &&
        Math.abs(p.macVy) < 0.05;
      const plugSettled =
        Math.abs(targetPlugX - p.plugX) < 0.05 &&
        Math.abs(targetPlugY - p.plugY) < 0.05 &&
        Math.abs(p.plugVx) < 0.05 &&
        Math.abs(p.plugVy) < 0.05;

      if (p.dragging || !macSettled || !plugSettled) {
        p.rafId = window.requestAnimationFrame(tick);
      } else {
        p.macX = p.targetMacX;
        p.macY = p.targetMacY;
        p.macVx = 0;
        p.macVy = 0;
        p.plugX = targetPlugX;
        p.plugY = targetPlugY;
        p.plugVx = 0;
        p.plugVy = 0;
        paintRigGeometry();
      }
    };

    p.rafId = window.requestAnimationFrame(tick);
  }, [paintRigGeometry]);

  useEffect(() => {
    paintRigGeometry();
    return () => {
      if (physicsRef.current.rafId) {
        window.cancelAnimationFrame(physicsRef.current.rafId);
      }
    };
  }, [paintRigGeometry]);

  const handleMacPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement;
      const startedOnScreen = Boolean(target.closest("[data-mac-screen]"));
      e.preventDefault();
      const p = physicsRef.current;
      dragStartRef.current = {
        pointerX: e.clientX,
        pointerY: e.clientY,
        originX: p.macX,
        originY: p.macY,
        moved: false,
        startedOnScreen,
      };
      p.dragging = true;
      setDragging(true);
      schedulePhysics();
    },
    [schedulePhysics]
  );

  useEffect(() => {
    if (!dragging) return;

    const onMove = (e: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;
      const p = physicsRef.current;
      const dx = e.clientX - start.pointerX;
      const dy = e.clientY - start.pointerY;
      if (Math.hypot(dx, dy) > 4) {
        start.moved = true;
      }

      // Bounded safely inside the unclipped 300x184 stage
      const rawX = start.originX + dx;
      const rawY = start.originY + dy;
      const nextX = Math.max(-64, Math.min(54, rawX));
      const nextY = Math.max(-16, Math.min(40, rawY));

      p.macVx = nextX - p.macX;
      p.macVy = nextY - p.macY;
      p.macX = nextX;
      p.macY = nextY;
      p.targetMacX = nextX;
      p.targetMacY = nextY;

      if (!p.snapped && Math.hypot(nextX, nextY) > DETACH_PULL_THRESHOLD) {
        playMacAudio("snap");
        p.snapped = true;
        p.powered = false;
        // Organic elastic snap impulse so plug whips back cleanly toward the Mac
        p.plugVx = -4.8;
        p.plugVy = 2.4;
        setSnapped(true);
        setPowered(false);
      }

      paintRigGeometry();
      schedulePhysics();
    };

    const onUp = () => {
      const start = dragStartRef.current;
      const p = physicsRef.current;
      dragStartRef.current = null;
      p.dragging = false;
      setDragging(false);

      if (start && !start.moved && start.startedOnScreen && p.powered && !p.snapped) {
        playMacAudio("click");
        setThemeIdx((i) => (i + 1) % PHOSPHOR_THEMES.length);
        schedulePhysics();
        return;
      }

      if (!p.snapped) {
        p.targetMacX = 0;
        p.targetMacY = 0;
      }
      schedulePhysics();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, paintRigGeometry, schedulePhysics]);

  const handleReconnect = useCallback(() => {
    const p = physicsRef.current;
    playMacAudio("power");
    p.snapped = false;
    p.powered = true;
    p.targetMacX = 0;
    p.targetMacY = 0;
    setSnapped(false);
    setPowered(true);
    schedulePhysics();
  }, [schedulePhysics]);

  const handleOutletClick = useCallback(() => {
    const p = physicsRef.current;
    if (p.snapped) {
      handleReconnect();
      return;
    }
    playMacAudio("power");
    const nextPowered = !p.powered;
    p.powered = nextPowered;
    setPowered(nextPowered);
    schedulePhysics();
  }, [handleReconnect, schedulePhysics]);

  return (
    <div className="mini-mac-stage" data-snapped={snapped ? "true" : undefined}>
      <div className="mini-mac-rig">
        {/* Continuous live physics wire + molded 2-prong Macintosh AC plug */}
        <svg
          className="mini-mac-cord-svg"
          viewBox="0 0 300 184"
          fill="none"
          aria-hidden="true"
        >
          <path
            ref={cordPathRef}
            className={`mini-mac-cord-line${snapped ? " is-detached" : ""}`}
          />
          <g ref={plugGroupRef} className="mini-mac-plug-svg-group">
            {/* Molded plug housing & dual flat prongs */}
            <rect x="-11" y="-4" width="9" height="8" rx="2.5" className="mini-mac-plug-body-rect" />
            <rect x="-2" y="-2.4" width="4.5" height="1.4" rx="0.6" className="mini-mac-plug-prong" />
            <rect x="-2" y="1" width="4.5" height="1.4" rx="0.6" className="mini-mac-plug-prong" />
          </g>
        </svg>

        {/* Interactive Wall Socket Faceplate */}
        <button
          type="button"
          className={`mini-mac-outlet${powered && !snapped ? " is-live" : ""}`}
          onClick={handleOutletClick}
          aria-label={snapped ? "Plug Macintosh back in" : powered ? "Unplug Macintosh" : "Plug in Macintosh"}
          title={snapped ? "Plug back in" : powered ? "Click to unplug" : "Click to plug in"}
          data-cursor={snapped ? "Plug in" : powered ? "Unplug" : "Plug in"}
        >
          <span className="mini-mac-outlet-plate" aria-hidden="true">
            <span className="mini-mac-outlet-well">
              <span className="mini-mac-outlet-holes" />
            </span>
          </span>
        </button>

        {/* Hardware-styled docked replug switch matching the Macintosh 128K aesthetic */}
        <AnimatePresence>
          {snapped ? (
            <motion.button
              key="reconnect"
              type="button"
              className="mini-mac-replug-chip"
              onClick={handleReconnect}
              initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
              animate={isReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.94 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              data-cursor="Plug in"
            >
              <span className="mini-mac-replug-led" aria-hidden="true" />
              <span className="mini-mac-replug-text">PLUG IN</span>
            </motion.button>
          ) : null}
        </AnimatePresence>

        {/* Draggable Vintage Macintosh 128K Hardware */}
        <div
          ref={bodyRef}
          className={`mini-mac-body${dragging ? " is-dragging" : ""}`}
          onPointerDown={handleMacPointerDown}
          data-cursor="Drag"
        >
          <div className="mini-mac-casing">
            <div className="mini-mac-bezel-recess">
              <div
                className="mini-mac-crt"
                data-mac-screen="true"
                data-powered={powered ? "on" : "off"}
                title="Click screen to cycle CRT phosphor"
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
        </div>
      </div>
    </div>
  );
}
