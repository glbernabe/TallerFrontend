import type { MetadataRoute } from "next";

const SITE_URL = new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.autotalleresorihuela.es",
).origin;

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            // Las API no son contenido destinado a aparecer en Google.
            disallow: ["/api/"],
        },
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}
