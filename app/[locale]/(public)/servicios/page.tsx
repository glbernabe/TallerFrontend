import { createPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import Services from "@/components/sections/Services";
import MainButton from "@/components/ui/MainButton";
import { getPathname } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("ServicesMetadata");
    const locale = await getLocale();
    const canonical = getPathname({ locale, href: "/servicios" });
    const languages = {
        es: getPathname({ locale: "es", href: "/servicios" }),
        en: getPathname({ locale: "en", href: "/servicios" }),
        fr: getPathname({ locale: "fr", href: "/servicios" }),
        de: getPathname({ locale: "de", href: "/servicios" }),
    };

    return createPageMetadata({
        locale,
        title: t("title"),
        description: t("description"),
        canonical,
        languages,
        openGraphTitle: t("openGraphTitle"),
        openGraphDescription: t("openGraphDescription"),
    });
}

export default async function ServicesPage() {
    const t = await getTranslations("ServicesLanding");

    return (
        <main>
            <section className="bg-black text-white">
                <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1560px] items-end px-6 pb-20 md:px-8 md:pb-24 lg:px-10 lg:pb-28 xl:px-12">
                    <div className="max-w-5xl animate-[textRiseAnimation_1.1s_ease-out_both]">
                        <p className="mb-7 text-sm uppercase tracking-[0.2em] text-white/60">
                            {t("eyebrow")}
                        </p>

                        <h1 className="font-title text-6xl leading-[0.95] md:text-8xl lg:text-[8rem]">
                            {t("titleLine1")}
                            <br />
                            {t("titleLine2")}
                            <br />
                            {t("titleLine3")}
                        </h1>

                        <p className="mt-8 max-w-2xl text-lg leading-8 text-white/75 md:text-xl">
                            {t("description")}
                        </p>
                    </div>
                </div>
            </section>

            <Services />

            <section className="bg-white text-black">
                <div className="mx-auto grid max-w-[1560px] gap-12 px-6 py-20 md:px-8 md:py-28 lg:grid-cols-[1fr_1.2fr] lg:px-10 xl:px-12">
                    <h2 className="font-title text-5xl leading-tight md:text-6xl">
                        {t("closingTitleLine1")}
                        <br />
                        {t("closingTitleLine2")}
                    </h2>

                    <div className="max-w-2xl">
                        <p className="text-lg leading-8 text-neutral-600">
                            {t("closingDescription")}
                        </p>

                        <div className="mt-10">
                            <MainButton href="tel:+34966744466">
                                {t("cta")}
                            </MainButton>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
