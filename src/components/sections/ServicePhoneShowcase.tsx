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

interface ServicePhoneShowcaseProps {
  services: ServiceItem[];
  activeIndex: number;
  direction?: 1 | -1;
}

// Natural dimensions of transparent 3D iPhone frame (/images/services/nodebricks-phone.png)
const PHONE_W = 576;
const PHONE_H = 890;

// Expanded slightly beneath the hardware bezel cutout on nodebricks-phone.png (z-30)
const NORM_CORNERS = [
  { x: 30 / PHONE_W, y: 12 / PHONE_H }, // Top-Left
  { x: 386 / PHONE_W, y: 40 / PHONE_H }, // Top-Right
  { x: 570 / PHONE_W, y: 824 / PHONE_H }, // Bottom-Right
  { x: 210 / PHONE_W, y: 856 / PHONE_H }, // Bottom-Left
] as const;

const SCREEN_VIRTUAL_W = 336;
const SCREEN_VIRTUAL_H = 710;

interface Point2D {
  x: number;
  y: number;
}

/** Computes a CSS matrix3d projective homography mapping (0,0)-(W,H) to 4 target bezel corners. */
function computeMatrix3d(srcW: number, srcH: number, dst: Point2D[]): string {
  const src: Point2D[] = [
    { x: 0, y: 0 },
    { x: srcW, y: 0 },
    { x: srcW, y: srcH },
    { x: 0, y: srcH },
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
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

    for (let j = col; j < n; j++) A[col][j] /= pivot;
    b[col] /= pivot;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }

  const [h0, h1, h2, h3, h4, h5, h6, h7] = b;
  const values = [
    h0, h3, 0, h6,
    h1, h4, 0, h7,
    0, 0, 1, 0,
    h2, h5, 0, 1,
  ].map((val) => (Math.abs(val) < 1e-12 ? 0 : Number(val.toFixed(9))));

  return `matrix3d(${values.join(",")})`;
}

function PhoneTopBar({ ctaLabel = "Get Started" }: { ctaLabel?: string }) {
  return (
    <div className="relative z-10 flex items-center justify-between border-b border-white/[0.08] px-6 pt-12 pb-3.5">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-[2px] bg-[#F15A24]" />
        <span className="text-[13px] font-semibold tracking-tight text-[#F5F3EF]">
          Studio
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[10px] text-[#A6A29E]">Work</span>
        <span className="rounded-full bg-[#F15A24] px-3 py-1 text-[10px] font-semibold text-white">
          {ctaLabel}
        </span>
      </div>
    </div>
  );
}

/**
 * Exact same six service screens shown on desktop, balanced top-to-bottom
 * across the entire 336x710 tilted mobile glass with zero empty bottom gap.
 */
function PhoneScreenContent({ serviceNumber }: { serviceNumber: string }) {
  switch (serviceNumber) {
    case "01":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0B0E] text-[#F5F3EF]">
          {/* Warm sculptural orange horizon filling bottom cleanly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -bottom-16 h-80 w-88 rounded-full opacity-95"
            style={{
              background:
                "radial-gradient(ellipse at 45% 45%, rgba(255, 106, 42, 0.56) 0%, rgba(241, 90, 36, 0.25) 42%, rgba(169, 46, 28, 0.1) 68%, transparent 82%)",
            }}
          />

          <PhoneTopBar ctaLabel="Contact" />

          <div className="relative z-10 my-auto px-6">
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#F15A24]">
              Custom Website Design
            </p>
            <h4 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-tight">
              Websites That Grow Your{" "}
              <span className="text-[#F15A24]">Business.</span>
            </h4>
            <p className="mt-4 text-[13px] leading-relaxed text-[#A6A29E]">
              Tailored visual design crafted around your brand and customers.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F15A24] px-4 py-2 text-[11px] font-semibold text-white">
                Explore Work
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-white/20 px-4 py-2 text-[11px] text-[#F5F3EF]">
                Learn More
              </span>
            </div>
          </div>

          <div className="relative z-10 px-6 pb-8">
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A6A29E]">
              <span>Bespoke UI &amp; Identity</span>
              <span className="text-[#F15A24]">Studio</span>
            </div>
          </div>
        </div>
      );

    case "02":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0B0E] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-72 w-80 opacity-85"
            style={{
              background:
                "radial-gradient(ellipse at 65% 75%, rgba(241, 90, 36, 0.35) 0%, rgba(169, 46, 28, 0.08) 55%, transparent 80%)",
            }}
          />

          <PhoneTopBar />

          <div className="relative z-10 my-auto space-y-5 px-6">
            <div className="space-y-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Responsive Build
              </p>
              <h4 className="text-[28px] font-semibold leading-[1.1] tracking-tight">
                Perfect on Every Screen.
              </h4>
              <p className="text-[13px] leading-relaxed text-[#A6A29E]">
                Seamless layout adaptation across desktop, tablet, and mobile.
              </p>
            </div>

            <div className="relative pt-1 pb-2">
              <div className="w-[228px] overflow-hidden rounded-lg border border-white/15 bg-[#131317] p-3.5">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[10px] text-[#A6A29E]">
                  <span className="font-semibold text-[#F5F3EF]">Desktop</span>
                  <span>1440px</span>
                </div>
                <div
                  className="mt-3 flex h-28 flex-col justify-end rounded-[4px] p-3"
                  style={{
                    background:
                      "linear-gradient(135deg, #1A120E 0%, rgba(241,90,36,0.42) 100%)",
                  }}
                >
                  <p className="text-[13px] font-semibold leading-tight">
                    Built for clarity.
                  </p>
                  <span className="mt-2 inline-block w-fit rounded-full bg-[#F15A24] px-3 py-1 text-[9px] font-semibold text-white">
                    Explore
                  </span>
                </div>
              </div>

              <div className="absolute right-0 -bottom-2 w-[104px] overflow-hidden rounded-xl border border-white/20 bg-[#0B0B0D] p-2.5 shadow-xl">
                <div className="mx-auto mb-2 h-1 w-6 rounded-full bg-white/15" />
                <div
                  className="flex h-24 flex-col justify-end rounded-[4px] p-2"
                  style={{
                    background:
                      "linear-gradient(145deg, #171210 0%, rgba(241,90,36,0.48) 100%)",
                  }}
                >
                  <p className="text-[10px] font-semibold leading-tight">
                    Mobile ready
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 px-6 pb-8">
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A6A29E]">
              <span>Mobile · Tablet · Desktop</span>
              <span className="text-[#F15A24]">Adaptive</span>
            </div>
          </div>
        </div>
      );

    case "03":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0B0E] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-72 w-80 opacity-75"
            style={{
              background:
                "radial-gradient(ellipse at 70% 80%, rgba(241, 90, 36, 0.28) 0%, transparent 72%)",
            }}
          />

          <PhoneTopBar ctaLabel="Book Now" />

          <div className="relative z-10 my-auto space-y-5 px-6">
            <div className="space-y-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Website Functionality
              </p>
              <h4 className="text-[28px] font-semibold leading-[1.1] tracking-tight">
                Features Built for Your Business.
              </h4>
            </div>

            <div className="space-y-3">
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
                  className={`flex items-center gap-3.5 rounded-xl border p-4 ${
                    active
                      ? "border-[#F15A24]/60 bg-[#F15A24]/10"
                      : "border-white/10 bg-[#131317]"
                  }`}
                >
                  <Icon
                    className="h-5 w-5 shrink-0 text-[#F15A24]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[14px] font-semibold">{title}</p>
                    <p className="mt-0.5 text-[11px] text-[#A6A29E]">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 px-6 pb-8">
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A6A29E]">
              <span>Custom Interactive Flows</span>
              <span className="text-[#F15A24]">Ready</span>
            </div>
          </div>
        </div>
      );

    case "04":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0B0E] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-6 h-72 w-72 opacity-80"
            style={{
              background:
                "radial-gradient(circle, rgba(241, 90, 36, 0.3) 0%, transparent 72%)",
            }}
          />

          <PhoneTopBar />

          <div className="relative z-10 my-auto space-y-6 px-6">
            <div className="space-y-2.5">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Performance Optimisation
              </p>
              <h4 className="text-[28px] font-semibold leading-[1.1] tracking-tight">
                Fast, Smooth &amp; Reliable.
              </h4>
              <p className="text-[13px] leading-relaxed text-[#A6A29E]">
                Efficient assets and clean code for effortless browsing.
              </p>
            </div>

            <div className="flex justify-center pt-2">
              <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 border-white/10 bg-[#121216]">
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
                <Zap className="h-6 w-6 text-[#F15A24]" aria-hidden="true" />
                <span className="mt-2 text-base font-semibold">Optimised</span>
                <span className="text-[11px] text-[#A6A29E]">
                  Smooth Delivery
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 px-6 pb-8">
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A6A29E]">
              <span>Lightweight Assets</span>
              <span className="text-[#F15A24]">Fast Load</span>
            </div>
          </div>
        </div>
      );

    case "05":
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0B0E] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-72 w-80 opacity-80"
            style={{
              background:
                "radial-gradient(ellipse at 70% 75%, rgba(241, 90, 36, 0.32) 0%, transparent 72%)",
            }}
          />

          <PhoneTopBar />

          <div className="relative z-10 my-auto space-y-5 px-6">
            <div className="space-y-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Website Redesign
              </p>
              <h4 className="text-[28px] font-semibold leading-[1.1] tracking-tight">
                A Fresh Look for Your{" "}
                <span className="text-[#F15A24]">Business.</span>
              </h4>
            </div>

            <div className="space-y-3">
              {/* Before */}
              <div className="rounded-xl border border-white/10 bg-[#1B1B1E] p-3.5 opacity-75">
                <span className="text-[10px] uppercase tracking-wider text-[#A6A29E]">
                  Before
                </span>
                <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                  <div className="h-2.5 w-4/5 rounded-sm bg-white/15" />
                  <div className="h-2 w-full rounded-sm bg-white/10" />
                  <div className="mt-2 h-6 rounded-sm bg-white/10" />
                </div>
              </div>

              {/* After */}
              <div
                className="rounded-xl border border-[#F15A24]/60 p-4"
                style={{
                  background:
                    "linear-gradient(155deg, #16110F 0%, rgba(241,90,36,0.28) 100%)",
                }}
              >
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#F15A24]">
                  After
                </span>
                <p className="mt-2 text-sm font-semibold leading-snug">
                  Modern Design
                </p>
                <p className="mt-1 text-[11px] text-[#A6A29E]">
                  Clean layout &amp; stronger clarity.
                </p>
                <span className="mt-3 inline-block rounded-full bg-[#F15A24] px-3 py-1 text-[10px] font-semibold text-white">
                  Explore
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 px-6 pb-8">
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A6A29E]">
              <span>Modernised Hierarchy</span>
              <span className="text-[#F15A24]">Upgraded</span>
            </div>
          </div>
        </div>
      );

    case "06":
    default:
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0B0B0E] text-[#F5F3EF]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-4 h-72 w-80 opacity-75"
            style={{
              background:
                "radial-gradient(ellipse at 65% 65%, rgba(241, 90, 36, 0.3) 0%, transparent 72%)",
            }}
          />

          <PhoneTopBar ctaLabel="Support" />

          <div className="relative z-10 my-auto space-y-5 px-6">
            <div className="space-y-2">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#F15A24]">
                Maintenance &amp; Support
              </p>
              <h4 className="text-[28px] font-semibold leading-[1.1] tracking-tight">
                Always Up to Date.
              </h4>
              <p className="text-[13px] leading-relaxed text-[#A6A29E]">
                Ongoing updates, backups, and security care.
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#131317] p-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-[13px] font-semibold">Website Care</span>
                <RefreshCw
                  className="h-4 w-4 text-[#F15A24]"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[#1A1A20] p-3">
                  <RefreshCw
                    className="mx-auto h-4 w-4 text-[#F15A24]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[11px] font-medium">Updates</p>
                </div>
                <div className="rounded-lg bg-[#1A1A20] p-3">
                  <ShieldCheck
                    className="mx-auto h-4 w-4 text-[#F15A24]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[11px] font-medium">Backups</p>
                </div>
                <div className="rounded-lg bg-[#1A1A20] p-3">
                  <Lock
                    className="mx-auto h-4 w-4 text-[#F15A24]"
                    aria-hidden="true"
                  />
                  <p className="mt-2 text-[11px] font-medium">Security</p>
                </div>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-4/5 rounded-full bg-[#F15A24]" />
              </div>
            </div>
          </div>

          <div className="relative z-10 px-6 pb-8">
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-[#A6A29E]">
              <span>Ongoing Care &amp; Fixes</span>
              <span className="text-[#F15A24]">Active</span>
            </div>
          </div>
        </div>
      );
  }
}

/**
 * Mobile-only stationary 3D iPhone showcase.
 * The physical phone frame never rotates, resizes, or swaps during scrolling—only
 * the screen pixels inside the measured tilted bezel crossfade cleanly.
 */
export function ServicePhoneShowcase({
  services,
  activeIndex,
  direction = 1,
}: ServicePhoneShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [matrix3d, setMatrix3d] = useState<string>("");

  const activeService = services[activeIndex] ?? services[0];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateTransform = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const corners: Point2D[] = NORM_CORNERS.map((pt) => ({
        x: pt.x * rect.width,
        y: pt.y * rect.height,
      }));

      setMatrix3d(
        computeMatrix3d(SCREEN_VIRTUAL_W, SCREEN_VIRTUAL_H, corners)
      );
    };

    updateTransform();
    const observer = new ResizeObserver(updateTransform);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[min(276px,35svh)] sm:max-w-[min(296px,38svh)]">
      {/* Subtle warm ambient backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 48%, rgba(241, 90, 36, 0.14) 0%, rgba(169, 46, 28, 0.05) 45%, rgba(9, 9, 11, 0) 75%)",
        }}
      />

      {/* Stationary Single 3D iPhone Frame */}
      <div
        ref={stageRef}
        className="relative aspect-[576/890] w-full select-none"
      >
        <Image
          src="/images/services/nodebricks-phone.png"
          alt="NodeBricks mobile service showcase"
          fill
          priority
          unoptimized
          sizes="(max-width: 768px) 290px, 290px"
          className="pointer-events-none relative z-30 object-contain"
        />

        {matrix3d && (
          <div
            style={{
              width: `${SCREEN_VIRTUAL_W}px`,
              height: `${SCREEN_VIRTUAL_H}px`,
              transform: matrix3d,
              transformOrigin: "0 0",
              borderRadius: "34px",
            }}
            className="pointer-events-none absolute top-0 left-0 z-10 overflow-hidden bg-[#0B0B0E]"
          >
            {/* Stationary Dynamic Island pill matching physical iPhone glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-1/2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-[#040405]"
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
                  <PhoneScreenContent serviceNumber={activeService.number} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
