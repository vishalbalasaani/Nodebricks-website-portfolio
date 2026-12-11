export type ProjectStatus = "live" | "demo" | "concept";

export interface Project {
  id: string;
  name: string;
  category: string;
  description: string;
  coverImage: string | null;
  desktopImage: string | null;
  mobileImage: string | null;
  alternateDesktopImage?: string | null;
  alternateMobileImage?: string | null;
  liveUrl: string | null;
  technologies: string[];
  projectStatus: ProjectStatus;
}

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  comment: string;
  iconName:
    | "layout"
    | "smartphone"
    | "sliders"
    | "gauge"
    | "refresh"
    | "wrench";
}
