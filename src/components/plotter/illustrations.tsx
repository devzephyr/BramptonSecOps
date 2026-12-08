"use client";

import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const PLOTTER_FONT_STYLE: React.CSSProperties = {
  overflow: "visible",
  fontFamily: "var(--font-inter), sans-serif",
  fontOpticalSizing: "auto",
  fontSynthesis: "none",
  fontWeight: 400,
};

const WAIT_HATCH_D =
  "M340 148L352 136 M340 160L364 136 M340 172L376 136 M348 176L388 136 M360 176L400 136 M372 176L412 136 M384 176L424 136 M396 176L436 136 M408 176L436 148 M420 176L436 160 M432 176L436 172";

// Exact parametric rounded-left lane bar path. When rightEdgeOwned is true
// (touching the vertical Release bar at x=436), the right vertical segment is
// omitted so each coincident edge keeps one stroke owner.
function laneBarPath(
  xStart: number,
  xEnd: number,
  yTop: number,
  yBot: number,
  r: number,
  rightEdgeOwned: boolean,
): string {
  const clampedEnd = Math.max(xStart + r, xEnd);
  if (rightEdgeOwned) {
    return `M${xStart + r} ${yTop}H${clampedEnd}M${clampedEnd} ${yBot}H${xStart + r}A${r} ${r} 0 0 1 ${xStart} ${yBot - r}V${yTop + r}A${r} ${r} 0 0 1 ${xStart + r} ${yTop}`;
  }
  return `M${xStart + r} ${yTop}H${clampedEnd}V${yBot}H${xStart + r}A${r} ${r} 0 0 1 ${xStart} ${yBot - r}V${yTop + r}A${r} ${r} 0 0 1 ${xStart + r} ${yTop}Z`;
}

function easeOutCubic(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return 1 - (1 - u) ** 3;
}

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

interface ReleaseFrame {
  app1End: number;
  waitReveal: number;
  app2End: number;
  releaseLine: number;
  dockLit: boolean;
}

const STATIC_RELEASE_FRAME: ReleaseFrame = {
  app1End: 340,
  waitReveal: 96,
  app2End: 436,
  releaseLine: 50,
  dockLit: true,
};

// Cycle (7.2s):
// 0.0-1.4s: Approver 01 advances 244->340 (2u) while Approver 02 advances 244->340
// 1.4-3.0s: Approver 01 holds at 340 and hatched Wait fills 340->436 while Approver 02 finishes 340->436 (4u)
// 3.0-3.6s: Both passkeys meet Release (x=436); release line extends 436->486 to Dock
// 3.6-6.6s: 3.0s readable hold on the complete static composition
// 6.6-7.2s: Clean reset to next cycle
function sampleReleaseFrame(elapsedMs: number): ReleaseFrame {
  const cycle = 7200;
  const t = (elapsedMs % cycle) / 1000;

  if (t >= 3.6 && t < 6.6) {
    return STATIC_RELEASE_FRAME;
  }

  if (t >= 6.6) {
    const k = 1 - easeOutCubic((t - 6.6) / 0.6);
    return {
      app1End: 254 + 86 * k,
      waitReveal: 96 * k,
      app2End: 254 + 182 * k,
      releaseLine: 50 * k,
      dockLit: false,
    };
  }

  const p1 = easeOutCubic(clamp01(t / 1.4));
  const pWait = easeOutCubic(clamp01((t - 1.35) / 1.15));
  const p2 = easeOutCubic(clamp01(t / 3.0));
  const pRel = easeOutCubic(clamp01((t - 3.0) / 0.55));

  return {
    app1End: 254 + 86 * p1,
    waitReveal: 96 * pWait,
    app2End: 254 + 182 * p2,
    releaseLine: 50 * pRel,
    dockLit: pRel >= 0.96,
  };
}

export function TwoPersonReleaseDiagram({
  className,
}: {
  className?: string;
}): React.ReactElement {
  const uid = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [frame, setFrame] = useState<ReleaseFrame>(STATIC_RELEASE_FRAME);

  useEffect(() => {
    const node = svgRef.current;
    if (!node || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let inView = true;
    let startTime = performance.now();
    // Start at the readable hold (3.8s) so initial hydration never flashes blank
    const initialOffsetMs = 3800;

    function stopToStatic() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setFrame(STATIC_RELEASE_FRAME);
    }

    function tick(now: number) {
      if (motionQuery.matches || document.hidden || !inView) {
        rafId = 0;
        return;
      }
      setFrame(sampleReleaseFrame(now - startTime + initialOffsetMs));
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (motionQuery.matches || document.hidden || !inView || rafId) return;
      startTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
              if (inView) {
                start();
              } else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.15 },
          )
        : null;

    observer?.observe(node);

    const onMotionChange = () => {
      if (motionQuery.matches) {
        stopToStatic();
      } else {
        start();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        start();
      }
    };

    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);

    if (!motionQuery.matches) {
      start();
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer?.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const app2TouchesJoin = frame.app2End >= 435.5;
  const app1Path = laneBarPath(244, frame.app1End, 136, 176, 10, false);
  const app2Path = laneBarPath(
    244,
    frame.app2End,
    264,
    304,
    10,
    app2TouchesJoin,
  );
  const waitEnd = +(340 + frame.waitReveal).toFixed(2);
  const relEnd = +(436 + frame.releaseLine).toFixed(2);
  const clipId = `${uid}-wait-clip`;
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <svg
      ref={svgRef}
      data-plotter=""
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="butt"
      strokeLinejoin="round"
      viewBox="0 0 560 440"
      style={PLOTTER_FONT_STYLE}
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className={cn("h-auto w-full text-foreground", className)}
    >
      <title id={titleId}>Two passkeys, one shared release</title>
      <desc id={descId}>
        A change request passes a callback on file, splits into two independent
        approver tracks, and waits until both passkeys reach a single vertical
        release bar before moving the dock.
      </desc>
      <defs>
        <clipPath id={clipId}>
          <rect
            x="340"
            y="135"
            width={Math.max(0, frame.waitReveal)}
            height="42"
          />
        </clipPath>
      </defs>

      {/* Construction guides and centerlines */}
      <g data-plotter-role="centerline">
        <path d="M244 120V128M244 184V256M244 312V320" />
        <path d="M236 220H428" />
      </g>
      <g data-plotter-role="guide">
        <path d="M340 184V256" />
      </g>

      {/* Hatched wait interval (clipped cleanly to active wait progress) */}
      {frame.waitReveal > 0.5 && (
        <>
          <g clipPath={`url(#${clipId})`}>
            <path data-plotter-role="hatch" d={WAIT_HATCH_D} />
          </g>
          <path
            data-plotter-role="secondary"
            d={`M340 136H${waitEnd}M340 176H${waitEnd}`}
          />
        </>
      )}

      {/* Subtle highlight on Dock circle only once both passkeys meet Release */}
      {frame.dockLit && (
        <circle
          cx="496"
          cy="220"
          r="10"
          fill="currentColor"
          stroke="none"
          fillOpacity="var(--plotter-opacity-highlight, 0.055)"
          data-plotter-fill="highlight"
        />
      )}

      {/* Primary construction */}
      <g data-plotter-role="primary">
        <path d="M56 220H68M80 220H142M154 220H180" />
        <circle cx="74" cy="220" r="6" />
        <circle cx="148" cy="220" r="6" />
        <path d="M180 220A32 32 0 0 0 212 188A32 32 0 0 1 244 156" />
        <path d="M180 220A32 32 0 0 1 212 252A32 32 0 0 0 244 284" />
        <path d={app1Path} />
        <path d={app2Path} />
        <path d="M436 120V320" />
        {frame.releaseLine > 0.5 && <path d={`M436 220H${relEnd}`} />}
        <circle cx="496" cy="220" r="10" />
      </g>

      {/* Secondary leaders & arrowhead */}
      <g data-plotter-role="leader">
        <path d="M175 188H185M180 183V193" />
        <path d="M180 188L202.63 210.63" />
        <path d="M388 184V195" />
        {frame.releaseLine > 42 && <path d="M480 216L486 220L480 224" />}
      </g>

      {/* Dimensions */}
      <g>
        <path data-plotter-role="guide" d="M244 86L244 56 M436 86L436 56" />
        <path
          data-plotter-role="dimension"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          d="M244 64L326 64 M354 64L436 64 M240 68L248 60 M432 68L440 60"
        />
        <text
          x="340"
          y="67"
          fill="currentColor"
          stroke="none"
          fontSize={10}
          fontWeight={400}
          opacity={0.5}
          textAnchor="middle"
        >
          4u
        </text>
        <path
          data-plotter-role="guide"
          d="M244 312L244 368 M340 312L340 368"
        />
        <path
          data-plotter-role="dimension"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          d="M244 360L278 360 M306 360L340 360 M240 364L248 356 M336 364L344 356"
        />
        <text
          x="292"
          y="363"
          fill="currentColor"
          stroke="none"
          fontSize={10}
          fontWeight={400}
          opacity={0.5}
          textAnchor="middle"
        >
          2u
        </text>
      </g>

      {/* Labels */}
      <g
        fill="currentColor"
        stroke="none"
        fontSize={11}
        fontWeight={400}
        opacity={0.72}
      >
        <text x="74" y="248" textAnchor="middle">
          Request
        </text>
        <text x="148" y="248" textAnchor="middle">
          Callback
        </text>
        <text x="292" y="160" textAnchor="middle">
          Approver 01
        </text>
        <text x="340" y="288" textAnchor="middle">
          Approver 02
        </text>
        <text x="436" y="108" textAnchor="middle">
          Release
        </text>
        <text x="496" y="248" textAnchor="middle">
          Dock
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        fontSize={10}
        fontWeight={400}
        opacity={0.5}
      >
        <text x="170" y="180" textAnchor="end">
          R32
        </text>
        <text x="388" y="209" textAnchor="middle">
          Wait
        </text>
        <text x="244" y="108" textAnchor="middle">
          Start
        </text>
      </g>
    </svg>
  );
}

export function ReceiptUnverifiedDiagram({
  className,
  decorative = true,
}: {
  className?: string;
  decorative?: boolean;
}): React.ReactElement {
  return (
    <svg
      data-plotter=""
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="butt"
      strokeLinejoin="round"
      viewBox="0 0 560 440"
      style={PLOTTER_FONT_STYLE}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? "presentation" : "img"}
      className={cn("h-auto w-full text-foreground", className)}
    >
      <g data-plotter-role="guide">
        <path d="M88 236H100 M460 236H472 M88 292H100 M460 292H472 M108 300V314 M164 300V314 M180 300V314 M236 300V314 M252 300V314 M308 300V314 M252 214V228 M324 300V314 M380 300V314 M324 214V228 M396 300V314 M452 300V314" />
      </g>
      <g data-plotter-role="absent">
        <rect x="252" y="236" width="56" height="56" rx="6" />
      </g>
      <g data-plotter-role="secondary">
        <path d="M272 264H288M280 256V272" />
      </g>
      <g data-plotter-role="transfer">
        <path d="M280 226L280 144" />
        <path
          strokeDasharray="none"
          d="M275.757359 221.757359L280 226L284.242641 221.757359"
        />
      </g>
      <g data-plotter-role="primary">
        <rect x="216" y="96" width="128" height="40" rx="20" />
        <circle cx="236" cy="116" r="5" />
        <rect x="108" y="236" width="56" height="56" rx="6" />
        <rect x="180" y="236" width="56" height="56" rx="6" />
        <rect x="324" y="236" width="56" height="56" rx="6" />
        <rect x="396" y="236" width="56" height="56" rx="6" />
      </g>
      <g data-plotter-role="secondary">
        <path d="M120 274H152M126 280H146" />
        <path d="M192 274H224M198 280H218" />
        <path d="M336 274H368M342 280H362" />
        <path d="M408 274H440M414 280H434" />
      </g>
      <g>
        <path data-plotter-role="guide" d="M216 88L216 56 M344 88L344 56" />
        <path
          data-plotter-role="dimension"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          d="M216 64L344 64 M212 68L220 60 M340 68L348 60"
        />
        <text
          x="280"
          y="56"
          fill="currentColor"
          stroke="none"
          fontSize={10}
          fontWeight={400}
          opacity={0.5}
          textAnchor="middle"
        >
          Verification link
        </text>
        <path data-plotter-role="guide" d="M252 300L252 340 M308 300L308 340" />
        <path
          data-plotter-role="dimension"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          d="M252 332L308 332 M248 336L256 328 M304 336L312 328"
        />
        <text
          x="280"
          y="324"
          fill="currentColor"
          stroke="none"
          fontSize={10}
          fontWeight={400}
          opacity={0.5}
          textAnchor="middle"
        >
          u
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        fontSize={11}
        fontWeight={400}
        opacity={0.72}
      >
        <text x="288" y="120" textAnchor="middle">
          Token
        </text>
        <text x="136" y="262" textAnchor="middle">
          R-01
        </text>
        <text x="208" y="262" textAnchor="middle">
          R-02
        </text>
        <text x="352" y="262" textAnchor="middle">
          R-04
        </text>
        <text x="424" y="262" textAnchor="middle">
          R-05
        </text>
        <text x="108" y="218">
          Issued receipts
        </text>
        <text x="280" y="372" textAnchor="middle">
          0 matches
        </text>
      </g>
    </svg>
  );
}

export function ReceiptUnverifiedCompact({
  className,
}: {
  className?: string;
}): React.ReactElement {
  return (
    <svg
      data-plotter=""
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="butt"
      strokeLinejoin="round"
      viewBox="92 80 376 228"
      aria-hidden="true"
      role="presentation"
      className={cn("h-auto w-44 text-foreground", className)}
    >
      <g data-plotter-role="absent">
        <rect
          x="252"
          y="236"
          width="56"
          height="56"
          rx="6"
          strokeDasharray="2 2"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g data-plotter-role="secondary">
        <path d="M272 264H288M280 256V272" vectorEffect="non-scaling-stroke" />
      </g>
      <g data-plotter-role="transfer">
        <path
          d="M280 226L280 144"
          strokeDasharray="2 2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          strokeDasharray="none"
          d="M275.757359 221.757359L280 226L284.242641 221.757359"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g data-plotter-role="primary">
        <rect
          x="216"
          y="96"
          width="128"
          height="40"
          rx="20"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="236"
          cy="116"
          r="5"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="108"
          y="236"
          width="56"
          height="56"
          rx="6"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="180"
          y="236"
          width="56"
          height="56"
          rx="6"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="324"
          y="236"
          width="56"
          height="56"
          rx="6"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="396"
          y="236"
          width="56"
          height="56"
          rx="6"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

export function RouteInterruptedDiagram({
  className,
  decorative = true,
}: {
  className?: string;
  decorative?: boolean;
}): React.ReactElement {
  return (
    <svg
      data-plotter=""
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="butt"
      strokeLinejoin="round"
      viewBox="0 0 560 440"
      style={PLOTTER_FONT_STYLE}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? "presentation" : "img"}
      className={cn("h-auto w-full text-foreground", className)}
    >
      <g data-plotter-role="guide">
        <path d="M88 284H96M88 300H96M104 308V316M168 308V320M304 108H312M456 140H464M304 300H312M456 300H464" />
      </g>
      <g data-plotter-role="centerline">
        <path d="M312 204H360M408 204H456" />
        <path d="M384 96V186M384 222V312" />
      </g>
      <g data-plotter-role="absent">
        <path d="M320 192V108H416L448 140V300H320V216" />
        <path d="M416 108V140H448" />
        <circle cx="320" cy="204" r="8" />
        <path d="M280 196H312M280 212H312" />
      </g>
      <g data-plotter-role="primary">
        <path d="M104 284H168A32 32 0 0 0 200 252V244A48 48 0 0 1 248 196H272" />
        <path d="M104 300H168A48 48 0 0 0 216 252V244A32 32 0 0 1 248 212H272" />
        <path d="M104 284V300M272 196V212" />
      </g>
      <g data-plotter-role="leader">
        <path d="M162 252H174M168 246V258" />
        <path d="M242 244H254M248 238V250" />
        <path d="M214.06 210.06L188 184H158" />
        <path d="M208.06 210.06H214.06V204.06" />
      </g>
      <g>
        <path data-plotter-role="guide" d="M272 188L272 74 M320 100L320 74" />
        <path
          data-plotter-role="dimension"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          d="M272 82L320 82 M268 86L276 78 M316 86L324 78"
        />
        <text
          x="296"
          y="74"
          fill="currentColor"
          stroke="none"
          fontSize={10}
          fontWeight={400}
          opacity={0.5}
          textAnchor="middle"
        >
          u
        </text>
        <path data-plotter-role="guide" d="M320 308L320 344 M448 308L448 344" />
        <path
          data-plotter-role="dimension"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          d="M320 336L448 336 M316 340L324 332 M444 340L452 332"
        />
        <text
          x="384"
          y="328"
          fill="currentColor"
          stroke="none"
          fontSize={10}
          fontWeight={400}
          opacity={0.5}
          textAnchor="middle"
        >
          Destination
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        fontSize={11}
        fontWeight={400}
        opacity={0.72}
      >
        <text x="104" y="330">
          Request
        </text>
        <text x="384" y="208" textAnchor="middle" fontSize={12}>
          404
        </text>
      </g>
      <g
        fill="currentColor"
        stroke="none"
        fontSize={10}
        fontWeight={400}
        opacity={0.5}
      >
        <text x="152" y="187" textAnchor="end">
          R48
        </text>
        <text x="384" y="368" textAnchor="middle">
          No page at this address
        </text>
      </g>
    </svg>
  );
}

export function QueueClearCompact({
  className,
}: {
  className?: string;
}): React.ReactElement {
  return (
    <svg
      data-plotter=""
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="butt"
      strokeLinejoin="round"
      viewBox="120 96 320 248"
      aria-hidden="true"
      role="presentation"
      className={cn("h-auto w-36 text-foreground", className)}
    >
      <g data-plotter-role="primary">
        <rect
          x="136"
          y="112"
          width="288"
          height="216"
          rx="12"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g data-plotter-role="absent">
        <rect
          x="154"
          y="130"
          width="252"
          height="48"
          rx="8"
          strokeDasharray="2 2"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="154"
          y="196"
          width="252"
          height="48"
          rx="8"
          strokeDasharray="2 2"
          vectorEffect="non-scaling-stroke"
        />
        <rect
          x="154"
          y="262"
          width="252"
          height="48"
          rx="8"
          strokeDasharray="2 2"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g data-plotter-role="secondary">
        <circle
          cx="178"
          cy="154"
          r="8"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M198 149H286M198 159H252"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}
