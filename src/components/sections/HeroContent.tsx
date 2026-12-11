"use client";

import { ArrowRight } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { scrollToSection } from "@/lib/smoothScroll";

export function HeroContent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Gentle scroll-linked depth as the user leaves Hero toward About (desktop, tablet, mobile)
  const y = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const opacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.32]);

  return (
    <motion.div
      ref={containerRef}
      style={shouldReduceMotion ? undefined : { y, opacity }}
      className="max-w-[1040px] will-change-transform"
    >
      <MotionReveal>
        <h1
          id="hero-heading"
          className="font-display text-[clamp(2.35rem,10.6vw,3.2rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F4F5] sm:text-[clamp(2.35rem,5.4vw,4.65rem)] sm:leading-[1.06]"
        >
          <span className="block sm:whitespace-nowrap">
            <span className="block whitespace-nowrap sm:inline">Your Business </span>
            <span className="block whitespace-nowrap sm:inline">Deserves a</span>
          </span>
          <span className="block whitespace-nowrap text-[#F15A24]">
            Better Website.
          </span>
        </h1>
      </MotionReveal>

      <MotionReveal delay={0.05}>
        <p className="mt-5 max-w-[540px] text-[17px] leading-[1.6] text-[#A1A1AA] sm:mt-6 sm:text-[18px] sm:leading-[1.65]">
          We design and develop websites that look great, work smoothly and
          connect with your customers.
        </p>
      </MotionReveal>

      <MotionReveal delay={0.1}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            href="#projects"
            variant="primary"
            size="md"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("projects");
            }}
          >
            <span>Explore Our Work</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Button>
        </div>
      </MotionReveal>
    </motion.div>
  );
}
