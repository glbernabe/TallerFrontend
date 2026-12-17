import type { MetadataRoute } from "next";

const LOCALES = ["es", "en", "fr", "de"] as const;

type Locale = (typeof LOCALES)[number];

type LocalizedPaths = Record<Locale, string>;

type ChangeFrequency = "weekly" | "monthly" | "yearly";

type LocalizedPage = {
    paths: LocalizedPaths;
    changeFrequency: ChangeFrequency;
    priority: number;
};

export const revalidate = 3600;

const LOCALIZED_PAGES: LocalizedPage[] = [
    // Inicio
    {
        paths: {
            es: "/",
            en: "/",
            fr: "/",
            de: "/",
        },
        changeFrequency: "weekly",
        priority: 1,
    },

    // Servicios
    {
        paths: {
            es: "/servicios",
            en: "/services",
            fr: "/services",
            de: "/dienstleistungen",
        },
        changeFrequency: "monthly",
        priority: 0.9,
    },

    // Recambios: particulares
    {
        paths: {
            es: "/servicios/recambios/particulares",
            en: "/services/spare-parts/individuals",
            fr: "/services/pieces-detachees/particuliers",
            de: "/dienstleistungen/ersatzteile/privatkunden",
        },
        changeFrequency: "monthly",
        priority: 0.7,
    },

    // Recambios: profesionales (no indexable hasta disponer de contenido propio)
    // Se mantiene fuera del sitemap mientras comparte el contenido de particulares.

    // Taller: Presupuesto
    {
        paths: {
            es: "/servicios/taller/presupuestos",
            en: "/services/workshop/quotes",
            fr: "/services/atelier/devis",
            de: "/dienstleistungen/werkstatt/kostenvoranschlag",
        },
        changeFrequency: "monthly",
        priority: 0.8,
    },

    // Taller: Cita previa
    {
        paths: {
            es: "/servicios/taller/cita-previa",
            en: "/services/workshop/appointment",
            fr: "/services/atelier/rendez-vous",
            de: "/dienstleistungen/werkstatt/termin",
        },
        changeFrequency: "monthly",
        priority: 0.8,
    },

    // Taller: Flotistas
    {
        paths: {
            es: "/servicios/taller/flotistas",
            en: "/services/workshop/fleet-operators",
            fr: "/services/atelier/gestion-de-flotte",
            de: "/dienstleistungen/werkstatt/flottenmanagement",
        },
        changeFrequency: "monthly",
        priority: 0.8,
    },

    // Contacto
    {
        paths: {
            es: "/sobre-nosotros/contacto",
            en: "/about-us/contact",
            fr: "/a-propos/contact",
            de: "/ueber-uns/kontakt",
        },
        changeFrequency: "monthly",
        priority: 0.9,
    },

    // Historia
    {
        paths: {
            es: "/sobre-nosotros/historia",
            en: "/about-us/history",
            fr: "/a-propos/histoire",
            de: "/ueber-uns/geschichte",
        },
        changeFrequency: "yearly",
        priority: 0.6,
    },

    // Listado de noticias
    {
        paths: {
            es: "/noticias",
            en: "/news",
            fr: "/actualites",
            de: "/nachrichten",
        },
        changeFrequency: "weekly",
        priority: 0.8,
    },

    // Trabaja con nosotros
    {
        paths: {
            es: "/trabaja-con-nosotros",
            en: "/work-with-us",
            fr: "/rejoignez-nous",
            de: "/arbeiten-bei-uns",
        },
        changeFrequency: "monthly",
        priority: 0.6,
    },

    // Aviso legal
    {
        paths: {
            es: "/legal",
            en: "/legal-notice",
            fr: "/mentions-legales",
            de: "/impressum",
        },
        changeFrequency: "yearly",
        priority: 0.3,
    },

    // Política de privacidad
    {
        paths: {
            es: "/privacidad",
            en: "/privacy-policy",
            fr: "/politique-de-confidentialite",
            de: "/datenschutz",
        },
        changeFrequency: "yearly",
        priority: 0.3,
    },

    // Política de cookies
    {
        paths: {
            es: "/cookies",
            en: "/cookie-policy",
            fr: "/politique-de-cookies",
            de: "/cookie-richtlinie",
        },
        changeFrequency: "yearly",
        priority: 0.3,
    },
];

function localizedUrl(
    baseUrl: string,
    locale: Locale,
    pathname: string
): string {
    const path =
        pathname === "/"
            ? ""
            : `/${pathname.replace(/^\/+/, "")}`;

    return `${baseUrl}/${locale}${path}`;
}

function createLocalizedEntries(
    baseUrl: string,
    page: LocalizedPage
): MetadataRoute.Sitemap {
    const languages: Record<Locale, string> = {
        es: localizedUrl(baseUrl, "es", page.paths.es),
        en: localizedUrl(baseUrl, "en", page.paths.en),
        fr: localizedUrl(baseUrl, "fr", page.paths.fr),
        de: localizedUrl(baseUrl, "de", page.paths.de),
    };

    return LOCALES.map((locale) => ({
        url: languages[locale],
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
            languages,
        },
    }));
}

/**
 * Obtiene las noticias publicadas para añadir sus URL al sitemap.
 * Si la API no está disponible, conserva las entradas estáticas.
 */
async function getNewsEntries(
    baseUrl: string
): Promise<MetadataRoute.Sitemap> {
    try {
        const { getPublishedNews } = await import(
            "@/lib/news/newsDependencies"
        );

        // Una única ejecución del caso de uso evita volver a descargar todo
        // el catálogo por cada página del sitemap.
        const news = await getPublishedNews.execute();

        // Next.js y los buscadores admiten un máximo de 50.000 URL.
        const uniqueNews = new Map<string, (typeof news)[number]>();

        for (const article of news.slice(0, 49_900)) {
            const slug = article.slug?.trim();

            if (slug) {
                uniqueNews.set(slug, article);
            }
        }

        return Array.from(uniqueNews.keys()).map((slug) => ({
            // El contenido no está internacionalizado todavía: solo listamos español.
            url: `${baseUrl}/es/noticias/${encodeURIComponent(slug)}`,
            changeFrequency: "monthly",
            priority: 0.6,
        }));
    } catch (error) {
        console.error(
            "No se pudieron cargar las noticias para el sitemap:",
            error,
        );

        return [];
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = (
        process.env.NEXT_PUBLIC_SITE_URL ??
        "https://www.autotalleresorihuela.es"
    ).replace(/\/+$/, "");

    const staticEntries = LOCALIZED_PAGES.flatMap((page) =>
        createLocalizedEntries(baseUrl, page)
    );

    const newsEntries = await getNewsEntries(baseUrl);

    return [
        ...staticEntries,
        ...newsEntries,
    ];
}
