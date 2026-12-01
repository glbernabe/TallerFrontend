"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { AdminIcon } from "./AdminSidebar";

import type {
    AdminIconName,
    AdminSectionId,
} from "./types";

type PlaceholderSection = Exclude<
    AdminSectionId,
    "overview" | "service-requests"
>;

type CardIcon = Extract<
    AdminIconName,
    | "news"
    | "media"
    | "contacts"
    | "clock"
    | "file"
    | "users"
    | "settings"
>;

type SectionInformation = {
    title: string;
    description: string;
    icon: CardIcon;
    placeholderTitle: string;
    placeholderDescription: string;
};

export default function AdminPlaceholderPage({
    section,
}: {
    section: PlaceholderSection;
}) {
    const t = useTranslations("Admin.dashboard");
    const locale = useLocale();

    const information: Record<
        PlaceholderSection,
        SectionInformation
    > = {
        news: {
            title: t("sections.news.title"),
            description: t("sections.news.description"),
            icon: "news",
            placeholderTitle: t("placeholders.news.title"),
            placeholderDescription: t(
                "placeholders.news.description"
            ),
        },

        media: {
            title: t("sections.media.title"),
            description: t("sections.media.description"),
            icon: "media",
            placeholderTitle: t("placeholders.media.title"),
            placeholderDescription: t(
                "placeholders.media.description"
            ),
        },

        contacts: {
            title: t("sections.enquiries.title"),
            description: t("sections.enquiries.description"),
            icon: "contacts",
            placeholderTitle: t("placeholders.enquiries.title"),
            placeholderDescription: t(
                "placeholders.enquiries.description"
            ),
        },

        "opening-hours": {
            title: t("sections.openingHours.title"),
            description: t("sections.openingHours.description"),
            icon: "clock",
            placeholderTitle: t("placeholders.openingHours.title"),
            placeholderDescription: t(
                "placeholders.openingHours.description"
            ),
        },

        contactDirectory: {
            title: t("sections.contactDirectory.title"),
            description: t(
                "sections.contactDirectory.description"
            ),
            icon: "users",
            placeholderTitle: t(
                "placeholders.contactDirectory.title"
            ),
            placeholderDescription: t(
                "placeholders.contactDirectory.description"
            ),
        },

        curriculums: {
            title: t("sections.curriculums.title"),
            description: t("sections.curriculums.description"),
            icon: "file",
            placeholderTitle: t("placeholders.curriculums.title"),
            placeholderDescription: t(
                "placeholders.curriculums.description"
            ),
        },

        users: {
            title: t("sections.users.title"),
            description: t("sections.users.description"),
            icon: "users",
            placeholderTitle: t("placeholders.users.title"),
            placeholderDescription: t(
                "placeholders.users.description"
            ),
        },

        settings: {
            title: t("sections.settings.title"),
            description: t("sections.settings.description"),
            icon: "settings",
            placeholderTitle: t("placeholders.settings.title"),
            placeholderDescription: t(
                "placeholders.settings.description"
            ),
        },
    };

    const current = information[section];

    return (
        <div className="mx-auto w-full max-w-[1500px]">
            <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe3e7] pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0078d6]">
                        {t("header.eyebrow")}
                    </p>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#17191d] sm:text-3xl">
                        {current.title}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#737b85]">
                        {current.description}
                    </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#737b85]">
                    <span className="h-2 w-2 rounded-full bg-[#a0a8b1]" />
                    {t("header.preparationStatus")}
                </div>
            </header>

            <section className="border border-[#e2e5e9] bg-white">
                <div className="border-b border-[#e9ecef] px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center bg-[#f0f3f6] text-[#4c5662]">
                            <AdminIcon name={current.icon} />
                        </div>

                        <div>
                            <h2 className="text-base font-semibold text-[#202328]">
                                {current.placeholderTitle}
                            </h2>

                            <p className="mt-1 text-xs text-[#858d96]">
                                {t("placeholders.areaLabel")}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="px-6 py-12 sm:px-10">
                    <div className="mx-auto max-w-lg text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#e4e7ea] bg-[#f7f8f9] text-[#737b85]">
                            <AdminIcon
                                name={current.icon}
                                className="h-6 w-6"
                            />
                        </div>

                        <h3 className="mt-5 text-lg font-semibold text-[#202328]">
                            {t("placeholders.sectionPrepared")}
                        </h3>

                        <p className="mt-3 text-sm leading-7 text-[#737b85]">
                            {current.placeholderDescription}
                        </p>

                        <div className="mt-6 inline-flex items-center gap-2 border border-[#e5e8eb] bg-[#f7f8f9] px-3 py-2 text-xs font-medium text-[#646d77]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#a0a8b1]" />
                            {t("placeholders.pendingIntegration")}
                        </div>

                        <div className="mt-8">
                            <Link
                                href={`/${locale}/admin`}
                                className="
                                    inline-flex
                                    min-h-10
                                    items-center
                                    justify-center
                                    gap-2
                                    bg-[#17191d]
                                    px-5
                                    text-xs
                                    font-semibold
                                    text-white
                                    transition-colors
                                    hover:bg-[#0078d6]
                                    focus-visible:outline-2
                                    focus-visible:outline-offset-2
                                    focus-visible:outline-[#0078d6]
                                "
                            >
                                <AdminIcon
                                    name="arrow"
                                    className="h-4 w-4 rotate-[-135deg]"
                                />

                                {t("placeholders.returnToOverview")}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}