import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";

import SparePartsIndividualsPage from "@/components/sections/spare-parts/SparePartsIndividualsPage";
import { getContactsByDepartment } from "@/lib/contact/contactDependencies";
import type { ContactDepartmentGroup } from "@/core/contact/domain/ContactDepartmentGroup";

type Props = {
    params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "SparePartsIndividuals" });
    const canonical = getPathname({ locale, href: "/servicios/recambios/particulares" });
    const languages = {
        es: getPathname({ locale: "es", href: "/servicios/recambios/particulares" }),
        en: getPathname({ locale: "en", href: "/servicios/recambios/particulares" }),
        fr: getPathname({ locale: "fr", href: "/servicios/recambios/particulares" }),
        de: getPathname({ locale: "de", href: "/servicios/recambios/particulares" }),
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

export default async function Page() {
    let contactGroup: ContactDepartmentGroup | null = null;

    try {
        const people = await getContactsByDepartment.execute("Recambios");
        if (people.length > 0) {
            contactGroup = { department: "Recambios", people };
        }
    } catch (error) {
        console.error(
            "[SparePartsIndividualsPage] Error obteniendo contactos del departamento:",
            error,
        );
    }

    return <SparePartsIndividualsPage contactGroup={contactGroup} />;
}
