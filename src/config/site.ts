export interface HeroMediaConfig {
  /** Place video files under public/videos/hero/ and reference as "/videos/hero/hero.mp4" */
  videoSrc: string | null;
  /** Place image files under public/images/hero/ and reference as "/images/hero/hero.jpg" */
  imageSrc: string | null;
  /** Optional poster image shown before video playback */
  posterSrc: string | null;
  alt: string;
}

export interface ContactChannel {
  id: string;
  label: string;
  whatsappDigits: string;
  telNumber: string;
}

export const siteConfig = {
  name: "NodeBricks",
  description:
    "NodeBricks designs and develops modern websites for businesses.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000"),
  brand: {
    logoSrc: "/images/logo/nodebricks-logo.png",
    logoAlt: "NodeBricks logo",
  },
  heroMedia: {
    videoSrc: "/videos/hero/nodebricks-hero-4k.mp4",
    imageSrc: "/images/hero/hero-poster.jpg",
    posterSrc: "/images/hero/hero-poster.jpg",
    alt: "NodeBricks website design showcase",
  } satisfies HeroMediaConfig,
  aboutMedia: {
    videoSrc: "/videos/about/nodebricks-about-4k.mp4",
    imageSrc: "/images/about/about-poster.jpg",
    posterSrc: "/images/about/about-poster.jpg",
    alt: "Orbital website screens animation showcase",
  } satisfies HeroMediaConfig,
  contact: {
    whatsappMessage:
      "Hi NodeBricks, I'd like to discuss a website project.",
    channels: [
      {
        id: "primary",
        label: "Primary Contact",
        whatsappDigits: "919059157090",
        telNumber: "+919059157090",
      },
      {
        id: "secondary",
        label: "Alternative Contact",
        whatsappDigits: "918520936604",
        telNumber: "+918520936604",
      },
    ] satisfies ContactChannel[],
  },
  navigation: [
    { label: "Home", href: "#home", id: "home" },
    { label: "About", href: "#about", id: "about" },
    { label: "Projects", href: "#projects", id: "projects" },
    { label: "Services", href: "#services", id: "services" },
    { label: "Contact", href: "#contact", id: "contact" },
  ] as const,
} as const;

export function getWhatsAppLink(digits: string): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(
    siteConfig.contact.whatsappMessage
  )}`;
}
