"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Project } from "@/types/project";

interface DeviceProjectMockupProps {
  project?: Project;
  isActive?: boolean;
  label?: string;
}

/**
 * Renders a front-facing MacBook Pro + iPhone mockup floating directly
 * on the dark background without any card container.
 * Supports optional secondary screens (e.g. Home <-> Menu transition)
 * mapped strictly inside the measured laptop and phone bezels.
 */
export function DeviceProjectMockup({
  project,
  isActive = true,
  label,
}: DeviceProjectMockupProps) {
  const [showAlternate, setShowAlternate] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const primaryDesktop = project?.desktopImage || project?.coverImage || null;
  const primaryMobile = project?.mobileImage || primaryDesktop;
  const altDesktop = project?.alternateDesktopImage || null;
  const altMobile = project?.alternateMobileImage || null;

  const hasAlternate = Boolean(altDesktop || altMobile);

  useEffect(() => {
    if (!isActive || !hasAlternate) {
      const resetTimer = window.setTimeout(() => setShowAlternate(false), 0);
      return () => window.clearTimeout(resetTimer);
    }

    const timer = window.setInterval(() => {
      setShowAlternate((prev) => !prev);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [hasAlternate, isActive]);

  const showingAlt = isActive && hasAlternate && showAlternate;

  return (
    <div className="relative aspect-[1024/682] w-full select-none">
      {/* Transparent MacBook Pro + iPhone Mockup */}
      <Image
        src="/images/projects/device-mockup.png"
        alt={
          project
            ? `${project.name} desktop and mobile preview`
            : (label ?? "Project showcase mockup")
        }
        fill
        priority={isActive}
        unoptimized
        sizes="(max-width: 768px) 92vw, (max-width: 1200px) 68vw, 720px"
        className="pointer-events-none object-contain"
      />

      {/* Laptop Screen Area (106..765 x 99..510 on 1024x682) */}
      <div
        style={{
          left: "10.3516%",
          top: "14.5161%",
          width: "64.3555%",
          height: "60.2639%",
        }}
        className="absolute z-10 overflow-hidden rounded-t-[4px] rounded-b-[2px] bg-[#0B0B0D]"
      >
        {primaryDesktop ? (
          <>
            <motion.div
              animate={{ opacity: showingAlt && altDesktop ? 0 : 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
              }
              className="absolute inset-0"
            >
              <Image
                src={primaryDesktop}
                alt={`${project?.name ?? "Project"} desktop home view`}
                fill
                priority={isActive}
                unoptimized
                sizes="(max-width: 768px) 62vw, 480px"
                className="object-cover object-top"
              />
            </motion.div>
            {altDesktop && (
              <motion.div
                initial={false}
                animate={{ opacity: showingAlt ? 1 : 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
                }
                className="pointer-events-none absolute inset-0 z-10"
              >
                <Image
                  src={altDesktop}
                  alt={`${project?.name ?? "Project"} desktop menu view`}
                  fill
                  priority={isActive}
                  unoptimized
                  sizes="(max-width: 768px) 62vw, 480px"
                  className="object-cover object-top"
                />
              </motion.div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_75%_65%_at_50%_35%,rgba(241,90,36,0.12)_0%,rgba(14,14,17,0.98)_75%)] px-6 text-center">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F15A24]/80" />
            <p className="mt-2.5 text-[11px] font-medium tracking-wide text-[#A1A1AA] sm:text-xs">
              Desktop Preview
            </p>
          </div>
        )}
      </div>

      {/* iPhone Screen Area (814..991 x 165..546 on 1024x682) */}
      <div
        style={{
          left: "79.4922%",
          top: "24.1935%",
          width: "17.2852%",
          height: "55.8651%",
          borderRadius: "13% / 6%",
        }}
        className="absolute z-10 overflow-hidden bg-[#0B0B0D]"
      >
        {/* Dynamic Island Pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[2.6%] left-1/2 z-20 h-[3%] w-[28%] -translate-x-1/2 rounded-full bg-[#050505]"
        />

        {primaryMobile ? (
          <>
            <motion.div
              animate={{ opacity: showingAlt && altMobile ? 0 : 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
              }
              className="absolute inset-0"
            >
              <Image
                src={primaryMobile}
                alt={`${project?.name ?? "Project"} mobile home view`}
                fill
                priority={isActive}
                unoptimized
                sizes="(max-width: 768px) 18vw, 140px"
                className="object-cover object-top"
              />
            </motion.div>
            {altMobile && (
              <motion.div
                initial={false}
                animate={{ opacity: showingAlt ? 1 : 0 }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
                }
                className="pointer-events-none absolute inset-0 z-10"
              >
                <Image
                  src={altMobile}
                  alt={`${project?.name ?? "Project"} mobile menu view`}
                  fill
                  priority={isActive}
                  unoptimized
                  sizes="(max-width: 768px) 18vw, 140px"
                  className="object-cover object-top"
                />
              </motion.div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_85%_70%_at_50%_35%,rgba(241,90,36,0.12)_0%,rgba(14,14,17,0.98)_75%)] px-2 text-center">
            <span className="h-1 w-1 rounded-full bg-[#F15A24]/80" />
            <p className="mt-2 text-[9px] font-medium text-[#A1A1AA] sm:text-[10px]">
              Mobile
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
