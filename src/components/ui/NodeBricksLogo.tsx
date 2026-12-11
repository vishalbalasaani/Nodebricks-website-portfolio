import Image from "next/image";
import { siteConfig } from "@/config/site";

interface NodeBricksLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md";
}

export function NodeBricksLogo({
  className = "",
  showWordmark = true,
  size = "sm",
}: NodeBricksLogoProps) {
  const isCompact = size === "sm";

  return (
    <span
      className={`inline-flex items-center select-none ${
        isCompact ? "gap-2" : "gap-3"
      } ${className}`}
    >
      <Image
        src={siteConfig.brand.logoSrc}
        alt={siteConfig.brand.logoAlt}
        width={28}
        height={30}
        priority
        className={
          isCompact ? "h-5 w-auto object-contain sm:h-[22px]" : "h-6 w-auto object-contain"
        }
      />
      {showWordmark && (
        <span
          className={`font-display font-semibold tracking-[-0.02em] text-[#F5F3EF] ${
            isCompact ? "text-[15px] sm:text-base" : "text-lg"
          }`}
        >
          NodeBricks
        </span>
      )}
    </span>
  );
}
