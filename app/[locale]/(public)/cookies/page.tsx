import { createPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import LegalContent from "@/components/sections/LegalContent";
import { getPathname } from "@/i18n/navigation";

type Props = {
    params: Promise<{
        locale: string;
    }>;
};

export async function generateMetadata({
    params,
}: Props): Promise<Metadata> {
    const { locale } = await params;

    const t = await getTranslations({
        locale,
        namespace: "Cookies",
    });

    const canonical = getPathname({ locale, href: "/cookies" });
    const languages = {
        es: getPathname({ locale: "es", href: "/cookies" }),
        en: getPathname({ locale: "en", href: "/cookies" }),
        fr: getPathname({ locale: "fr", href: "/cookies" }),
        de: getPathname({ locale: "de", href: "/cookies" }),
    };

    return createPageMetadata({
        locale,
        title: t("metadata.title"),
        description: t("metadata.description"),
        canonical,
        languages,
    });
}

export default async function CookiesPage() {
    const t = await getTranslations("Cookies");

    return (
        <>

            <LegalContent
                eyebrow={t("eyebrow")}
                title={t("title")}
                intro={t("intro")}
                sections={[
                    {
                        title: t("sections.whatAre.title"),
                        content: (
                            <p>
                                {t(
                                    "sections.whatAre.content"
                                )}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.used.title"),
                        content: (
                            <p>
                                {t(
                                    "sections.used.content"
                                )}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.management.title"),
                        content: (
                            <p>
                                {t(
                                    "sections.management.content"
                                )}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.updates.title"),
                        content: (
                            <p>
                                {t(
                                    "sections.updates.content"
                                )}
                            </p>
                        ),
                    },
                ]}
            />

        </>
    );
}
