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
            <div className="admin-dashboard-shell min-h-screen bg-[var(--admin-page-bg)] text-[var(--admin-text-primary)] antialiased">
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
                        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 text-[var(--admin-text-primary)] shadow-[0_2px_12px_rgba(18,30,44,0.035)] backdrop-blur-md sm:px-7">
                            <div className="flex min-w-0 items-center gap-3">
                                <button
                                    type="button"
                                    onClick={openMobileMenu}
                                    aria-label={t("actions.openMenu")}
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-body)] transition-all duration-200 hover:-translate-y-px hover:border-[#0078d6] hover:bg-[var(--admin-blue-soft)] hover:text-[#0078d6] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078d6] lg:hidden"
                                >
                                    <AdminIcon
                                        name="menu"
                                        className="h-5 w-5"
                                    />
                                </button>

                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold uppercase tracking-[0.14em] text-[var(--admin-text-strong)]">
                                        AUTO TALLERES ORIHUELA
                                    </p>

                                    <p className="mt-1 truncate text-[10px] uppercase tracking-[0.12em] text-[var(--admin-text-subtle)]">
                                        {t("header.eyebrow")}
                                    </p>
                                </div>
                            </div>

                            <div className="ml-4 flex shrink-0 items-center gap-3">
                                <div className="hidden text-right sm:block">
                                    <p className="text-xs font-semibold text-[var(--admin-text-body)]">
                                        {user.displayName}
                                    </p>

                                    <p className="mt-1 text-[10px] text-[var(--admin-text-subtle)]">
                                        {user.role === "admin_principal"
                                            ? t("roles.adminPrincipal")
                                            : t("roles.admin")}
                                    </p>
                                </div>

                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--admin-dark-button)] text-sm font-semibold text-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] ring-2 ring-[#0078d6]/10">
                                    {user.displayName
                                        .slice(0, 1)
                                        .toUpperCase()}
                                </div>
                            </div>
                        </header>

                        <main
                            id="admin-main-content"
                            className="w-full flex-1 px-4 py-7 sm:px-7 sm:py-9 xl:px-10 admin-main-content"
                        >
                            {children}
                        </main>

                        <footer className="border-t border-[var(--admin-border)] bg-[var(--admin-surface)] px-5 py-5 text-[var(--admin-text-primary)] sm:px-7">
                            <div className="flex flex-col justify-between gap-2 text-[10px] text-[var(--admin-text-subtle)] sm:flex-row sm:items-center">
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