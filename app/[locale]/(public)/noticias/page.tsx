import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import NewsPageContent from "@/components/news/NewsPageContent";
import { getPathname } from "@/i18n/navigation";

import {
    getNewsPage,
} from "@/lib/news/newsDependencies";

type Props = {
    params: Promise<{
        locale: string;
    }>;
    searchParams: Promise<{
        page?: string;
    }>;
};

export async function generateMetadata({
    params,
}: Props): Promise<Metadata> {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "News",
    });
    const canonical = getPathname({ locale, href: "/noticias" });
    const languages = {
        es: getPathname({ locale: "es", href: "/noticias" }),
        en: getPathname({ locale: "en", href: "/noticias" }),
        fr: getPathname({ locale: "fr", href: "/noticias" }),
        de: getPathname({ locale: "de", href: "/noticias" }),
    };

    return {
        title: t("metadata.title"),
        description: t("metadata.description"),
        alternates: { canonical, languages },
        openGraph: {
            title: t("metadata.title"),
            description: t("metadata.description"),
            url: canonical,
            type: "website",
        },
    };
}

export default async function NoticiasPage({
    searchParams,
}: Props) {
    const t = await getTranslations("News");

    const params = await searchParams;

    const requestedPage = Number.parseInt(params.page ?? "1", 10);
    const page = Number.isInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const newsPage = await getNewsPage.execute(page);

    return (
        <main className="mx-auto max-w-7xl px-6 py-20">
            <header className="mb-12">
                <h1 className="font-title text-5xl">
                    {t("title")}
                </h1>

                <p
                    className="
                        mt-4
                        max-w-2xl
                        font-text
                        text-black/60
                    "
                >
                    {t("description")}
                </p>
            </header>

            <NewsPageContent
                newsPage={newsPage}
            />
        </main>
    );
}
