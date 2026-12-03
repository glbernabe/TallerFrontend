"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import type {
    AdminOpeningDay,
    AdminOpeningHour,
    AdminOpeningHourUpdate,
} from "@/core/opening-hours/domain/AdminOpeningHours";

import {
    getAdminOpeningHours,
    updateAdminOpeningHours,
} from "@/lib/opening-hours/adminOpeningHoursDependencies";


type EditableOpeningHour = Omit<
    AdminOpeningHour,
    | "morningOpening"
    | "morningClosing"
    | "afternoonOpening"
    | "afternoonClosing"
> & {
    morningOpening: string;
    morningClosing: string;
    afternoonOpening: string;
    afternoonClosing: string;
};

type ValidationIssue = {
    id: number;
    day: AdminOpeningDay;
    reason:
        | "morningPair"
        | "afternoonPair"
        | "morningRange"
        | "afternoonRange"
        | "overlap"
        | "noPeriod";
};

function toEditable(
    hour: AdminOpeningHour
): EditableOpeningHour {
    return {
        ...hour,
        morningOpening: hour.morningOpening ?? "",
        morningClosing: hour.morningClosing ?? "",
        afternoonOpening: hour.afternoonOpening ?? "",
        afternoonClosing: hour.afternoonClosing ?? "",
    };
}

function toUpdate(
    hour: EditableOpeningHour
): AdminOpeningHourUpdate {
    return {
        id: hour.id,

        morningOpening: hour.morningOpening || null,
        morningClosing: hour.morningClosing || null,

        afternoonOpening: hour.afternoonOpening || null,
        afternoonClosing: hour.afternoonClosing || null,

        closed: hour.closed,
    };
}

function validateHour(
    hour: EditableOpeningHour
): ValidationIssue | null {
    if (hour.closed) {
        return null;
    }

    const morningStart = hour.morningOpening;
    const morningEnd = hour.morningClosing;

    const afternoonStart = hour.afternoonOpening;
    const afternoonEnd = hour.afternoonClosing;

    // Mañana: ambos campos deben estar informados o vacíos.
    if (Boolean(morningStart) !== Boolean(morningEnd)) {
        return {
            id: hour.id,
            day: hour.day,
            reason: "morningPair",
        };
    }

    if (
        morningStart &&
        morningEnd &&
        morningStart >= morningEnd
    ) {
        return {
            id: hour.id,
            day: hour.day,
            reason: "morningRange",
        };
    }

    // Tarde: ambos campos deben estar informados o vacíos.
    if (Boolean(afternoonStart) !== Boolean(afternoonEnd)) {
        return {
            id: hour.id,
            day: hour.day,
            reason: "afternoonPair",
        };
    }

    if (
        afternoonStart &&
        afternoonEnd &&
        afternoonStart >= afternoonEnd
    ) {
        return {
            id: hour.id,
            day: hour.day,
            reason: "afternoonRange",
        };
    }

    // Tiene que existir al menos un turno completo.
    if (!morningStart && !afternoonStart) {
        return {
            id: hour.id,
            day: hour.day,
            reason: "noPeriod",
        };
    }

    // Evitar que el turno de tarde empiece antes de que termine
    // el turno de mañana.
    if (
        morningEnd &&
        afternoonStart &&
        morningEnd > afternoonStart
    ) {
        return {
            id: hour.id,
            day: hour.day,
            reason: "overlap",
        };
    }

    return null;
}


function TimeField({
    id,
    label,
    value,
    disabled,
    onChange,
}: {
    id: string;
    label: string;
    value: string;
    disabled: boolean;
    onChange: (value: string) => void;
}) {
    return (
        <label htmlFor={id} className="block min-w-0">
            <span className="mb-1 block text-[9px] font-semibold uppercase tracking-wide text-[#858d96]">
                {label}
            </span>

            <input
                id={id}
                type="time"
                step={60}
                value={value}
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
                className="
                    h-8
                    w-full
                    min-w-0
                    rounded-md
                    border
                    border-[#dfe3e7]
                    bg-white
                    px-2.5
                    text-xs
                    font-medium
                    tabular-nums
                    text-[#202328]
                    outline-none
                    transition-colors
                    focus:border-[#0078d6]
                    focus:ring-2
                    focus:ring-[#0078d6]/10
                    disabled:cursor-not-allowed
                    disabled:border-[#e7eaed]
                    disabled:bg-[#f3f5f7]
                    disabled:text-[#a0a6ae]
                "
            />
        </label>
    );
}


export default function AdminOpeningHours() {
    const t = useTranslations(
        "Admin.dashboard.openingHoursPanel"
    );

    const [hours, setHours] = useState<EditableOpeningHour[]>([]);
    const [savedHours, setSavedHours] = useState<EditableOpeningHour[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const [rowErrors, setRowErrors] = useState<
        Record<number, string>
    >({});

    const [reloadKey, setReloadKey] = useState(0);

    const isDirty = useMemo(
        () => JSON.stringify(hours) !== JSON.stringify(savedHours),
        [hours, savedHours]
    );

    const openDays = useMemo(
        () => hours.filter((hour) => !hour.closed).length,
        [hours]
    );

    const closedDays = useMemo(
        () => hours.filter((hour) => hour.closed).length,
        [hours]
    );

    const dayLabels: Record<AdminOpeningDay, string> = {
        Lunes: t("days.Lunes"),
        Martes: t("days.Martes"),
        "Miércoles": t("days.Miércoles"),
        Jueves: t("days.Jueves"),
        Viernes: t("days.Viernes"),
        "Sábado": t("days.Sábado"),
        Domingo: t("days.Domingo"),
    };


    // ========================================================
    // CARGA INICIAL
    // ========================================================

    useEffect(() => {
        const controller = new AbortController();

        async function loadHours() {
            setLoading(true);
            setError(null);
            setNotice(null);
            setRowErrors({});

            try {
                const result =
                    await getAdminOpeningHours.execute(
                        controller.signal
                    );

                const uniqueIds = new Set(
                    result.map((hour) => hour.id)
                );

                const uniqueDays = new Set(
                    result.map((hour) => hour.day)
                );

                if (
                    result.length !== 7 ||
                    uniqueIds.size !== 7 ||
                    uniqueDays.size !== 7
                ) {
                    throw new Error(
                        "La API no ha devuelto los siete días correctamente."
                    );
                }

                const editable = [...result]
                    .sort((a, b) => a.order - b.order)
                    .map(toEditable);

                if (controller.signal.aborted) return;

                setHours(editable);
                setSavedHours(editable);
            } catch (cause) {
                if (controller.signal.aborted) return;

                setError(
                    cause instanceof Error
                        ? cause.message
                        : "No se pudieron cargar los horarios."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadHours();

        return () => {
            controller.abort();
        };
    }, [reloadKey]);


    // ========================================================
    // EDICIÓN LOCAL
    // ========================================================

    function updateHour<K extends keyof EditableOpeningHour>(
        id: number,
        key: K,
        value: EditableOpeningHour[K]
    ) {
        setHours((current) =>
            current.map((hour) =>
                hour.id === id
                    ? { ...hour, [key]: value }
                    : hour
            )
        );

        setRowErrors((current) => {
            const next = { ...current };
            delete next[id];
            return next;
        });

        setError(null);
        setNotice(null);
    }

    function getValidationMessage(
        issue: ValidationIssue
    ): string {
        const day = dayLabels[issue.day];

        switch (issue.reason) {
            case "morningPair":
                return t("validation.morningPair", { day });

            case "afternoonPair":
                return t("validation.afternoonPair", { day });

            case "morningRange":
                return t("validation.morningRange", { day });

            case "afternoonRange":
                return t("validation.afternoonRange", { day });

            case "overlap":
                return t("validation.overlap", { day });

            case "noPeriod":
                return t("validation.noPeriod", { day });
        }
    }


    // ========================================================
    // DESCARTAR CAMBIOS
    // ========================================================

    function discardChanges() {
        setHours(savedHours.map((hour) => ({ ...hour })));
        setRowErrors({});
        setError(null);
        setNotice(null);
    }


    // ========================================================
    // RECARGAR
    // ========================================================

    function refreshHours() {
        if (
            isDirty &&
            !window.confirm(t("confirmReload"))
        ) {
            return;
        }

        setReloadKey((current) => current + 1);
    }


    // ========================================================
    // GUARDAR LOS SIETE DÍAS
    // ========================================================

    async function handleSave() {
        if (saving || loading) return;

        setError(null);
        setNotice(null);
        setRowErrors({});

        const uniqueIds = new Set(
            hours.map((hour) => hour.id)
        );

        const uniqueDays = new Set(
            hours.map((hour) => hour.day)
        );

        if (
            hours.length !== 7 ||
            uniqueIds.size !== 7 ||
            uniqueDays.size !== 7
        ) {
            setError(t("validation.invalidWeek"));
            return;
        }

        const issue = hours
            .map(validateHour)
            .find(
                (item): item is ValidationIssue =>
                    item !== null
            );

        if (issue) {
            setRowErrors({
                [issue.id]: getValidationMessage(issue),
            });

            setError(t("validation.reviewDay"));
            return;
        }

        setSaving(true);

        try {
            const payload = hours.map(toUpdate);

            const updated =
                await updateAdminOpeningHours.execute(payload);

            if (updated.length !== 7) {
                throw new Error(
                    t("errors.invalidResponse")
                );
            }

            const normalized = [...updated]
                .sort((a, b) => a.order - b.order)
                .map(toEditable);

            setHours(normalized);
            setSavedHours(normalized);
            setRowErrors({});
            setNotice(t("messages.saved"));
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : t("errors.saveFailed")
            );
        } finally {
            setSaving(false);
        }
    }


    // ========================================================
    // INTERFAZ
    // ========================================================

    return (
        <section className="space-y-3">
            {/* CABECERA COMPACTA Y RESUMEN */}
            <div className="flex flex-col gap-3 rounded-xl border border-[#e2e5e9] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(18,30,44,0.035)] lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0078d6]">
                        {t("eyebrow")}
                    </p>

                    <p className="mt-1 max-w-2xl text-xs leading-5 text-[#737b85]">
                        {t("description")}
                    </p>

                    {!loading && (
                        <span
                            className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                                isDirty
                                    ? "border-[#ead9b7] bg-[#fffaf0] text-[#8a641d]"
                                    : "border-[#cfe4d6] bg-[#f5fbf6] text-[#28653a]"
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    isDirty ? "bg-[#c18a2b]" : "bg-[#398451]"
                                }`}
                            />
                            {isDirty ? t("status.unsaved") : t("status.saved")}
                        </span>
                    )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <div className="flex min-w-[82px] items-center justify-between gap-3 rounded-lg border border-[#e7eaee] bg-[#fafbfc] px-3 py-2">
                        <span className="text-[10px] text-[#737b85]">
                            {t("summary.totalDays")}
                        </span>
                        <span className="text-sm font-semibold tabular-nums text-[#202328]">
                            {hours.length}
                        </span>
                    </div>

                    <div className="flex min-w-[82px] items-center justify-between gap-3 rounded-lg border border-[#dcebe1] bg-[#f7fbf8] px-3 py-2">
                        <span className="text-[10px] text-[#557362]">
                            {t("summary.openDays")}
                        </span>
                        <span className="text-sm font-semibold tabular-nums text-[#28653a]">
                            {openDays}
                        </span>
                    </div>

                    <div className="flex min-w-[82px] items-center justify-between gap-3 rounded-lg border border-[#eadfdf] bg-[#fdf9f9] px-3 py-2">
                        <span className="text-[10px] text-[#896565]">
                            {t("summary.closedDays")}
                        </span>
                        <span className="text-sm font-semibold tabular-nums text-[#9b4545]">
                            {closedDays}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={refreshHours}
                        disabled={loading || saving}
                        className="
                            inline-flex
                            min-h-9
                            items-center
                            justify-center
                            gap-2
                            rounded-lg
                            border
                            border-[#dfe3e7]
                            bg-white
                            px-3
                            text-xs
                            font-semibold
                            text-[#4f5964]
                            transition-colors
                            hover:border-[#0078d6]
                            hover:bg-[#f7fbff]
                            hover:text-[#0078d6]
                            disabled:cursor-not-allowed
                            disabled:opacity-50
                        "
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5"
                        >
                            <path d="M20 7v5h-5" />
                            <path d="M4 17v-5h5" />
                            <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12" />
                            <path d="M18.4 15a7 7 0 0 1-11.7 2L4 12" />
                        </svg>
                        {t("actions.refresh")}
                    </button>
                </div>
            </div>

            {/* MENSAJES */}
            {error && (
                <div role="alert" className="admin-toast admin-toast--error">
                    {error}
                </div>
            )}

            {notice && (
                <div role="status" className="admin-toast admin-toast--success">
                    {notice}
                </div>
            )}

            {/* CARGA / LISTADO */}
            {loading ? (
                <div
                    role="status"
                    className="rounded-xl border border-[#e2e5e9] bg-white px-5 py-10 text-center text-sm text-[#737b85]"
                >
                    <span className="mx-auto mb-3 block h-5 w-5 animate-spin rounded-full border-2 border-[#dfe3e7] border-t-[#0078d6]" />
                    {t("loading")}
                </div>
            ) : hours.length === 0 ? (
                <div className="rounded-xl border border-[#e2e5e9] bg-white px-5 py-10 text-center">
                    <p className="text-sm font-semibold text-[#202328]">
                        {t("empty.title")}
                    </p>
                    <p className="mt-2 text-xs text-[#737b85]">
                        {t("empty.description")}
                    </p>
                    <button
                        type="button"
                        onClick={refreshHours}
                        className="mt-4 min-h-9 rounded-lg bg-[#17191d] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0078d6]"
                    >
                        {t("actions.retry")}
                    </button>
                </div>
            ) : (
                <>
                    {/* LISTADO DE LOS SIETE DÍAS */}
                    <div className="overflow-hidden rounded-xl border border-[#e2e5e9] bg-white shadow-[0_1px_2px_rgba(18,30,44,0.035)]">
                        <div className="hidden grid-cols-[minmax(150px,0.8fr)_minmax(230px,1.25fr)_minmax(230px,1.25fr)] items-center gap-3 border-b border-[#e7eaee] bg-[#f7f9fb] px-4 py-2.5 xl:grid">
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#737b85]">
                                Día
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#737b85]">
                                {t("morning")}
                            </span>
                            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#737b85]">
                                {t("afternoon")}
                            </span>
                        </div>

                        <div className="divide-y divide-[#edf0f2]">
                            {hours.map((hour) => (
                                <article
                                    key={hour.id}
                                    className={`grid grid-cols-1 gap-x-3 gap-y-2 px-3 py-2.5 transition-colors hover:bg-[#f8fbfe] md:grid-cols-2 xl:grid-cols-[minmax(150px,0.8fr)_minmax(230px,1.25fr)_minmax(230px,1.25fr)] xl:items-center xl:gap-3 xl:px-4 ${
                                        hour.closed ? "bg-[#fafbfc]" : "bg-white"
                                    }`}
                                >
                                    <div className="flex min-w-0 items-center justify-between gap-3 md:col-span-2 xl:col-span-1 xl:block">
                                        <h3 className="text-sm font-semibold text-[#202328]">
                                            {dayLabels[hour.day]}
                                        </h3>

                                        <label
                                            className={`inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[10px] font-semibold transition-colors md:mt-1.5 ${
                                                hour.closed
                                                    ? "border-[#ead6d6] bg-[#fff7f7] text-[#9b4545]"
                                                    : "border-[#e1e6eb] bg-[#fafbfc] text-[#59636e] hover:border-[#b8d7ef]"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={hour.closed}
                                                disabled={saving}
                                                onChange={(event) =>
                                                    updateHour(
                                                        hour.id,
                                                        "closed",
                                                        event.target.checked,
                                                    )
                                                }
                                                className="h-3.5 w-3.5 accent-[#0078d6]"
                                            />
                                            {t("closedAllDay")}
                                        </label>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="mb-1 text-[10px] font-semibold text-[#737b85] xl:hidden">
                                            {t("morning")}
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <TimeField
                                                id={`morning-opening-${hour.id}`}
                                                label={t("opening")}
                                                value={hour.morningOpening}
                                                disabled={saving || hour.closed}
                                                onChange={(value) =>
                                                    updateHour(
                                                        hour.id,
                                                        "morningOpening",
                                                        value,
                                                    )
                                                }
                                            />
                                            <TimeField
                                                id={`morning-closing-${hour.id}`}
                                                label={t("closing")}
                                                value={hour.morningClosing}
                                                disabled={saving || hour.closed}
                                                onChange={(value) =>
                                                    updateHour(
                                                        hour.id,
                                                        "morningClosing",
                                                        value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="mb-1 text-[10px] font-semibold text-[#737b85] xl:hidden">
                                            {t("afternoon")}
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <TimeField
                                                id={`afternoon-opening-${hour.id}`}
                                                label={t("opening")}
                                                value={hour.afternoonOpening}
                                                disabled={saving || hour.closed}
                                                onChange={(value) =>
                                                    updateHour(
                                                        hour.id,
                                                        "afternoonOpening",
                                                        value,
                                                    )
                                                }
                                            />
                                            <TimeField
                                                id={`afternoon-closing-${hour.id}`}
                                                label={t("closing")}
                                                value={hour.afternoonClosing}
                                                disabled={saving || hour.closed}
                                                onChange={(value) =>
                                                    updateHour(
                                                        hour.id,
                                                        "afternoonClosing",
                                                        value,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>

                                    {rowErrors[hour.id] && (
                                        <p
                                            role="alert"
                                            className="rounded-md border border-[#f0c7c7] bg-[#fff7f7] px-3 py-2 text-[11px] leading-5 text-[#9b2929] md:col-span-2 xl:col-span-3"
                                        >
                                            {rowErrors[hour.id]}
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    </div>

                    {/* ACCIONES */}
                    <div className="flex flex-col gap-3 rounded-xl border border-[#e2e5e9] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(18,30,44,0.035)] sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-5 text-[#737b85]">
                            {isDirty
                                ? t("status.pendingChanges")
                                : t("status.noPendingChanges")}
                        </p>

                        <div className="flex flex-col-reverse gap-2 sm:flex-row">
                            <button
                                type="button"
                                onClick={discardChanges}
                                disabled={!isDirty || saving}
                                className="min-h-9 rounded-lg border border-[#dfe3e7] bg-white px-4 text-xs font-semibold text-[#59636e] transition-colors hover:border-[#b8d7ef] hover:bg-[#f7fbff] hover:text-[#0078d6] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {t("actions.discard")}
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleSave()}
                                disabled={!isDirty || saving || loading}
                                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#17191d] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0078d6] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving && (
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                )}
                                {saving
                                    ? t("actions.saving")
                                    : t("actions.save")}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </section>
    );

}