"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { AdminIcon } from "./AdminSidebar";

import type { AdminIconName } from "./types";

type CardIcon = Extract<
    AdminIconName,
    | "dashboard"
    | "news"
    | "contacts"
    | "file"
    | "media"
    | "users"
    | "clock"
>;

function StatCard({
    title,
    description,
    icon,
    noDataLabel,
}: {
    title: string;
    description: string;
    icon: CardIcon;
    noDataLabel: string;
}) {
    return (
        <article className="border border-[#e2e5e9] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-[#626a73]">
                    {title}
                </p>

                <div className="flex h-9 w-9 items-center justify-center bg-[#f0f3f6] text-[#4c5662]">
                    <AdminIcon
                        name={icon}
                        className="h-[18px] w-[18px]"
                    />
                </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3">
                <p className="text-3xl font-semibold tracking-tight text-[#17191d]">
                    —
                </p>

                <span className="text-[10px] font-semibold uppercase tracking-wide text-[#8b929b]">
                    {noDataLabel}
                </span>
            </div>

            <p className="mt-2 text-xs text-[#8b929b]">
                {description}
            </p>
        </article>
    );
}

function QuickAccessCard({
    title,
    description,
    icon,
    href,
}: {
    title: string;
    description: string;
    icon: CardIcon;
    href: string;
}) {
    const locale = useLocale();

    return (
        <Link
            href={`/${locale}${href}`}
            className="
                group
                flex
                min-h-[112px]
                items-start
                gap-4
                border
                border-[#e2e5e9]
                bg-white
                p-5
                text-left
                transition-colors
                hover:border-[#0078d6]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#0078d6]
            "
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#f0f3f6] text-[#4c5662] transition-colors group-hover:bg-[#e8f3fc] group-hover:text-[#0078d6]">
                <AdminIcon name={icon} />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#202328]">
                    {title}
                </p>

                <p className="mt-1 text-xs leading-5 text-[#737b85]">
                    {description}
                </p>
            </div>

            <AdminIcon
                name="arrow"
                className="mt-1 h-4 w-4 shrink-0 text-[#a0a6ae] transition-colors group-hover:text-[#0078d6]"
            />
        </Link>
    );
}

export default function AdminDashboardContent() {
    const t = useTranslations("Admin.dashboard");

    const statistics: {
        key: "news" | "contacts" | "curriculums" | "team";
        icon: CardIcon;
    }[] = [
        { key: "news", icon: "news" },
        { key: "contacts", icon: "contacts" },
        { key: "curriculums", icon: "file" },
        { key: "team", icon: "users" },
    ];

    const quickAccess: {
        key: "news" | "team" | "media" | "hours";
        href: string;
        icon: CardIcon;
    }[] = [
        {
            key: "news",
            href: "/admin/news",
            icon: "news",
        },
        {
            key: "team",
            href: "/admin/contact-directory",
            icon: "users",
        },
        {
            key: "media",
            href: "/admin/media",
            icon: "media",
        },
        {
            key: "hours",
            href: "/admin/opening-hours",
            icon: "clock",
        },
    ];

    const areaKeys = [
        "website",
        "team",
        "customerService",
        "administration",
    ] as const;

    return (
        <div className="mx-auto w-full max-w-[1500px]">
            <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe3e7] pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0078d6]">
                        {t("header.eyebrow")}
                    </p>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#17191d] sm:text-3xl">
                        {t("sections.overview.title")}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#737b85]">
                        {t("sections.overview.description")}
                    </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#737b85]">
                    <span className="h-2 w-2 rounded-full bg-[#a0a8b1]" />
                    {t("header.preparationStatus")}
                </div>
            </header>

            <div className="space-y-8">
                <section
                    className="
                        flex
                        flex-col
                        gap-3
                        border
                        border-[#dce3e9]
                        bg-white
                        p-5
                        sm:flex-row
                        sm:items-center
                        sm:justify-between
                    "
                >
                    <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center bg-[#edf4fa] text-[#0078d6]">
                            <AdminIcon name="info" />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#24282d]">
                                {t("overview.ready.title")}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-[#737b85]">
                                {t("overview.ready.description")}
                            </p>
                        </div>
                    </div>

                    <span
                        className="
                            inline-flex
                            w-fit
                            shrink-0
                            items-center
                            border
                            border-[#e2e5e9]
                            bg-[#f7f8f9]
                            px-3
                            py-1.5
                            text-[10px]
                            font-semibold
                            uppercase
                            tracking-wide
                            text-[#646d77]
                        "
                    >
                        {t("overview.preview")}
                    </span>
                </section>

                <section>
                    <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-semibold text-[#202328]">
                                {t("overview.statistics.title")}
                            </h2>

                            <p className="mt-1 text-xs text-[#858d96]">
                                {t("overview.statistics.description")}
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {statistics.map(({ key, icon }) => (
                            <StatCard
                                key={key}
                                title={t(
                                    `overview.statistics.${key}.title`
                                )}
                                description={t(
                                    `overview.statistics.${key}.description`
                                )}
                                icon={icon}
                                noDataLabel={t("overview.noData")}
                            />
                        ))}
                    </div>
                </section>

                <section>
                    <div className="mb-4">
                        <h2 className="text-base font-semibold text-[#202328]">
                            {t("overview.quickAccess.title")}
                        </h2>

                        <p className="mt-1 text-xs text-[#858d96]">
                            {t("overview.quickAccess.description")}
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {quickAccess.map(({ key, href, icon }) => (
                            <QuickAccessCard
                                key={key}
                                title={t(
                                    `overview.quickAccess.${key}.title`
                                )}
                                description={t(
                                    `overview.quickAccess.${key}.description`
                                )}
                                icon={icon}
                                href={href}
                            />
                        ))}
                    </div>
                </section>

                <section className="border border-[#e2e5e9] bg-white">
                    <div className="border-b border-[#e9ecef] px-5 py-4">
                        <h2 className="text-sm font-semibold text-[#202328]">
                            {t("overview.areas.title")}
                        </h2>

                        <p className="mt-1 text-xs text-[#858d96]">
                            {t("overview.areas.description")}
                        </p>
                    </div>

                    <div className="divide-y divide-[#edf0f2]">
                        {areaKeys.map((key) => (
                            <div
                                key={key}
                                className="
                                    flex
                                    flex-col
                                    gap-2
                                    px-5
                                    py-4
                                    sm:flex-row
                                    sm:items-center
                                    sm:justify-between
                                "
                            >
                                <div>
                                    <p className="text-sm font-medium text-[#343a40]">
                                        {t(
                                            `overview.areas.${key}.title`
                                        )}
                                    </p>

                                    <p className="mt-1 text-xs text-[#858d96]">
                                        {t(
                                            `overview.areas.${key}.description`
                                        )}
                                    </p>
                                </div>

                                <span className="w-fit border border-[#e4e7ea] bg-[#f7f8f9] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-[#717982]">
                                    {t("overview.areas.statusPending")}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}