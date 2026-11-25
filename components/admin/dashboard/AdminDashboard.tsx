"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

import AdminSidebar, { AdminIcon } from "./AdminSidebar";
import AdminSessionKeeper from "./AdminSessionKeeper";
import { AdminSessionProvider } from "./AdminSessionContext";

import type { AdminUser } from "./types";

type AdminDashboardProps = {
    locale: string;
    user: AdminUser;
    children: ReactNode;
};

export default function AdminDashboard({
    locale,
    user,
    children,
}: AdminDashboardProps) {
    const t = useTranslations("Admin.dashboard");

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    function openMobileMenu() {
        setMobileMenuOpen(true);
    }

    function closeMobileMenu() {
        setMobileMenuOpen(false);
    }

    return (
        <AdminSessionProvider user={user}>
            <div className="min-h-screen bg-[#f5f6f7] text-[#17191d] antialiased">
                <AdminSessionKeeper locale={locale} />

                <div className="flex min-h-screen">
                    <AdminSidebar
                        role={user.role}
                        displayName={user.displayName}
                        locale={locale}
                        mobileOpen={mobileMenuOpen}
                        onClose={closeMobileMenu}
                    />

                    <div className="flex min-h-screen min-w-0 flex-1 flex-col">
                        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-[#e2e5e9] bg-white px-4 sm:px-7">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={openMobileMenu}
                                    aria-label={t("actions.openMenu")}
                                    className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#e2e5e9] text-[#414852] transition-colors hover:border-[#0078d6] hover:text-[#0078d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078d6] lg:hidden"
                                >
                                    <AdminIcon
                                        name="menu"
                                        className="h-5 w-5"
                                    />
                                </button>

                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold uppercase tracking-[0.14em] text-[#252a30]">
                                        AUTO TALLERES ORIHUELA
                                    </p>

                                    <p className="mt-1 truncate text-[10px] uppercase tracking-[0.12em] text-[#858d96]">
                                        {t("header.eyebrow")}
                                    </p>
                                </div>
                            </div>

                            <div className="ml-4 flex shrink-0 items-center gap-3">
                                <div className="hidden text-right sm:block">
                                    <p className="text-xs font-semibold text-[#343a40]">
                                        {user.displayName}
                                    </p>

                                    <p className="mt-1 text-[10px] text-[#858d96]">
                                        {user.role === "admin_principal"
                                            ? t("roles.adminPrincipal")
                                            : t("roles.admin")}
                                    </p>
                                </div>

                                <div className="flex h-9 w-9 items-center justify-center bg-[#17191d] text-sm font-semibold text-white">
                                    {user.displayName
                                        .slice(0, 1)
                                        .toUpperCase()}
                                </div>
                            </div>
                        </header>

                        <main
                            id="admin-main-content"
                            className="w-full flex-1 px-4 py-7 sm:px-7 sm:py-9 xl:px-10"
                        >
                            {children}
                        </main>

                        <footer className="border-t border-[#e2e5e9] bg-white px-5 py-5 sm:px-7">
                            <div className="flex flex-col justify-between gap-2 text-[10px] text-[#9299a1] sm:flex-row sm:items-center">
                                <p>
                                    AUTO TALLERES ORIHUELA S.L.
                                </p>

                                <p>
                                    {t("brand.internalFooter")}
                                </p>
                            </div>
                        </footer>
                    </div>
                </div>
            </div>
        </AdminSessionProvider>
    );
}