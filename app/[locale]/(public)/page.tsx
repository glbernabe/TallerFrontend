import { createPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import Features from "@/components/sections/Features";
import Contact from "@/components/sections/ContactSection";
import { getPathname } from "@/i18n/navigation";



export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("HomeMetadata");
    const locale = await getLocale();
    const canonical = getPathname({ locale, href: "/" });
    const languages = {
        es: getPathname({ locale: "es", href: "/" }),
        en: getPathname({ locale: "en", href: "/" }),
        fr: getPathname({ locale: "fr", href: "/" }),
        de: getPathname({ locale: "de", href: "/" }),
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

export default async function Home() {
    return (
        <>

            
            <Hero />

            <Services />

            <Features />

            {/*
                Contact consulta datos dinámicos del backend. La frontera Suspense
                permite enviar antes el contenido principal y cargar Contact después,
                sin hacer que esas consultas retrasen el primer render de la portada.
            */}
            <Suspense
                fallback={
                    <div
                        aria-hidden="true"
                        className="min-h-[1050px] bg-neutral-950 lg:min-h-[850px]"
                    />
                }
            >
                <Contact />
            </Suspense>

        </>
    );
}
