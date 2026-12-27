import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/baloo-bhaina-2";
import "./globals.css";
import { DailyPopup } from "@/components/daily-popup";
import { OnboardingGate } from "@/components/onboarding-gate";
import { LangSync } from "@/components/lang-sync";
import { ServiceWorker } from "@/components/service-worker";
import { SoundFX } from "@/components/sound";
import { SHARE_IMAGES } from "@/lib/seo";
import { SITE, SITE_URL } from "@/lib/site";

// No canonical link here: every page sets its own, or they would all claim to be the home page.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE.name,
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  keywords: SITE.keywords,
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "education",
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_IN",
    images: [{ url: SHARE_IMAGES.home, width: 1200, height: 630, alt: SITE.title }],
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description, images: [SHARE_IMAGES.home] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  verification: SITE.googleVerification ? { google: SITE.googleVerification } : undefined,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-[#e9e9e9] font-sans text-foreground antialiased">
        <OnboardingGate />
        {children}
        <DailyPopup />
        <ServiceWorker />
        <SoundFX />
        <LangSync />
      </body>
    </html>
  );
}
