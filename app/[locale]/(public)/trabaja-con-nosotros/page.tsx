
import { createPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getLocale } from "next-intl/server";

import Container from "@/components/layout/Container";
import Section from "@/components/layout/Section";
import Breadcrumb from "@/components/navigation/Breadcrumb";
import WorkWithUsForm from "@/components/work-with-us/WorkWithUsForm";
import { getPathname } from "@/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("WorkWithUs.metadata");
    const locale = await getLocale();
    const canonical = getPathname({ locale, href: "/trabaja-con-nosotros" });
    const languages = {
        es: getPathname({ locale: "es", href: "/trabaja-con-nosotros" }),
        en: getPathname({ locale: "en", href: "/trabaja-con-nosotros" }),
        fr: getPathname({ locale: "fr", href: "/trabaja-con-nosotros" }),
        de: getPathname({ locale: "de", href: "/trabaja-con-nosotros" }),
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

export default async function WorkWithUsPage() {
    const t = await getTranslations("WorkWithUs");

    return (
        <main>
            <Section
                className="
                    bg-white
                    py-20
                    text-black
                    md:py-28
                "
            >
                <Container>
                    <Breadcrumb
                        items={[
                            {
                                label: t("breadcrumbHome"),
                                href: "/",
                            },
                            {
                                label: t("breadcrumbCurrent"),
                            },
                        ]}
                    />

                    {/* Cabecera */}
                    <header
                        className="
                            mt-16
                            max-w-5xl
                        "
                    >
                        <h1
                            className="
                                font-title
                                text-4xl
                                leading-tight
                                sm:text-5xl
                                md:text-6xl
                                xl:text-7xl
                            "
                        >
                            {t("title")}
                        </h1>

                        <p
                            className="
                                mt-6
                                max-w-3xl
                                font-text
                                text-lg
                                leading-8
                                text-black/60
                                md:text-xl
                            "
                        >
                            {t("description")}
                        </p>
                    </header>

                    {/* Formulario */}
                    <div className="mt-16 md:mt-20">
                        <WorkWithUsForm />
                    </div>
                </Container>
            </Section>
        </main>
    );
}
