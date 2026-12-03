import "@/components/admin/admin-panel.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { cookies } from "next/headers";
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

type AdminTheme = "light" | "dark" | "system";

function isAdminTheme(value: string | undefined): value is AdminTheme {
    return (
        value === "light" ||
        value === "dark" ||
        value === "system"
    );
}

export default async function AdminLayout({
    children,
}: AdminLayoutProps) {
    const locale = await getLocale();

    if (locale !== "es" && locale !== "en") {
        redirect("/es/admin/login");
    }

    const cookieStore = await cookies();

    const savedTheme = cookieStore.get("admin_theme")?.value;

    const theme: AdminTheme = isAdminTheme(savedTheme)
        ? savedTheme
        : "system";

    return (
        <div
            data-admin-area
            data-admin-theme={theme}
            className="admin-theme-root min-h-screen antialiased"
        >
            {children}
        </div>
    );
}