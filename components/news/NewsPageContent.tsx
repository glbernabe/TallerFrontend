import { getTranslations } from "next-intl/server";

import NewsGrid from "./NewsGrid";
import NewsPagination from "./NewsPagination";

import type { NewsPage } from "@/core/news/domain/NewsPage";

type Props = {
    newsPage: NewsPage;
};

export default async function NewsPageContent({
    newsPage,
}: Props) {
    const t = await getTranslations("News");


    if (newsPage.total === 0 || newsPage.items.length === 0) {
        return (
            <section
                className="
                mx-auto
                w-full
                max-w-5xl
                border
                border-white/15
                bg-black
                px-6
                py-12
                text-center
                sm:px-10
                md:py-14
            "
                role="status"
                aria-live="polite"
            >
                <div className="mx-auto max-w-3xl">
                    <h2
                        className="
                        font-title
                        text-4xl
                        font-normal
                        leading-tight
                        text-white
                        sm:text-5xl
                        md:text-6xl
                    "
                    >
                        {t("empty.title")}
                    </h2>

                    <p
                        className="
                        mx-auto
                        mt-5
                        max-w-2xl
                        font-text
                        text-base
                        leading-7
                        text-white/70
                        md:text-lg
                        md:leading-8
                    "
                    >
                        {t("empty.description")}
                    </p>
                </div>
            </section>
        );
    }

    return (
        <>
            <NewsGrid news={newsPage.items} />
            <NewsPagination
                currentPage={newsPage.page}
                pageCount={newsPage.pageCount}
            />
        </>
    );
}
