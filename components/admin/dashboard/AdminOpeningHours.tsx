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

type TimeFieldName =
    | "morningOpening"
    | "morningClosing"
    | "afternoonOpening"
    | "afternoonClosing";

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
        <label
            htmlFor={id}
            className="block min-w-0"
        >
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-[#858d96]">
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
                    min-h-10
                    w-full
                    min-w-0
                    border
                    border-[#dfe3e7]
                    bg-white
                    px-3
                    text-sm
                    text-[#202328]
                    outline-none
                    transition-colors
                    focus:border-[#0078d6]
                    disabled:cursor-not-allowed
                    disabled:bg-[#f1f3f5]
                    disabled:text-[#a0a6ae]
                "
            />
        </label>
    );
}


function SummaryCard({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <article className="border border-[#e2e5e9] bg-white p-4">
            <p className="text-xs text-[#737b85]">
                {label}
            </p>

            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#17191d]">
                {value}
            </p>
        </article>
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
        <section className="space-y-5">

            {/* CABECERA DEL MÓDULO */}

            <div className="flex flex-col gap-4 border border-[#e2e5e9] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0078d6]">
                        {t("eyebrow")}
                    </p>

                    <p className="mt-2 max-w-2xl text-xs leading-5 text-[#737b85]">
                        {t("description")}
                    </p>

                    {!loading && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[10px] font-semibold ${
                                    isDirty
                                        ? "border-[#ead9b7] bg-[#fffaf0] text-[#8a641d]"
                                        : "border-[#cfe4d6] bg-[#f5fbf6] text-[#28653a]"
                                }`}
                            >
                                <span
                                    className={`h-1.5 w-1.5 rounded-full ${
                                        isDirty
                                            ? "bg-[#c18a2b]"
                                            : "bg-[#398451]"
                                    }`}
                                />

                                {isDirty
                                    ? t("status.unsaved")
                                    : t("status.saved")}
                            </span>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={refreshHours}
                    disabled={loading || saving}
                    className="
                        inline-flex
                        min-h-10
                        shrink-0
                        items-center
                        justify-center
                        gap-2
                        border
                        border-[#dfe3e7]
                        bg-white
                        px-4
                        text-xs
                        font-semibold
                        text-[#4f5964]
                        transition-colors
                        hover:border-[#0078d6]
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
                        className="h-4 w-4"
                    >
                        <path d="M20 7v5h-5" />
                        <path d="M4 17v-5h5" />
                        <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12" />
                        <path d="M18.4 15a7 7 0 0 1-11.7 2L4 12" />
                    </svg>

                    {t("actions.refresh")}
                </button>
            </div>


            {/* RESUMEN */}

            <div className="grid gap-3 sm:grid-cols-3">
                <SummaryCard
                    label={t("summary.totalDays")}
                    value={hours.length}
                />

                <SummaryCard
                    label={t("summary.openDays")}
                    value={openDays}
                />

                <SummaryCard
                    label={t("summary.closedDays")}
                    value={closedDays}
                />
            </div>


            {/* MENSAJES */}

            {error && (
                <div
                    role="alert"
                    className="border border-[#f0c7c7] bg-[#fff7f7] px-4 py-3 text-sm text-[#9b2929]"
                >
                    {error}
                </div>
            )}

            {notice && (
                <div
                    role="status"
                    className="border border-[#cfe4d6] bg-[#f5fbf6] px-4 py-3 text-sm text-[#28653a]"
                >
                    {notice}
                </div>
            )}


            {/* CARGA */}

            {loading ? (
                <div
                    role="status"
                    className="border border-[#e2e5e9] bg-white px-5 py-12 text-center text-sm text-[#737b85]"
                >
                    <span className="mx-auto mb-3 block h-5 w-5 animate-spin rounded-full border-2 border-[#dfe3e7] border-t-[#0078d6]" />
                    {t("loading")}
                </div>
            ) : hours.length === 0 ? (
                <div className="border border-[#e2e5e9] bg-white px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-[#202328]">
                        {t("empty.title")}
                    </p>

                    <p className="mt-2 text-xs text-[#737b85]">
                        {t("empty.description")}
                    </p>

                    <button
                        type="button"
                        onClick={refreshHours}
                        className="mt-5 min-h-9 bg-[#17191d] px-4 text-xs font-semibold text-white hover:bg-[#0078d6]"
                    >
                        {t("actions.retry")}
                    </button>
                </div>
            ) : (
                <>
                    {/* SIETE DÍAS */}

                    <div className="grid gap-4 lg:grid-cols-2">
                        {hours.map((hour) => (
                            <article
                                key={hour.id}
                                className="min-w-0 border border-[#e2e5e9] bg-white"
                            >
                                {/* CABECERA DEL DÍA */}

                                <div className="flex flex-col gap-3 border-b border-[#edf0f2] p-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="text-sm font-semibold text-[#202328]">
                                            {dayLabels[hour.day]}
                                        </h3>

                                        <p className="mt-1 text-[10px] text-[#9299a1]">
                                            {t("dayOrder", {
                                                order: hour.order,
                                            })}
                                        </p>
                                    </div>

                                    <label
                                        className={`
                                            inline-flex
                                            min-h-9
                                            cursor-pointer
                                            items-center
                                            gap-2
                                            border
                                            px-3
                                            text-xs
                                            font-semibold
                                            transition-colors
                                            ${
                                                hour.closed
                                                    ? "border-[#ead6d6] bg-[#fff7f7] text-[#9b4545]"
                                                    : "border-[#dfe3e7] bg-[#fafbfc] text-[#4f5964]"
                                            }
                                        `}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={hour.closed}
                                            onChange={(event) =>
                                                updateHour(
                                                    hour.id,
                                                    "closed",
                                                    event.target.checked
                                                )
                                            }
                                            className="h-4 w-4 accent-[#0078d6]"
                                        />

                                        {t("closedAllDay")}
                                    </label>
                                </div>


                                {/* TURNOS */}

                                <div className="space-y-3 p-4">
                                    {hour.closed ? (
                                        <div className="flex min-h-[116px] items-center justify-center border border-dashed border-[#e4e7ea] bg-[#fafbfc] px-4 text-center">
                                            <div>
                                                <p className="text-sm font-semibold text-[#626a73]">
                                                    {t("closedAllDay")}
                                                </p>

                                                <p className="mt-1 text-xs text-[#9299a1]">
                                                    {t("closedDescription")}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            {/* TURNO DE MAÑANA */}

                                            <div className="border border-[#edf0f2] p-3">
                                                <div className="mb-3 flex items-center justify-between gap-2">
                                                    <p className="text-xs font-semibold text-[#343a40]">
                                                        {t("morning")}
                                                    </p>

                                                    <span className="text-[9px] text-[#9299a1]">
                                                        {t("optional")}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <TimeField
                                                        id={`morning-opening-${hour.id}`}
                                                        label={t("opening")}
                                                        value={hour.morningOpening}
                                                        disabled={saving}
                                                        onChange={(value) =>
                                                            updateHour(
                                                                hour.id,
                                                                "morningOpening",
                                                                value
                                                            )
                                                        }
                                                    />

                                                    <TimeField
                                                        id={`morning-closing-${hour.id}`}
                                                        label={t("closing")}
                                                        value={hour.morningClosing}
                                                        disabled={saving}
                                                        onChange={(value) =>
                                                            updateHour(
                                                                hour.id,
                                                                "morningClosing",
                                                                value
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>


                                            {/* TURNO DE TARDE */}

                                            <div className="border border-[#edf0f2] p-3">
                                                <div className="mb-3 flex items-center justify-between gap-2">
                                                    <p className="text-xs font-semibold text-[#343a40]">
                                                        {t("afternoon")}
                                                    </p>

                                                    <span className="text-[9px] text-[#9299a1]">
                                                        {t("optional")}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <TimeField
                                                        id={`afternoon-opening-${hour.id}`}
                                                        label={t("opening")}
                                                        value={hour.afternoonOpening}
                                                        disabled={saving}
                                                        onChange={(value) =>
                                                            updateHour(
                                                                hour.id,
                                                                "afternoonOpening",
                                                                value
                                                            )
                                                        }
                                                    />

                                                    <TimeField
                                                        id={`afternoon-closing-${hour.id}`}
                                                        label={t("closing")}
                                                        value={hour.afternoonClosing}
                                                        disabled={saving}
                                                        onChange={(value) =>
                                                            updateHour(
                                                                hour.id,
                                                                "afternoonClosing",
                                                                value
                                                            )
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <p className="text-[10px] leading-4 text-[#9299a1]">
                                                {t("turnHelp")}
                                            </p>
                                        </>
                                    )}

                                    {rowErrors[hour.id] && (
                                        <p
                                            role="alert"
                                            className="border border-[#f0c7c7] bg-[#fff7f7] px-3 py-2 text-[11px] leading-5 text-[#9b2929]"
                                        >
                                            {rowErrors[hour.id]}
                                        </p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>


                    {/* ACCIONES */}

                    <div className="flex flex-col gap-3 border border-[#e2e5e9] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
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
                                className="
                                    min-h-10
                                    border
                                    border-[#dfe3e7]
                                    bg-white
                                    px-4
                                    text-xs
                                    font-semibold
                                    text-[#59636e]
                                    transition-colors
                                    hover:bg-[#f7f8f9]
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                            >
                                {t("actions.discard")}
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleSave()}
                                disabled={!isDirty || saving || loading}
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
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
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