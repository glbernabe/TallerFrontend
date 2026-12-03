"use client";

import type { ReactNode } from "react";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import type {
    AdminIconName,
    AdminRole,
    AdminSectionId,
} from "./types";

type AdminSidebarProps = {
    role: AdminRole;
    displayName: string;
    locale: string;
    mobileOpen: boolean;
    onClose: () => void;
};

type NavigationItem = {
    id: AdminSectionId;
    href: string;
    label: string;
    icon: AdminIconName;
};

type NavigationGroup = {
    label: string;
    items: NavigationItem[];
};

const iconPaths: Record<AdminIconName, ReactNode> = {
    dashboard: (
        <>
            <rect x="3" y="3" width="8" height="8" rx="1" />
            <rect x="13" y="3" width="8" height="5" rx="1" />
            <rect x="13" y="10" width="8" height="11" rx="1" />
            <rect x="3" y="13" width="8" height="8" rx="1" />
        </>
    ),

    news: (
        <>
            <path d="M4 4h16v16H4z" />
            <path d="M8 8h8M8 12h8M8 16h5" />
        </>
    ),

    media: (
        <>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
        </>
    ),

    contacts: (
        <>
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
        </>
    ),

    clock: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </>
    ),

    file: (
        <>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M8 13h8M8 17h5" />
        </>
    ),

    users: (
        <>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
        </>
    ),

    settings: (
        <>
            <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.09a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
            <circle cx="12" cy="12" r="3" />
        </>
    ),

    globe: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </>
    ),

    menu: (
        <>
            <path d="M4 6h16M4 12h16M4 18h16" />
        </>
    ),

    close: (
        <>
            <path d="m18 6-12 12M6 6l12 12" />
        </>
    ),

    arrow: (
        <>
            <path d="M7 17 17 7M7 7h10v10" />
        </>
    ),

    check: (
        <>
            <path d="m5 12 4 4L19 6" />
        </>
    ),

    info: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v5M12 8h.01" />
        </>
    ),
};

export function AdminIcon({
    name,
    className = "h-5 w-5",
}: {
    name: AdminIconName;
    className?: string;
}) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {iconPaths[name]}
        </svg>
    );
}

function SidebarNavigationItem({
    item,
    locale,
    pathname,
    onClose,
}: {
    item: NavigationItem;
    locale: string;
    pathname: string;
    onClose: () => void;
}) {
    const href = `/${locale}${item.href}`;

    const active =
        pathname === href ||
        (item.href !== "/admin" &&
            pathname.startsWith(`${href}/`));

    return (
        <Link
            href={href}
            onClick={onClose}
            aria-current={active ? "page" : undefined}
            className={`
                flex
                min-h-11
                w-full
                items-center
                gap-3
                border-l-2
                px-4
                text-left
                text-sm
                transition-all
                duration-200
                ease-out
                hover:translate-x-[2px]
                active:scale-[0.99]
                focus-visible:outline-2
                focus-visible:outline-offset-[-2px]
                focus-visible:outline-[#0078d6]
                ${active
                    ? "border-[#0078d6] bg-white/[0.09] font-semibold text-white"
                    : "border-transparent text-white/60 hover:bg-white/[0.05] hover:text-white"
                }
            `}
        >
            <AdminIcon
                name={item.icon}
                className="h-[18px] w-[18px] shrink-0"
            />

            <span>{item.label}</span>

            {active && (
                <span
                    className="ml-auto h-1.5 w-1.5 rounded-full bg-[#0078d6]"
                    aria-hidden="true"
                />
            )}
        </Link>
    );
}

function SidebarNavigationGroup({
    group,
    locale,
    pathname,
    onClose,
}: {
    group: NavigationGroup;
    locale: string;
    pathname: string;
    onClose: () => void;
}) {
    return (
        <div className="mb-7">
            <p className="mb-2 px-4 text-[10px] font-semibold tracking-[0.16em] text-white/35">
                {group.label}
            </p>

            <div className="space-y-1">
                {group.items.map((item) => (
                    <SidebarNavigationItem
                        key={item.id}
                        item={item}
                        locale={locale}
                        pathname={pathname}
                        onClose={onClose}
                    />
                ))}
            </div>
        </div>
    );
}

export default function AdminSidebar({
    role,
    displayName,
    locale,
    mobileOpen,
    onClose,
}: AdminSidebarProps) {
    const t = useTranslations("Admin.dashboard");
    const pathname = usePathname();

    const navigationGroups: NavigationGroup[] = [
        {
            label: t("nav.groups.general"),
            items: [
                {
                    id: "overview",
                    href: "/admin",
                    label: t("nav.overview"),
                    icon: "dashboard",
                },
            ],
        },
        {
            label: t("nav.groups.website"),
            items: [
                {
                    id: "news",
                    href: "/admin/news",
                    label: t("nav.news"),
                    icon: "news",
                },
                {
                    id: "media",
                    href: "/admin/media",
                    label: t("nav.media"),
                    icon: "media",
                },
                {
                    id: "opening-hours",
                    href: "/admin/opening-hours",
                    label: t("nav.openingHours"),
                    icon: "clock",
                },
            ],
        },
        {
            label: t("nav.groups.team"),
            items: [
                {
                    id: "contactDirectory",
                    href: "/admin/contact-directory",
                    label: t("nav.contactDirectory"),
                    icon: "users",
                },
            ],
        },
        {
            label: t("nav.groups.customerService"),
            items: [
                {
                    id: "curriculums",
                    href: "/admin/curriculums",
                    label: t("nav.curriculums"),
                    icon: "file",
                },
                {
                    id: "service-requests",
                    href: "/admin/service-requests",
                    label: t("nav.serviceRequests"),
                    icon: "file",
                },
            ],
        },
        {
            label: t("nav.groups.administration"),
            items: [
                {
                    id: "users",
                    href: "/admin/users",
                    label: t("nav.users"),
                    icon: "users",
                },
                {
                    id: "settings",
                    href: "/admin/settings",
                    label: t("nav.settings"),
                    icon: "settings",
                },
            ],
        },
    ];

    const roleLabel =
        role === "admin_principal"
            ? t("roles.adminPrincipal")
            : t("roles.admin");

    return (
        <>
            {mobileOpen && (
                <button
                    type="button"
                    aria-label={t("actions.closeMenu")}
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            <aside
                aria-label={t("nav.ariaLabel")}
                className={`
                    fixed
                    inset-y-0
                    left-0
                    z-50
                    flex
                    h-screen
                    w-[278px]
                    shrink-0
                    flex-col
                    border-r
                    border-white/10
                    bg-[#090b0e]
                    text-white
                    transition-transform
                    duration-200
                    lg:sticky
                    lg:top-0
                    lg:z-auto
                    lg:translate-x-0
                    ${mobileOpen
                        ? "translate-x-0"
                        : "-translate-x-full"
                    }
                `}
            >
                <div className="flex min-h-[86px] items-center justify-between border-b border-white/10 px-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 bg-white/[0.04]">
                            <Image
                                src="/content/icons/logo.svg"
                                alt={t("brand.logoAlt")}
                                width={32}
                                height={32}
                                priority
                            />
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold tracking-wide">
                                AUTO TALLERES
                            </p>

                            <p className="truncate text-[11px] text-white/50">
                                ORIHUELA S.L.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t("actions.closeMenu")}
                        className="ml-2 rounded-lg p-2 text-white/60 transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95 lg:hidden"
                    >
                        <AdminIcon name="close" />
                    </button>
                </div>

                <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-7">
                    {navigationGroups.map((group) => (
                        <SidebarNavigationGroup
                            key={group.label}
                            group={group}
                            locale={locale}
                            pathname={pathname}
                            onClose={onClose}
                        />
                    ))}
                </nav>

                <div className="border-t border-white/10 p-4">
                    <div className="mb-4 flex items-center gap-3 px-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-white/10 text-sm font-semibold text-white">
                            {displayName.slice(0, 1).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                                {displayName}
                            </p>

                            <p className="truncate text-[11px] text-white/45">
                                {roleLabel}
                            </p>
                        </div>
                    </div>

                    <Link
                        href={`/${locale}`}
                        className="flex min-h-10 items-center gap-3 rounded-lg px-3 text-xs text-white/55 transition-all duration-200 hover:translate-x-[2px] hover:bg-white/[0.05] hover:text-white active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#0078d6]"
                    >
                        <AdminIcon
                            name="globe"
                            className="h-4 w-4"
                        />

                        Volver a la página web

                        <AdminIcon
                            name="arrow"
                            className="ml-auto h-3.5 w-3.5"
                        />
                    </Link>

                    <p className="mt-4 px-3 text-[9px] uppercase tracking-[0.12em] text-white/25">
                        {t("brand.internalFooter")}
                    </p>
                </div>
            </aside>
        </>
    );
}