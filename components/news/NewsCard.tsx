import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { News } from "@/core/news/domain/News";

type NewsCardProps = {
    news: News;
    priority?: boolean;
};

export default async function NewsCard({
    news,
    priority = false,
}: NewsCardProps) {
    const t = await getTranslations("News");

    const card = (
        <article className="overflow-hidden rounded-2xl border border-black/10 bg-white">
            {news.image ? (
                <div className="relative aspect-[16/9] overflow-hidden bg-neutral-100">
                    <Image
                        src={news.image.url}
                        alt={news.image.alt}
                        fill
                        {...(priority
                            ? { preload: true, fetchPriority: "high" as const }
                            : { loading: "lazy" as const })}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                </div>
            ) : (
                <div className="flex aspect-[16/9] items-center justify-center bg-neutral-100 text-sm text-neutral-500">
                    {t("imageUnavailable")}
                </div>
            )}

            <div className="p-6">
                <h2 className="font-title text-2xl">{news.title}</h2>

                {news.summary && (
                    <p className="mt-3 font-text text-black/70">
                        {news.summary}
                    </p>
                )}

                <span className="mt-5 inline-flex items-center gap-2 font-text text-sm font-medium">
                    {news.externalUrl ? t("visitExternal") : t("externalLinkMissing")}
                    {news.externalUrl && (
                        <span aria-hidden="true">↗</span>
                    )}
                </span>
            </div>
        </article>
    );

    if (!news.externalUrl) {
        return card;
    }

    return (
        <a
            href={news.externalUrl}
            className="group block rounded-2xl transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            aria-label={`${news.title}. ${t("visitExternal")}`}
        >
            {card}
        </a>
    );
}
