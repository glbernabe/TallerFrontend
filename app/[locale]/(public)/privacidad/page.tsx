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
        namespace: "Privacy",
    });

    const canonical = getPathname({ locale, href: "/privacidad" });
    const languages = {
        es: getPathname({ locale: "es", href: "/privacidad" }),
        en: getPathname({ locale: "en", href: "/privacidad" }),
        fr: getPathname({ locale: "fr", href: "/privacidad" }),
        de: getPathname({ locale: "de", href: "/privacidad" }),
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

export default async function PrivacyPage() {
    const t = await getTranslations("Privacy");

    return (
        <>

            <LegalContent
                eyebrow={t("eyebrow")}
                title={t("title")}
                intro={t("intro")}
                sections={[
                    {
                        title: t("sections.controller.title"),
                        content: (
                            <p>
                                {t("sections.controller.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.dataAndPurpose.title"),
                        content: (
                            <p>
                                {t("sections.dataAndPurpose.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.legalBasis.title"),
                        content: (
                            <p>
                                {t("sections.legalBasis.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.recipients.title"),
                        content: (
                            <p>
                                {t("sections.recipients.content")}
                            </p>
                        ),
                    },
                    {
                        title: t("sections.rights.title"),
                        content: (
                            <p>
                                {t("sections.rights.content")}
                            </p>
                        ),
                    },
                ]}
            />

        </>
    );
}