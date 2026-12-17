import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import {
    getNewsBySlug,
} from "@/lib/news/newsDependencies";
import { getPathname } from "@/i18n/navigation";

type Props = {
    params: Promise<{
        locale: string;
        slug: string;
    }>;
};

export async function generateMetadata({
    params,
}: Props): Promise<Metadata> {
    const {locale, slug} = await params;

    const news =
        await getNewsBySlug.execute(
            slug
        );

    if (!news) {
        return {};
    }

    // Los artículos solo están publicados en español por ahora.
    // Las rutas de otros idiomas no deben indexarse como si fueran traducciones.
    const canonical = getPathname({
        locale: "es",
        href: { pathname: "/noticias/[slug]", params: { slug } },
    });

    return {
        title: news.title,
        description: news.summary ?? undefined,
        alternates: { canonical },
        ...(locale !== "es"
            ? { robots: { index: false, follow: true } }
            : {}),
        openGraph: {
            title: news.title,
            description: news.summary ?? undefined,
            url: canonical,
            type: "article",
        },
    };
}

export default async function NewsDetailPage({
    params,
}: Props) {
    const {slug} = await params;
    const t = await getTranslations("News");

    const news =
        await getNewsBySlug.execute(
            slug
        );

    if (!news) {
        notFound();
    }

    return (
        <main className="mx-auto max-w-4xl px-6 py-20">
            <article>
                <p
                    className="
                        font-text
                        text-sm
                        uppercase
                        tracking-[0.15em]
                        text-black/50
                    "
                >
                    {t("title")}
                </p>

                <h1
                    className="
                        mt-5
                        font-title
                        text-5xl
                        leading-tight
                        md:text-7xl
                    "
                >
                    {news.title}
                </h1>

                {news.summary && (
                    <p
                        className="
                            mt-6
                            text-xl
                            leading-8
                            text-black/60
                        "
                    >
                        {news.summary}
                    </p>
                )}

                {news.image && (
                    <div className="relative mt-12 aspect-[16/9] overflow-hidden">
                        {/* Aquí irá tu componente de imagen */}
                    </div>
                )}

                <div className="mt-12">
                    {/* Aquí renderizamos Cuerpo */}
                </div>
            </article>
        </main>
    );
}
