import type { Metadata } from "next";
import type { ReactNode } from "react";

import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

export const metadata: Metadata = {
    title: {
        default: "Administración | Auto Talleres Orihuela",
        template: "%s | Administración",
    },
    robots: {
        index: false,
        follow: false,
    },
};

type AdminLayoutProps = {
    children: ReactNode;
};

export default async function AdminLayout({
    children,
}: AdminLayoutProps) {
    const locale = await getLocale();

    if (locale !== "es" && locale !== "en") {
        redirect("/es/admin/login");
    }

    return (
        <div
            data-admin-area
            className="min-h-screen bg-[#080808] text-white antialiased"
        >
            {children}
        </div>
    );
}