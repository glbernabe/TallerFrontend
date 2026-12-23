import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { mbCorpoText, mbCorpoTitle } from "@/fonts/fonts";
import {
    DEFAULT_SOCIAL_IMAGE,
    SITE_NAME,
    SITE_URL,
    type SupportedLocale,
} from "@/lib/seo/metadata";

import "./globals.css";

const LOCALE_METADATA: Record<SupportedLocale, {
    openGraphLocale: string;
    defaultTitle: string;
    description: string;
    openGraphTitle: string;
    openGraphDescription: string;
    imageAlt: string;
}> = {
    es: {
        openGraphLocale: "es_ES",
        defaultTitle: "Servicio Oficial Mercedes-Benz en Orihuela",
        description:
            "Servicio Oficial Mercedes-Benz en Orihuela, Alicante. Mantenimiento, diagnosis y reparación de camiones, furgonetas y vehículos industriales.",
        openGraphTitle:
            "Auto-Talleres Orihuela | Servicio Oficial Mercedes-Benz",
        openGraphDescription:
            "Mantenimiento, diagnosis y reparación de vehículos industriales en Orihuela, Alicante.",
        imageAlt:
            "Camiones atendidos por Auto-Talleres Orihuela, Servicio Oficial Mercedes-Benz",
    },
    en: {
        openGraphLocale: "en_US",
        defaultTitle: "Mercedes-Benz Commercial Vehicle Service in Orihuela",
        description:
            "Authorised Mercedes-Benz service in Orihuela, Alicante. Maintenance, diagnostics and repairs for trucks, vans and commercial vehicles.",
        openGraphTitle:
            "Auto-Talleres Orihuela | Authorised Mercedes-Benz Service",
        openGraphDescription:
            "Maintenance, diagnostics and repairs for commercial vehicles in Orihuela, Alicante.",
        imageAlt:
            "Commercial vehicles serviced by Auto-Talleres Orihuela, Mercedes-Benz authorised service",
    },
    fr: {
        openGraphLocale: "fr_FR",
        defaultTitle: "Service Mercedes-Benz pour véhicules industriels à Orihuela",
        description:
            "Service agréé Mercedes-Benz à Orihuela, Alicante. Entretien, diagnostic et réparation de camions, fourgons et véhicules industriels.",
        openGraphTitle:
            "Auto-Talleres Orihuela | Service agréé Mercedes-Benz",
        openGraphDescription:
            "Entretien, diagnostic et réparation de véhicules industriels à Orihuela, Alicante.",
        imageAlt:
            "Véhicules industriels entretenus par Auto-Talleres Orihuela, service agréé Mercedes-Benz",
    },
    de: {
        openGraphLocale: "de_DE",
        defaultTitle: "Mercedes-Benz Nutzfahrzeugservice in Orihuela",
        description:
            "Autorisierter Mercedes-Benz-Service in Orihuela, Alicante. Wartung, Diagnose und Reparatur von Lkw, Transportern und Nutzfahrzeugen.",
        openGraphTitle:
            "Auto-Talleres Orihuela | Autorisierter Mercedes-Benz-Service",
        openGraphDescription:
            "Wartung, Diagnose und Reparatur von Nutzfahrzeugen in Orihuela, Alicante.",
        imageAlt:
            "Nutzfahrzeuge bei Auto-Talleres Orihuela, autorisierter Mercedes-Benz-Service",
    },
};

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocale();
    const localized =
        LOCALE_METADATA[locale as SupportedLocale] ?? LOCALE_METADATA.es;
    const localizedUrl = `/${locale}`;
    const socialImage = {
        ...DEFAULT_SOCIAL_IMAGE,
        alt: localized.imageAlt,
    };

    return {
        metadataBase: new URL(SITE_URL),
        applicationName: SITE_NAME,
        title: {
            default: localized.defaultTitle,
            template: "%s | Auto-Talleres Orihuela",
        },
        description: localized.description,
        authors: [{ name: SITE_NAME }],
        creator: SITE_NAME,
        publisher: SITE_NAME,
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                "max-image-preview": "large",
                "max-snippet": -1,
                "max-video-preview": -1,
            },
        },
        alternates: {
            canonical: localizedUrl,
        },
        openGraph: {
            type: "website",
            locale: localized.openGraphLocale,
            url: localizedUrl,
            siteName: SITE_NAME,
            title: localized.openGraphTitle,
            description: localized.openGraphDescription,
            images: [socialImage],
        },
        twitter: {
            card: "summary_large_image",
            title: localized.openGraphTitle,
            description: localized.openGraphDescription,
            images: [socialImage.url],
        },
        icons: {
            icon: "/content/icons/logo.svg",
        },
    };
}

const structuredData = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    "@id": `${SITE_URL}/#autotaller`,
    name: SITE_NAME,
    legalName: "Autotalleres Orihuela S.L.",
    taxID: "B03934908",
    description:
        "Servicio Oficial Mercedes-Benz especializado en mantenimiento, diagnosis y reparación de camiones, furgonetas y vehículos comerciales.",
    url: SITE_URL,
    telephone: "+34966744466",
    email: "orihuela.ato@autotalleresorihuela.es",
    image: `${SITE_URL}${DEFAULT_SOCIAL_IMAGE.url}`,
    address: {
        "@type": "PostalAddress",
        streetAddress: "Murcia-Alicante km28",
        postalCode: "03300",
        addressLocality: "Orihuela",
        addressRegion: "Alicante",
        addressCountry: "ES",
    },
    areaServed: [
        { "@type": "City", name: "Orihuela" },
        { "@type": "AdministrativeArea", name: "Vega Baja del Segura" },
        { "@type": "AdministrativeArea", name: "Alicante" },
        { "@type": "AdministrativeArea", name: "Región de Murcia" },
    ],
    sameAs: [
        "https://www.facebook.com/autotalleres.orihuela/?locale=es_ES",
        "https://www.instagram.com/autotalleresorihuela/",
        "https://www.linkedin.com/company/autotalleresorihuela/?originalSubdomain=es",
    ],
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const locale = await getLocale();

    return (
        <html
            lang={locale}
            className={`${mbCorpoText.variable} ${mbCorpoTitle.variable}`}
        >
            <body>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(structuredData),
                    }}
                />
                {children}
            </body>
        </html>
    );
}
