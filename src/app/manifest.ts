import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name}: Odisha GK Quiz`,
    short_name: SITE.name,
    description: SITE.description,
    lang: "en-IN",
    categories: ["education", "games"],
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Today’s quiz", url: "/daily", icons: [{ src: "/icons/192.png", sizes: "192x192" }] },
      { name: "Practice", url: "/practice", icons: [{ src: "/icons/192.png", sizes: "192x192" }] },
      { name: "District battles", url: "/challenges", icons: [{ src: "/icons/192.png", sizes: "192x192" }] },
    ],
  };
}
