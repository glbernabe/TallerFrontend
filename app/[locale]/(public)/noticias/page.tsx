import { createPageMetadata } from "@/lib/seo/metadata";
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
    searchParams,
}: Props): Promise<Metadata> {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "News",
    });
    const query = await searchParams;
    const parsedPage = Number.parseInt(query.page ?? "1", 10);
    const currentPage = Number.isSafeInteger(parsedPage) && parsedPage > 1
        ? parsedPage
        : 1;
    const canonical = `${getPathname({ locale, href: "/noticias" })}${
        currentPage > 1 ? `?page=${currentPage}` : ""
    }`;

    return createPageMetadata({
        locale,
        title: t("metadata.title"),
        description: t("metadata.description"),
        canonical,
        robots: {
            index: locale === "es",
            follow: true,
        },
    });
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
