import type { Project } from "@/types/project";

/**
 * Central project registry for NodeBricks.
 */
export const projects: Project[] = [
  {
    id: "mysa-cafe",
    name: "MYSA CAFÉ",
    category: "Website Design & Development",
    description:
      "Thoughtfully sourced beans, expertly roasted for a richer, kinder coffee experience.",
    coverImage: "/images/projects/mysa-cafe-desktop.png",
    desktopImage: "/images/projects/mysa-cafe-desktop.png",
    mobileImage: "/images/projects/mysa-cafe-mobile.png",
    liveUrl: "https://mysa-cafe.vercel.app/",
    technologies: [],
    projectStatus: "live",
  },
  {
    id: "the-solar-company",
    name: "The Solar Company",
    category: "Website Design & Development",
    description:
      "Sustainable clean energy solutions, solar installations, and environmental change.",
    coverImage: "/images/projects/solar-company-desktop.png",
    desktopImage: "/images/projects/solar-company-desktop.png",
    mobileImage: "/images/projects/solar-company-mobile.png",
    liveUrl: "https://solar-company-pi.vercel.app/",
    technologies: [],
    projectStatus: "live",
  },
  {
    id: "crescent-developments",
    name: "Crescent Developments",
    category: "Website Design & Development",
    description:
      "Discover premium residential communities designed for contemporary living by Crescent Developments.",
    coverImage: "/images/projects/crescent-desktop.png",
    desktopImage: "/images/projects/crescent-desktop.png",
    mobileImage: "/images/projects/crescent-mobile.png",
    liveUrl: "https://real-estate-psi-amber.vercel.app/",
    technologies: [],
    projectStatus: "live",
  },
  {
    id: "nutri-kitchen",
    name: "Nutri Kitchen",
    category: "Website Design & Development",
    description:
      "Fresh oat bowls made with real ingredients, packed with nutrition and prepared fresh every day.",
    coverImage: "/images/projects/nutri-home-desktop.png",
    desktopImage: "/images/projects/nutri-home-desktop.png",
    mobileImage: "/images/projects/nutri-home-mobile.png",
    alternateDesktopImage: "/images/projects/nutri-menu-desktop.png",
    alternateMobileImage: "/images/projects/nutri-menu-mobile.png",
    liveUrl: "https://nutri-kitchen.vercel.app/",
    technologies: [],
    projectStatus: "live",
  },
];
