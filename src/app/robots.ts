import type { MetadataRoute } from "next";
import { absolute, SITE_URL } from "@/lib/site";

// Personal pages are kept out with "noindex" on the page, which needs the page to stay crawlable.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Card pictures must stay readable, or shared links lose their preview.
      allow: ["/", "/api/cards/"],
      disallow: ["/api/", "/auth/", "/admin"],
    },
    sitemap: absolute("/sitemap.xml"),
    host: SITE_URL,
  };
}
