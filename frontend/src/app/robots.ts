import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /_next/ must stay crawlable: it serves the CSS, JS and optimised images.
        disallow: ["/api/", "/admin/", "/private/"],
      },
    ],
    sitemap: "https://www.scaliify.com/sitemap.xml",
  };
}
