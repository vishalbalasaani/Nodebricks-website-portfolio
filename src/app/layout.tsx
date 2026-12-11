import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "NodeBricks — Web Design & Development",
    template: "%s | NodeBricks",
  },
  description:
    "NodeBricks designs and develops modern websites that look great, work smoothly and connect with your customers.",
  keywords: [
    "NodeBricks",
    "Web Design",
    "Website Development",
    "Responsive Web Design",
    "Business Websites",
  ],
  openGraph: {
    title: "NodeBricks — Web Design & Development",
    description:
      "We design and develop websites that look great, work smoothly and connect with your customers.",
    type: "website",
    siteName: "NodeBricks",
    images: [
      {
        url: "/icon-512.png",
        width: 512,
        height: 512,
        alt: "NodeBricks icon",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "NodeBricks — Web Design & Development",
    description:
      "We design and develop websites that look great, work smoothly and connect with your customers.",
    images: ["/icon-512.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.className} ${plusJakarta.variable} dark`}
    >
      <body className="min-h-screen bg-[#09090B] text-[#F4F4F5] antialiased">
        {children}
      </body>
    </html>
  );
}
