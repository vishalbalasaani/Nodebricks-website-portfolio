import { siteConfig } from "@/config/site";
import { CurrentYear } from "@/components/ui/CurrentYear";
import { NodeBricksLogo } from "@/components/ui/NodeBricksLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#242428] bg-[#09090B] text-[#F4F4F5]">
      <div className="mx-auto max-w-[1160px] px-5 py-5 sm:px-8 sm:py-7 lg:px-10">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <a href="#home" aria-label="NodeBricks home" className="inline-block">
            <NodeBricksLogo />
          </a>

          <p className="text-xs text-[#A1A1AA]">
            © <CurrentYear /> {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
