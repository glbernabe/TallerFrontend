import type { Metadata } from "next";

export const SITE_NAME = "Auto-Talleres Orihuela";

export const SITE_URL = new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://www.autotalleresorihuela.es",
).origin;

export const DEFAULT_SOCIAL_IMAGE = {
    url: "/content/images/background/Trucks_display.webp",
    width: 1819,
    height: 1024,
    alt: "Camiones de Auto-Talleres Orihuela, Servicio Oficial Mercedes-Benz",
} as const;

export type SupportedLocale = "es" | "en" | "fr" | "de";

export type LocalizedPaths = Record<SupportedLocale, string>;

export type SocialImage = {
    url: string;
    width: number;
    height: number;
    alt: string;
};

type CreatePageMetadataOptions = {
    locale: string;
    title: string;
    description: string;
    canonical: string;
    languages?: LocalizedPaths;
    openGraphTitle?: string;
    openGraphDescription?: string;
    image?: SocialImage;
    imageAlt?: string;
    robots?: Metadata["robots"];
};

const OPEN_GRAPH_LOCALES: Record<SupportedLocale, string> = {
    es: "es_ES",
    en: "en_US",
    fr: "fr_FR",
    de: "de_DE",
};

/**
 * Genera los metadatos de una página pública con una estructura social común.
 * Cada página debe proporcionar su canonical y sus textos traducidos.
 * Se incluye siempre la imagen para evitar que un openGraph hijo elimine
 * accidentalmente la imagen heredada del layout raíz.
 */
export function createPageMetadata({
    locale,
    title,
    description,
    canonical,
    languages,
    openGraphTitle = title,
    openGraphDescription = description,
    image,
    imageAlt,
    robots,
}: CreatePageMetadataOptions): Metadata {
    const supportedLocale = (locale in OPEN_GRAPH_LOCALES
        ? locale
        : "es") as SupportedLocale;

    const languageAlternates = languages
        ? {
            ...languages,
            "x-default": languages.es,
        }
        : undefined;

    const socialImage: SocialImage = image ?? {
        ...DEFAULT_SOCIAL_IMAGE,
        alt: imageAlt ?? DEFAULT_SOCIAL_IMAGE.alt,
    };

    return {
        title,
        description,
        alternates: {
            canonical,
            ...(languageAlternates
                ? { languages: languageAlternates }
                : {}),
        },
        openGraph: {
            type: "website",
            siteName: SITE_NAME,
            locale: OPEN_GRAPH_LOCALES[supportedLocale],
            url: canonical,
            title: openGraphTitle,
            description: openGraphDescription,
            images: [socialImage],
        },
        twitter: {
            card: "summary_large_image",
            title: openGraphTitle,
            description: openGraphDescription,
            images: [socialImage.url],
        },
        ...(robots ? { robots } : {}),
    };
}
