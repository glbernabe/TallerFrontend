"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { AdminIcon } from "./AdminSidebar";

import type { AdminIconName } from "./types";
import type {
    AdminDashboardSummary,
} from "@/core/admin/dashboard/domain/AdminDashboardSummary";

import {
    adminDashboardDependencies,
} from "@/lib/admin/dashboard/adminDashboardDependencies";

type StatKey = "news" | "contacts" | "curriculums" | "team";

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

const STATISTICS: {
    key: StatKey;
    icon: CardIcon;
    href: string;
}[] = [
    {
        key: "news",
        icon: "news",
        href: "/admin/news",
    },
    {
        key: "contacts",
        icon: "contacts",
        href: "/admin/service-requests",
    },
    {
        key: "curriculums",
        icon: "file",
        href: "/admin/curriculums",
    },
    {
        key: "team",
        icon: "users",
        href: "/admin/contact-directory",
    },
];

const QUICK_ACCESS: {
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

const AREA_KEYS = [
    "website",
    "team",
    "customerService",
    "administration",
] as const;

type SummaryStatKey = keyof Pick<
    AdminDashboardSummary,
    "news" | "serviceRequests" | "curriculums" | "teamContacts"
>;

function getStatValue(
    summary: AdminDashboardSummary,
    key: StatKey,
): number {
    const values: Record<StatKey, SummaryStatKey> = {
        news: "news",
        contacts: "serviceRequests",
        curriculums: "curriculums",
        team: "teamContacts",
    };

    return summary[values[key]];
}

function StatCard({
    title,
    description,
    icon,
    href,
    value,
    loading,
    locale,
    valueLabel,
}: {
    title: string;
    description: string;
    icon: CardIcon;
    href: string;
    value: number | null;
    loading: boolean;
    locale: string;
    valueLabel: string;
}) {
    const displayValue =
        value === null
            ? "—"
            : new Intl.NumberFormat(locale).format(value);

    return (
        <Link
            href={`/${locale}${href}`}
            className="
                group
                block
                min-w-0
                rounded-xl
                border
                border-[#e2e5e9]
                bg-white
                p-5
                shadow-[0_1px_2px_rgba(18,30,44,0.035)]
                transition-all
                duration-200
                hover:-translate-y-0.5
                hover:border-[#0078d6]
                hover:shadow-[0_9px_24px_rgba(18,30,44,0.075)]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#0078d6]
                active:translate-y-0
            "
        >
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-[#626a73]">
                    {title}
                </p>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f0f3f6] text-[#4c5662] transition-colors group-hover:bg-[#e8f3fc] group-hover:text-[#0078d6]">
                    <AdminIcon
                        name={icon}
                        className="h-[18px] w-[18px]"
                    />
                </div>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3">
                <p
                    aria-live="polite"
                    className={`text-3xl font-semibold tracking-tight text-[#17191d] ${loading && value === null ? "animate-pulse" : ""}`}
                >
                    {displayValue}
                </p>

                <span className="pb-1 text-[10px] font-medium uppercase tracking-wide text-[#8b929b]">
                    {valueLabel}
                </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3">
                <p className="min-w-0 text-xs leading-5 text-[#8b929b]">
                    {description}
                </p>

                <AdminIcon
                    name="arrow"
                    className="h-4 w-4 shrink-0 text-[#a0a6ae] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#0078d6]"
                />
            </div>
        </Link>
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
                rounded-xl
                border
                border-[#e2e5e9]
                bg-white
                p-5
                text-left
                shadow-[0_1px_2px_rgba(18,30,44,0.025)]
                transition-all
                duration-200
                hover:-translate-y-0.5
                hover:border-[#0078d6]
                hover:shadow-[0_8px_20px_rgba(18,30,44,0.06)]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#0078d6]
                active:translate-y-0
            "
        >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f0f3f6] text-[#4c5662] transition-colors group-hover:bg-[#e8f3fc] group-hover:text-[#0078d6]">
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
                className="mt-1 h-4 w-4 shrink-0 text-[#a0a6ae] transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#0078d6]"
            />
        </Link>
    );
}

export default function AdminDashboardContent() {
    const t = useTranslations("Admin.dashboard");
    const locale = useLocale();

    const [summary, setSummary] =
        useState<AdminDashboardSummary | null>(null);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const fallbackLoadError = t("overview.loadError");

    useEffect(() => {
        const controller = new AbortController();

        adminDashboardDependencies.summary
            .execute(controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) {
                    setSummary(result);
                    setLoadError(null);
                }
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) {
                    return;
                }

                setLoadError(
                    error instanceof Error
                        ? error.message
                        : fallbackLoadError,
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [refreshKey, fallbackLoadError]);

    function handleRefresh() {
        setLoading(true);
        setLoadError(null);
        setRefreshKey((current) => current + 1);
    }

    const statusText = loading && !summary
        ? t("overview.loading")
        : loadError && !summary
          ? t("overview.connectionError")
          : t("overview.dataUpdated");

    const areasReady: Record<(typeof AREA_KEYS)[number], boolean> = {
        // Noticias y biblioteca multimedia todavía conservan pantallas
        // de preparación, por lo que el área web no se marca como completa.
        website: false,
        team: true,
        customerService: true,
        administration: true,
    };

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

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#737b85]">
                        <span
                            className={`h-2 w-2 rounded-full ${
                                loadError && !summary
                                    ? "bg-[#b83d3d]"
                                    : loading
                                      ? "animate-pulse bg-[#d49a32]"
                                      : "bg-[#2e8b57]"
                            }`}
                        />
                        {statusText}
                    </div>

                    <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={loading}
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#dfe3e7] bg-white px-3 text-xs font-semibold text-[#4c5662] transition-all duration-200 hover:-translate-y-px hover:border-[#0078d6] hover:text-[#0078d6] active:translate-y-0 disabled:cursor-wait disabled:opacity-60"
                    >
                        <AdminIcon
                            name="arrow"
                            className={`h-3.5 w-3.5 ${loading ? "animate-pulse" : ""}`}
                        />
                        {loading
                            ? t("overview.refreshing")
                            : t("overview.refresh")}
                    </button>
                </div>
            </header>

            <div className="space-y-8">
                <section className="flex flex-col gap-3 rounded-xl border border-[#dce3e9] bg-white p-5 shadow-[0_1px_2px_rgba(18,30,44,0.035)] sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf4fa] text-[#0078d6]">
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

                    {summary && (
                        <Link
                            href={`/${locale}/admin/service-requests`}
                            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg border border-[#cfe4d6] bg-[#f5fbf6] px-3 py-2 text-xs font-semibold text-[#28653a] transition-colors hover:border-[#0078d6] hover:text-[#0078d6]"
                        >
                            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-white/70 px-1.5 text-[11px] font-bold">
                                {new Intl.NumberFormat(locale).format(
                                    summary.pendingServiceRequests,
                                )}
                            </span>
                            {t("overview.pendingRequests")}
                            <AdminIcon name="arrow" className="h-3.5 w-3.5" />
                        </Link>
                    )}
                </section>

                {loadError && (
                    <div
                        role="alert"
                        className="flex flex-col gap-3 rounded-lg border border-[#f0c7c7] bg-[#fff7f7] px-4 py-3 text-sm text-[#9b2929] sm:flex-row sm:items-center sm:justify-between"
                    >
                        <p>
                            {summary
                                ? t("overview.refreshError")
                                : t("overview.loadError")}
                        </p>

                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={loading}
                            className="w-fit rounded-md border border-current px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-white/50 disabled:opacity-60"
                        >
                            {t("overview.retry")}
                        </button>
                    </div>
                )}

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
                        {STATISTICS.map(({ key, icon, href }) => (
                            <StatCard
                                key={key}
                                title={t(`overview.statistics.${key}.title`)}
                                description={t(`overview.statistics.${key}.description`)}
                                icon={icon}
                                href={href}
                                value={summary ? getStatValue(summary, key) : null}
                                loading={loading}
                                locale={locale}
                                valueLabel={t("overview.statistics.records")}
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
                        {QUICK_ACCESS.map(({ key, href, icon }) => (
                            <QuickAccessCard
                                key={key}
                                title={t(`overview.quickAccess.${key}.title`)}
                                description={t(`overview.quickAccess.${key}.description`)}
                                icon={icon}
                                href={href}
                            />
                        ))}
                    </div>
                </section>

                <section className="overflow-hidden rounded-xl border border-[#e2e5e9] bg-white shadow-[0_1px_2px_rgba(18,30,44,0.035)]">
                    <div className="border-b border-[#e9ecef] px-5 py-4">
                        <h2 className="text-sm font-semibold text-[#202328]">
                            {t("overview.areas.title")}
                        </h2>

                        <p className="mt-1 text-xs text-[#858d96]">
                            {t("overview.areas.description")}
                        </p>
                    </div>

                    <div className="divide-y divide-[#edf0f2]">
                        {AREA_KEYS.map((key) => {
                            const ready = areasReady[key];

                            return (
                                <div
                                    key={key}
                                    className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-[#f8fafc] sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-[#343a40]">
                                            {t(`overview.areas.${key}.title`)}
                                        </p>

                                        <p className="mt-1 text-xs text-[#858d96]">
                                            {t(`overview.areas.${key}.description`)}
                                        </p>
                                    </div>

                                    <span
                                        className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                                            ready
                                                ? "border-[#cfe4d6] bg-[#f5fbf6] text-[#28653a]"
                                                : "border-[#e4e7ea] bg-[#f7f8f9] text-[#717982]"
                                        }`}
                                    >
                                        <span
                                            className={`h-1.5 w-1.5 rounded-full ${ready ? "bg-[#2e8b57]" : "bg-[#a0a8b1]"}`}
                                        />
                                        {ready
                                            ? t("overview.areas.statusReady")
                                            : t("overview.areas.statusPending")}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}
