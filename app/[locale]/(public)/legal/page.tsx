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
        namespace: "Legal",
    });

    const canonical = getPathname({ locale, href: "/legal" });
    const languages = {
        es: getPathname({ locale: "es", href: "/legal" }),
        en: getPathname({ locale: "en", href: "/legal" }),
        fr: getPathname({ locale: "fr", href: "/legal" }),
        de: getPathname({ locale: "de", href: "/legal" }),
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

export default async function LegalPage() {
    const t = await getTranslations("Legal");

    return (
        <>

            <LegalContent
                eyebrow={t("eyebrow")}
                title={t("title")}
                intro={t("intro")}
                sections={[
                    {
                        title: t("sections.ownership.title"),
                        content: (
                            <p>
                                {t("sections.ownership.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.purpose.title"),
                        content: (
                            <p>
                                {t("sections.purpose.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.use.title"),
                        content: (
                            <p>
                                {t("sections.use.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.intellectualProperty.title"),
                        content: (
                            <p>
                                {t(
                                    "sections.intellectualProperty.content"
                                )}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.liability.title"),
                        content: (
                            <p>
                                {t("sections.liability.content")}
                            </p>
                        ),
                    },
                ]}
            />

        </>
    );
}