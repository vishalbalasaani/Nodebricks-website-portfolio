import type { ReactNode } from "react";

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  className?: string;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      {eyebrow && (
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#F15A24]">
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className="font-display text-3xl font-semibold leading-[1.14] tracking-[-0.02em] text-[#F4F4F5] sm:text-4xl"
      >
        {title}
      </h2>
      {description && (
        <p className="max-w-lg text-base leading-[1.65] text-[#A1A1AA]">
          {description}
        </p>
      )}
    </div>
  );
}
