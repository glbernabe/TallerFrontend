
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const isDev = process.env.NODE_ENV === "development";

const publicApiUrl = new URL(
    process.env.API_PUBLIC_URL ?? "http://localhost:8000",
);

if (
    (publicApiUrl.protocol !== "http:" && publicApiUrl.protocol !== "https:") ||
    publicApiUrl.username ||
    publicApiUrl.password ||
    publicApiUrl.search ||
    publicApiUrl.hash ||
    publicApiUrl.pathname !== "/"
) {
    throw new Error(
        "API_PUBLIC_URL debe contener únicamente el origen público de la API.",
    );
}

const publicApiOrigin = publicApiUrl.origin;

const publicApiProtocol: "http" | "https" =
    publicApiUrl.protocol === "https:" ? "https" : "http";

const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""};
    style-src 'self' 'unsafe-inline';
    img-src 'self' blob: data: ${publicApiOrigin};
    font-src 'self';
    connect-src 'self' ${publicApiOrigin};
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-src 'self' blob:;
    frame-ancestors 'none';
    media-src 'self';
    manifest-src 'self';
    worker-src 'self' blob:;
    ${isDev ? "" : "upgrade-insecure-requests;"}
`;

const allowLocalImageIp =
    process.env.ALLOW_LOCAL_IMAGE_IP === "true";

const nextConfig: NextConfig = {

    allowedDevOrigins: [
        "cgi-declare-continent-cast.trycloudflare.com",
    ],
    images: {
        // AVIF reduce normalmente el peso frente a WebP; WebP queda como alternativa.
        formats: ["image/avif", "image/webp"],
        qualities: [75, 100],

        // Nunca permitir direcciones IP locales desde producción.
        dangerouslyAllowLocalIP: isDev && allowLocalImageIp,

        remotePatterns: [
            {
                protocol: publicApiProtocol,
                hostname: publicApiUrl.hostname,
                port: publicApiUrl.port,
                pathname: "/api/public/archivos-multimedia/**",
            },
        ],
    },

    async headers() {
        return [
            {
                source: "/(.*)",
                headers: [
                    {
                        key: "Content-Security-Policy",
                        value: cspHeader.replace(/\s{2,}/g, " ").trim(),
                    },
                    {
                        key: "X-Content-Type-Options",
                        value: "nosniff",
                    },
                    {
                        key: "X-Frame-Options",
                        value: "SAMEORIGIN",
                    },
                    {
                        key: "Referrer-Policy",
                        value: "strict-origin-when-cross-origin",
                    },
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=()",
                    },
                ],
            },
        ];
    },
};

export default withNextIntl(nextConfig);
