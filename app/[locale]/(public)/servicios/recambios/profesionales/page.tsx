import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";

import SparePartsIndividualsPage from "@/components/sections/spare-parts/SparePartsIndividualsPage";
import { getContactsByDepartment } from "@/lib/contact/contactDependencies";
import type { ContactDepartmentGroup } from "@/core/contact/domain/ContactDepartmentGroup";

type Props = {
    params: Promise<{ locale: string }>;
};

/**
 * The route currently renders the private-customer spare-parts component.
 * Keep it out of search results until the professional-specific copy is implemented.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "SparePartsIndividuals" });
    const canonical = getPathname({
        locale,
        href: "/servicios/recambios/profesionales",
    });

    return {
        title: t("metadata.title"),
        description: t("metadata.description"),
        alternates: { canonical },
        robots: {
            index: false,
            follow: true,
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
            "[SparePartsProfessionalsPage] Error obteniendo contactos del departamento:",
            error,
        );
    }

    return <SparePartsIndividualsPage contactGroup={contactGroup} />;
}
