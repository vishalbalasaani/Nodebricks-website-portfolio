"use client";

import {
  ArrowRight,
  Calendar,
  FileText,
  Lock,
  Plug,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ServiceItem } from "@/types/project";

// Exact inner LCD glass corners on public/images/services/nodebricks-laptop.png (1024x682)
const LAPTOP_W = 1024;
const LAPTOP_H = 682;
const SCREEN_VIRTUAL_W = 640;
const SCREEN_VIRTUAL_H = 406;

// Expanded slightly beneath the hardware bezel cutout on nodebricks-laptop.png (z-30)
const NORM_CORNERS = [
  { x: 57.5 / LAPTOP_W, y: 59 / LAPTOP_H }, // Top-Left
  { x: 697 / LAPTOP_W, y: 52.5 / LAPTOP_H }, // Top-Right
  { x: 763.3 / LAPTOP_W, y: 433.5 / LAPTOP_H }, // Bottom-Right
  { x: 121.5 / LAPTOP_W, y: 483.5 / LAPTOP_H }, // Bottom-Left
] as const;

type Point2D = { x: number; y: number };

/**
 * Computes an exact 2D projective homography mapping (0,0)-(srcW,srcH)
 * onto the 4 display corners of the stationary 3D MacBook Pro image.
 */
function computeMatrix3d(
  srcW: number,
  srcH: number,
  dst: [Point2D, Point2D, Point2D, Point2D]
): string {
  const src: Point2D[] = [
    { x: 0, y: 0 },
    { x: srcW, y: 0 },
    { x: srcW, y: srcH },
    { x: 0, y: srcH },
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const sx = src[i].x;
    const sy = src[i].y;
    const dx = dst[i].x;
    const dy = dst[i].y;

    A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
    b.push(dx);
    A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
    b.push(dy);
  }

  const n = 8;
  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) {
        maxRow = row;
      }
    }
    [A[col], A[maxRow]] = [A[maxRow], A[col]];
    [b[col], b[maxRow]] = [b[maxRow], b[col]];

    const pivot = A[col][col];
    if (Math.abs(pivot) < 1e-10) continue;

    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / pivot;
      for (let k = col; k < n; k++) {
        A[row][k] -= factor * A[col][k];
      }
      b[row] -= factor * b[col];
    }
  }

  const h = new Array<number>(9).fill(1);
  for (let row = n - 1; row >= 0; row--) {
    let sum = b[row];
    for (let k = row + 1; k < n; k++) {
      sum -= A[row][k] * h[k];
    }
    h[row] = sum / A[row][row];
  }

  const m = [
    h[0],
    h[3],
    0,
    h[6],
    h[1],
    h[4],
    0,
    h[7],
    0,
    0,
    1,
    0,
    h[2],
    h[5],
    0,
    1,
  ];

  return `matrix3d(${m.map((v) => Number(v.toFixed(8))).join(",")})`;
}

function ScreenTopBar({ ctaLabel = "Get Started" }: { ctaLabel?: string }) {
  return (
    <div className="relative z-10 flex items-center justify-between px-7 pt-7 pb-3">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-[2px] bg-[#F15A24]" />
        <span className="text-xs font-semibold tracking-tight text-[#F5F3EF]">
          Studio
        </span>
      </div>
      <div className="flex items-center gap-5 text-[11px] text-[#A6A29E]">
        <span>Work</span>
        <span>Services</span>
        <span>About</span>
        <span className="rounded-full bg-[#F15A24] px-3 py-1 text-[10px] font-semibold text-white">
          {ctaLabel}
        </span>
      </div>
    </div>
  );
}

/** Clean, minimal, realistic website screens inside the laptop glass */
function LaptopScreenContent({ serviceNumber }: { serviceNumber: string }) {
  switch (serviceNumber) {
    case "01":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0C] text-[#F5F3EF]">
          {/* Warm sculptural orange horizon arc */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-24 h-80 w-96 rounded-full opacity-90"
            style={{
              background:
                "radial-gradient(ellipse at 45% 45%, rgba(255, 106, 42, 0.52) 0%, rgba(241, 90, 36, 0.22) 38%, rgba(169, 46, 28, 0.08) 65%, transparent 80%)",
            }}
          />

          <ScreenTopBar ctaLabel="Contact" />

          <div className="relative z-10 my-auto max-w-[360px] px-7">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#F15A24]">
              Custom Website Design
            </p>
            <h4 className="mt-2.5 text-[28px] font-semibold leading-[1.1] tracking-tight">
              Websites That Grow Your{" "}
              <span className="text-[#F15A24]">Business.</span>
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-[#A6A29E]">
              Tailored visual design crafted around your brand and customers.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F15A24] px-4 py-1.5 text-[11px] font-semibold text-white">
                Explore Work
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-white/15 px-4 py-1.5 text-[11px] text-[#F5F3EF]">
                Learn More
              </span>
            </div>
          </div>

          <div className="h-5" />
        </div>
      );

    case "02":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0C] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-56 w-80 opacity-85"
            style={{
              background:
                "radial-gradient(ellipse at 65% 75%, rgba(241, 90, 36, 0.35) 0%, rgba(169, 46, 28, 0.08) 55%, transparent 80%)",
            }}
          />

          <ScreenTopBar />

          <div className="relative z-10 my-auto grid grid-cols-12 items-center gap-4 px-7">
            <div className="col-span-6 space-y-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Responsive Build
              </p>
              <h4 className="text-2xl font-semibold leading-[1.12] tracking-tight">
                Perfect on Every Screen.
              </h4>
              <p className="text-xs leading-relaxed text-[#A6A29E]">
                Seamless layout adaptation across desktop, tablet, and mobile.
              </p>
            </div>

            {/* Clean overlapping Desktop & Phone mockups */}
            <div className="relative col-span-6 flex items-end justify-end pt-2">
              <div className="w-[210px] overflow-hidden rounded-md border border-white/15 bg-[#121215] p-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[9px] text-[#A6A29E]">
                  <span className="font-semibold text-[#F5F3EF]">Desktop</span>
                  <span>1440px</span>
                </div>
                <div
                  className="mt-2.5 flex h-24 flex-col justify-end rounded-[4px] p-2.5"
                  style={{
                    background:
                      "linear-gradient(135deg, #1A120E 0%, rgba(241,90,36,0.42) 100%)",
                  }}
                >
                  <p className="text-[11px] font-semibold leading-tight">
                    Built for clarity.
                  </p>
                  <span className="mt-1.5 inline-block w-fit rounded-full bg-[#F15A24] px-2.5 py-0.5 text-[8px] font-semibold text-white">
                    Explore
                  </span>
                </div>
              </div>

              <div className="-ml-10 -mb-2 w-[78px] overflow-hidden rounded-lg border border-white/20 bg-[#0B0B0D] p-2 shadow-xl">
                <div className="mx-auto mb-1.5 h-1 w-5 rounded-full bg-white/15" />
                <div
                  className="flex h-20 flex-col justify-end rounded-[4px] p-1.5"
                  style={{
                    background:
                      "linear-gradient(145deg, #171210 0%, rgba(241,90,36,0.48) 100%)",
                  }}
                >
                  <p className="text-[8px] font-semibold leading-tight">
                    Mobile ready
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="h-5" />
        </div>
      );

    case "03":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0C] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-0 h-56 w-80 opacity-65"
            style={{
              background:
                "radial-gradient(ellipse at 80% 35%, rgba(241, 90, 36, 0.25) 0%, transparent 72%)",
            }}
          />

          <ScreenTopBar ctaLabel="Book Now" />

          <div className="relative z-10 my-auto space-y-5 px-7">
            <div className="max-w-[360px] space-y-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Website Functionality
              </p>
              <h4 className="text-2xl font-semibold leading-[1.12] tracking-tight">
                Features Built for Your Business.
              </h4>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  title: "Enquiry Forms",
                  sub: "Validated & fast",
                  Icon: FileText,
                  active: true,
                },
                {
                  title: "Booking Flows",
                  sub: "Simple scheduling",
                  Icon: Calendar,
                  active: false,
                },
                {
                  title: "Integrations",
                  sub: "Connected tools",
                  Icon: Plug,
                  active: false,
                },
              ].map(({ title, sub, Icon, active }) => (
                <div
                  key={title}
                  className={`rounded-lg border p-3.5 ${
                    active
                      ? "border-[#F15A24]/60 bg-[#F15A24]/10"
                      : "border-white/10 bg-[#121215]"
                  }`}
                >
                  <Icon
                    className="h-4 w-4 text-[#F15A24]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-xs font-semibold">{title}</p>
                  <p className="mt-0.5 text-[10px] text-[#A6A29E]">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 px-7 pb-5">
            <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-[#A6A29E]">
              <span>Custom Interactive Flows</span>
              <span className="text-[#F15A24]">Ready</span>
            </div>
          </div>
        </div>
      );

    case "04":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0C] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 bottom-6 h-56 w-56 opacity-75"
            style={{
              background:
                "radial-gradient(circle, rgba(241, 90, 36, 0.25) 0%, transparent 72%)",
            }}
          />

          <ScreenTopBar />

          <div className="relative z-10 my-auto grid grid-cols-12 items-center gap-6 px-7">
            <div className="col-span-6 space-y-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Performance Optimisation
              </p>
              <h4 className="text-2xl font-semibold leading-[1.12] tracking-tight">
                Fast, Smooth &amp; Reliable.
              </h4>
              <p className="text-xs leading-relaxed text-[#A6A29E]">
                Efficient assets and clean code for effortless browsing.
              </p>
            </div>

            <div className="col-span-6 flex justify-center">
              <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full border-4 border-white/10 bg-[#111114]">
                <svg
                  viewBox="0 0 120 120"
                  className="absolute inset-0 h-full w-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="#F15A24"
                    strokeWidth="6"
                    strokeDasharray="310 340"
                    strokeLinecap="round"
                  />
                </svg>
                <Zap className="h-5 w-5 text-[#F15A24]" aria-hidden="true" />
                <span className="mt-1.5 text-sm font-semibold">Optimised</span>
                <span className="text-[10px] text-[#A6A29E]">
                  Smooth Delivery
                </span>
              </div>
            </div>
          </div>

          <div className="h-5" />
        </div>
      );

    case "05":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0C] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-56 w-80 opacity-75"
            style={{
              background:
                "radial-gradient(ellipse at 70% 70%, rgba(241, 90, 36, 0.3) 0%, transparent 72%)",
            }}
          />

          <ScreenTopBar />

          <div className="relative z-10 my-auto grid grid-cols-12 items-center gap-4 px-7">
            <div className="col-span-5 space-y-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Website Redesign
              </p>
              <h4 className="text-2xl font-semibold leading-[1.12] tracking-tight">
                A Fresh Look for Your{" "}
                <span className="text-[#F15A24]">Business.</span>
              </h4>
            </div>

            <div className="relative col-span-7 flex items-center justify-end gap-2">
              {/* Before */}
              <div className="w-[126px] rounded-md border border-white/10 bg-[#1B1B1E] p-3 opacity-75">
                <span className="text-[9px] uppercase tracking-wider text-[#A6A29E]">
                  Before
                </span>
                <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                  <div className="h-2 w-4/5 rounded-sm bg-white/15" />
                  <div className="h-1.5 w-full rounded-sm bg-white/10" />
                  <div className="h-1.5 w-2/3 rounded-sm bg-white/10" />
                  <div className="mt-2 h-8 rounded-sm bg-white/10" />
                </div>
              </div>

              <ArrowRight
                className="h-4 w-4 shrink-0 text-[#F15A24]"
                aria-hidden="true"
              />

              {/* After */}
              <div
                className="w-[144px] rounded-md border border-[#F15A24]/60 p-3"
                style={{
                  background:
                    "linear-gradient(155deg, #16110F 0%, rgba(241,90,36,0.28) 100%)",
                }}
              >
                <span className="text-[9px] font-medium uppercase tracking-wider text-[#F15A24]">
                  After
                </span>
                <p className="mt-2 text-xs font-semibold leading-snug">
                  Modern Design
                </p>
                <p className="mt-1 text-[9px] text-[#A6A29E]">
                  Clean layout &amp; stronger clarity.
                </p>
                <span className="mt-2.5 inline-block rounded-full bg-[#F15A24] px-2.5 py-0.5 text-[8px] font-semibold text-white">
                  Explore
                </span>
              </div>
            </div>
          </div>

          <div className="h-5" />
        </div>
      );

    case "06":
    default:
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0A0A0C] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 bottom-4 h-56 w-72 opacity-70"
            style={{
              background:
                "radial-gradient(ellipse at 65% 55%, rgba(241, 90, 36, 0.28) 0%, transparent 72%)",
            }}
          />

          <ScreenTopBar ctaLabel="Support" />

          <div className="relative z-10 my-auto grid grid-cols-12 items-center gap-5 px-7">
            <div className="col-span-5 space-y-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Maintenance &amp; Support
              </p>
              <h4 className="text-2xl font-semibold leading-[1.12] tracking-tight">
                Always Up to Date.
              </h4>
              <p className="text-xs leading-relaxed text-[#A6A29E]">
                Ongoing updates, backups, and security care.
              </p>
            </div>

            <div className="col-span-7 rounded-lg border border-white/15 bg-[#121215] p-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <span className="text-xs font-semibold">Website Care</span>
                <RefreshCw
                  className="h-3.5 w-3.5 text-[#F15A24]"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md bg-[#18181C] p-2.5">
                  <RefreshCw
                    className="mx-auto h-3.5 w-3.5 text-[#F15A24]"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 text-[10px] font-medium">Updates</p>
                </div>
                <div className="rounded-md bg-[#18181C] p-2.5">
                  <ShieldCheck
                    className="mx-auto h-3.5 w-3.5 text-[#F15A24]"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 text-[10px] font-medium">Backups</p>
                </div>
                <div className="rounded-md bg-[#18181C] p-2.5">
                  <Lock
                    className="mx-auto h-3.5 w-3.5 text-[#F15A24]"
                    aria-hidden="true"
                  />
                  <p className="mt-1.5 text-[10px] font-medium">Security</p>
                </div>
              </div>

              <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-4/5 rounded-full bg-[#F15A24]" />
              </div>
            </div>
          </div>

          <div className="h-5" />
        </div>
      );
  }
}

interface ServiceLaptopShowcaseProps {
  services: ServiceItem[];
  activeIndex: number;
  direction?: 1 | -1;
}

/**
 * Single stationary 3D laptop showcase.
 * The physical laptop frame never moves, resizes, rotates, or reloads;
 * ONLY the perspective-mapped website screen inside the glass transitions.
 */
export function ServiceLaptopShowcase({
  services,
  activeIndex,
  direction = 1,
}: ServiceLaptopShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [matrix3d, setMatrix3d] = useState<string>("");

  const activeService = services[activeIndex] ?? services[0];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateMatrix = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dst: [Point2D, Point2D, Point2D, Point2D] = [
        { x: NORM_CORNERS[0].x * rect.width, y: NORM_CORNERS[0].y * rect.height },
        { x: NORM_CORNERS[1].x * rect.width, y: NORM_CORNERS[1].y * rect.height },
        { x: NORM_CORNERS[2].x * rect.width, y: NORM_CORNERS[2].y * rect.height },
        { x: NORM_CORNERS[3].x * rect.width, y: NORM_CORNERS[3].y * rect.height },
      ];

      setMatrix3d(computeMatrix3d(SCREEN_VIRTUAL_W, SCREEN_VIRTUAL_H, dst));
    };

    updateMatrix();
    const observer = new ResizeObserver(updateMatrix);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[660px]">
      {/* Stationary subtle warm lighting behind laptop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 46% 45%, rgba(241, 90, 36, 0.16) 0%, rgba(169, 46, 28, 0.06) 45%, rgba(11, 11, 11, 0) 75%)",
        }}
      />

      {/* Stationary Single Laptop Frame */}
      <div
        ref={stageRef}
        className="relative aspect-[1024/682] w-full select-none"
      >
        <Image
          src="/images/services/nodebricks-laptop.png"
          alt="NodeBricks laptop showcase"
          fill
          priority
          unoptimized
          sizes="(max-width: 768px) 95vw, (max-width: 1024px) 58vw, 660px"
          className="pointer-events-none relative z-30 object-contain"
        />

        {/* Single perspective-mapped display container tucked beneath hardware bezel (z-30) */}
        {matrix3d && (
          <div
            style={{
              width: `${SCREEN_VIRTUAL_W}px`,
              height: `${SCREEN_VIRTUAL_H}px`,
              transform: matrix3d,
              transformOrigin: "0 0",
            }}
            className="pointer-events-none absolute top-0 left-0 z-10 overflow-hidden rounded-t-[13px] rounded-b-[4px] bg-[#0A0A0C]"
          >
            {/* Stationary MacBook Pro camera notch */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 z-20 h-4 w-24 -translate-x-1/2 rounded-b-[5px] bg-[#050505]"
            />

            <div className="relative h-full w-full">
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={activeService.number}
                  custom={direction}
                  variants={{
                    enter: (dir: 1 | -1) => ({
                      opacity: 0,
                      y: dir * 14,
                      scale: 0.99,
                    }),
                    center: { opacity: 1, y: 0, scale: 1 },
                    exit: (dir: 1 | -1) => ({
                      opacity: 0,
                      y: dir * -10,
                      scale: 0.994,
                    }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    duration: 0.36,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute inset-0 h-full w-full will-change-transform"
                >
                  <LaptopScreenContent serviceNumber={activeService.number} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
