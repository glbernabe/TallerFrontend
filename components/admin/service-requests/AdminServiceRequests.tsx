"use client";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    useLocale,
    useTranslations,
} from "next-intl";

import type {
    AdminUser,
} from "../dashboard/types";

import type {
    AdminServiceRequest,
    AdminServiceRequestPage,
    ServiceRequestKind,
    ServiceRequestStatus,
    UpdateAdminServiceRequestInput,
} from "@/core/service-requests/domain/AdminServiceRequest";

import {
    AdminServiceRequestsRepositoryError,
} from "@/core/service-requests/application/ports/AdminServiceRequestsRepository";

import {
    adminServiceRequestsDependencies,
} from "@/lib/service-requests/adminServiceRequestsDependencies";

const PAGE_SIZE = 20;

type StatusFilter = "todos" | ServiceRequestStatus;

type RequestErrorTranslationKey =
    | "errors.unauthorized"
    | "errors.forbidden"
    | "errors.notFound"
    | "errors.unavailable"
    | "errors.invalidResponse"
    | "errors.actionFailed";

const KIND_OPTIONS: {
    value: ServiceRequestKind;
    translationKey:
        | "tabs.appointment"
        | "tabs.budgets"
        | "tabs.fleets";
}[] = [
    {
        value: "cita-previa",
        translationKey: "tabs.appointment",
    },
    {
        value: "presupuestos",
        translationKey: "tabs.budgets",
    },
    {
        value: "flotistas",
        translationKey: "tabs.fleets",
    },
];

const baseButtonClassName = `
    inline-flex
    min-h-10
    items-center
    justify-center
    gap-2
    border
    px-4
    py-2
    text-xs
    font-semibold
    transition-colors
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-[#0078d6]
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const primaryButtonClassName = `
    ${baseButtonClassName}
    border-[#0078d6]
    bg-[#0078d6]
    text-white
    hover:border-[#0066b5]
    hover:bg-[#0066b5]
`;

const secondaryButtonClassName = `
    ${baseButtonClassName}
    border-[#dfe3e7]
    bg-white
    text-[#424a53]
    hover:border-[#0078d6]
    hover:text-[#0078d6]
`;

const dangerButtonClassName = `
    ${baseButtonClassName}
    border-[#edd0d0]
    bg-white
    text-[#a12d2d]
    hover:border-[#c93b3b]
    hover:bg-[#fff7f7]
`;

const inputClassName = `
    mt-2
    block
    min-h-10
    w-full
    border
    border-[#dfe3e7]
    bg-white
    px-3
    py-2
    text-sm
    text-[#202328]
    outline-none
    transition-colors
    focus:border-[#0078d6]
    focus:ring-2
    focus:ring-[#0078d6]/10
    disabled:cursor-not-allowed
    disabled:bg-[#f5f6f7]
`;

// ============================================================
// FORMATO DE FECHAS
// ============================================================

function formatDate(
    value: string | null,
    locale: string,
): string {
    if (!value) {
        return "—";
    }

    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T12:00:00`
        : value.replace(" ", "T");

    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
    }).format(date);
}

function formatDateTime(
    value: string | null,
    locale: string,
): string {
    if (!value) {
        return "—";
    }

    const date = new Date(value.replace(" ", "T"));

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

function toDateTimeInputValue(
    value: string | null,
): string {
    if (!value) {
        return "";
    }

    return value
        .replace(" ", "T")
        .slice(0, 16);
}

// ============================================================
// ESTADOS
// ============================================================

function getStatusClass(status: string): string {
    const classes: Record<string, string> = {
        pendiente:
            "border-[#eadbb9] bg-[#fff9eb] text-[#86601a]",

        aceptada:
            "border-[#c9e6d3] bg-[#effaf2] text-[#277344]",

        reprogramada:
            "border-[#cbdcf1] bg-[#f0f6fd] text-[#33699f]",

        en_gestion:
            "border-[#cbdcf1] bg-[#f0f6fd] text-[#33699f]",

        respondida:
            "border-[#c9e6d3] bg-[#effaf2] text-[#277344]",

        contactado:
            "border-[#c9e6d3] bg-[#effaf2] text-[#277344]",

        archivada:
            "border-[#e0e3e7] bg-[#f5f6f7] text-[#737b85]",
    };

    return classes[status] ??
        "border-[#e0e3e7] bg-[#f5f6f7] text-[#737b85]";
}

function getInitialDraftStatus(
    item: AdminServiceRequest,
): string {
    if (item.kind === "cita-previa") {
        return item.estado === "reprogramada"
            ? "reprogramada"
            : "aceptada";
    }

    if (item.estado === "archivada") {
        return "pendiente";
    }

    return item.estado;
}

function isArchived(
    item: AdminServiceRequest,
): boolean {
    return item.estado === "archivada";
}

// ============================================================
// ERRORES DEL REPOSITORIO
// ============================================================

function getRequestErrorTranslationKey(
    error: unknown,
): RequestErrorTranslationKey {
    if (
        !(error instanceof AdminServiceRequestsRepositoryError)
    ) {
        return "errors.actionFailed";
    }

    switch (error.code) {
        case "unauthorized":
            return "errors.unauthorized";

        case "forbidden":
            return "errors.forbidden";

        case "not_found":
            return "errors.notFound";

        case "unavailable":
            return "errors.unavailable";

        case "invalid_response":
            return "errors.invalidResponse";

        case "rejected":
        default:
            return "errors.actionFailed";
    }
}

// ============================================================
// COMPONENTE DE INFORMACIÓN
// ============================================================

function InfoValue({
    label,
    value,
}: {
    label: string;
    value: string | number | null | undefined;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-[#8b929b]">
                {label}
            </dt>

            <dd className="mt-1 wrap-break-word text-sm leading-6 text-[#30363d]">
                {value === null || value === undefined || value === ""
                    ? "—"
                    : value}
            </dd>
        </div>
    );
}

// ============================================================
// INFORMACIÓN DE LA SOLICITUD
// ============================================================

function RequestInformation({
    item,
    locale,
}: {
    item: AdminServiceRequest;
    locale: string;
}) {
    const t = useTranslations(
        "Admin.dashboard.serviceRequestsPanel",
    );

    const vehicleLabels: Record<string, string> = {
        van: t("vehicleTypes.van"),
        truck: t("vehicleTypes.truck"),
        bus: t("vehicleTypes.bus"),
        fuso: t("vehicleTypes.fuso"),
        other: t("vehicleTypes.other"),
        vans: t("vehicleTypes.vans"),
        trucks: t("vehicleTypes.trucks"),
        buses: t("vehicleTypes.buses"),
    };

    const operationLabels: Record<string, string> = {
        maintenance: t("operationTypes.maintenance"),
        repair: t("operationTypes.repair"),
        diagnosis: t("operationTypes.diagnosis"),
        other: t("operationTypes.other"),
    };

    const preferredTimeLabels: Record<string, string> = {
        morning: t("preferredTimes.morning"),
        afternoon: t("preferredTimes.afternoon"),
        any: t("preferredTimes.any"),
    };

    if (item.kind === "cita-previa") {
        return (
            <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <InfoValue
                    label={t("fields.vehicleType")}
                    value={
                        vehicleLabels[item.vehicleType]
                        ?? item.vehicleType
                    }
                />

                <InfoValue
                    label={t("fields.makeModel")}
                    value={item.makeModel}
                />

                <InfoValue
                    label={t("fields.registration")}
                    value={item.registration}
                />

                <InfoValue
                    label={t("fields.customerType")}
                    value={
                        item.customerType === "yes"
                            ? t("customerTypes.yes")
                            : t("customerTypes.no")
                    }
                />

                <InfoValue
                    label={t("fields.operationType")}
                    value={
                        operationLabels[item.operationType]
                        ?? item.operationType
                    }
                />

                <InfoValue
                    label={t("fields.preferredDate")}
                    value={formatDate(item.preferredDate, locale)}
                />

                <InfoValue
                    label={t("fields.preferredTime")}
                    value={
                        preferredTimeLabels[item.preferredTime]
                        ?? item.preferredTime
                    }
                />

                <InfoValue
                    label={t("fields.confirmedDateTime")}
                    value={formatDateTime(
                        item.confirmedDateTime,
                        locale,
                    )}
                />

                <InfoValue
                    label={t("fields.company")}
                    value={item.company}
                />

                <InfoValue
                    label={t("fields.privacyAccepted")}
                    value={
                        item.privacyAccepted
                            ? t("values.yes")
                            : t("values.no")
                    }
                />
            </dl>
        );
    }

    if (item.kind === "presupuestos") {
        return (
            <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <InfoValue
                    label={t("fields.vehicleType")}
                    value={
                        vehicleLabels[item.vehicleType]
                        ?? item.vehicleType
                    }
                />

                <InfoValue
                    label={t("fields.makeModel")}
                    value={item.makeModel}
                />

                <InfoValue
                    label={t("fields.registration")}
                    value={item.registration}
                />

                <InfoValue
                    label={t("fields.mileage")}
                    value={
                        item.mileage === null
                            ? null
                            : t("units.kilometres", {
                                value: item.mileage.toLocaleString(locale),
                            })
                    }
                />

                <InfoValue
                    label={t("fields.operationType")}
                    value={
                        operationLabels[item.operationType]
                        ?? item.operationType
                    }
                />

                <InfoValue
                    label={t("fields.company")}
                    value={item.company}
                />

                <InfoValue
                    label={t("fields.privacyAccepted")}
                    value={
                        item.privacyAccepted
                            ? t("values.yes")
                            : t("values.no")
                    }
                />
            </dl>
        );
    }

    const fleetServiceLabels: Record<string, string> = {
        maintenance: t("fleetServiceTypes.maintenance"),
        diagnosisRepair: t("fleetServiceTypes.diagnosisRepair"),
        spareParts: t("fleetServiceTypes.spareParts"),
        fleetSupport: t("fleetServiceTypes.fleetSupport"),
        other: t("fleetServiceTypes.other"),
    };

    return (
        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoValue
                label={t("fields.company")}
                value={item.company}
            />

            <InfoValue
                label={t("fields.taxId")}
                value={item.taxId}
            />

            <InfoValue
                label={t("fields.fleetSize")}
                value={t("units.vehicles", {
                    value: item.fleetSize.toLocaleString(locale),
                })}
            />

            <InfoValue
                label={t("fields.vehicleTypes")}
                value={item.vehicleTypes
                    .map(
                        (vehicle) =>
                            vehicleLabels[vehicle] ?? vehicle,
                    )
                    .join(", ")}
            />

            <InfoValue
                label={t("fields.serviceType")}
                value={
                    fleetServiceLabels[item.serviceType]
                    ?? item.serviceType
                }
            />

            <InfoValue
                label={t("fields.privacyAccepted")}
                value={
                    item.privacyAccepted
                        ? t("values.yes")
                        : t("values.no")
                }
            />
        </dl>
    );
}

// ============================================================
// CONTACTO
// ============================================================

function RequestContact({
    item,
}: {
    item: AdminServiceRequest;
}) {
    const t = useTranslations(
        "Admin.dashboard.serviceRequestsPanel",
    );

    const name = item.kind === "flotistas"
        ? item.contactName
        : item.name;

    return (
        <div className="border-t border-[#edf0f2] pt-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b929b]">
                {t("contact.title")}
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
                <InfoValue
                    label={t("contact.name")}
                    value={name}
                />

                <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8b929b]">
                        {t("contact.email")}
                    </p>

                    <a
                        href={`mailto:${item.email}`}
                        className="mt-1 block break-all text-sm text-[#006fbd] underline-offset-4 hover:underline"
                    >
                        {item.email}
                    </a>
                </div>

                <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8b929b]">
                        {t("contact.phone")}
                    </p>

                    <a
                        href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}
                        className="mt-1 block text-sm text-[#006fbd] underline-offset-4 hover:underline"
                    >
                        {item.phone}
                    </a>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// ESTADO DE SPIGA+
// ============================================================

function RequestSpigaStatus({
    item,
    locale,
}: {
    item: AdminServiceRequest;
    locale: string;
}) {
    const t = useTranslations(
        "Admin.dashboard.serviceRequestsPanel",
    );

    const statusLabels = {
        pendiente: t("spiga.statuses.pending"),
        sincronizado: t("spiga.statuses.synced"),
        error: t("spiga.statuses.error"),
        no_aplica: t("spiga.statuses.notApplicable"),
    };

    const status = item.spigaEstadoSincronizacion;

    const statusClass = status === "sincronizado"
        ? "border-[#c9e6d3] bg-[#effaf2] text-[#277344]"
        : status === "error"
            ? "border-[#edd0d0] bg-[#fff7f7] text-[#a12d2d]"
            : "border-[#e0e3e7] bg-[#f5f6f7] text-[#737b85]";

    return (
        <div className="border-t border-[#edf0f2] pt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b929b]">
                        {t("spiga.title")}
                    </p>

                    <p className="mt-2 text-sm font-medium text-[#30363d]">
                        {statusLabels[status]}
                    </p>
                </div>

                <span
                    className={`inline-flex w-fit border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${statusClass}`}
                >
                    {statusLabels[status]}
                </span>
            </div>

            {item.spigaReferenciaId && (
                <p className="mt-3 text-xs text-[#737b85]">
                    {t("spiga.reference", {
                        reference: item.spigaReferenciaId,
                    })}
                </p>
            )}

            {item.spigaFechaSincronizacion && (
                <p className="mt-1 text-xs text-[#737b85]">
                    {t("spiga.lastSync", {
                        date: formatDateTime(
                            item.spigaFechaSincronizacion,
                            locale,
                        ),
                    })}
                </p>
            )}

            {item.spigaErrorSincronizacion && (
                <p className="mt-3 border-l-2 border-[#c93b3b] bg-[#fff8f8] px-3 py-2 text-xs leading-5 text-[#963131]">
                    {t("spiga.errorLabel")}:{" "}
                    {item.spigaErrorSincronizacion}
                </p>
            )}
        </div>
    );
}

// ============================================================
// EDITOR DE SOLICITUD
// ============================================================

function RequestEditor({
    item,
    draftStatus,
    draftConfirmedDateTime,
    draftNote,
    busy,
    onStatusChange,
    onDateTimeChange,
    onNoteChange,
    onSave,
    onCancel,
}: {
    item: AdminServiceRequest;
    draftStatus: string;
    draftConfirmedDateTime: string;
    draftNote: string;
    busy: boolean;
    onStatusChange: (value: string) => void;
    onDateTimeChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    onSave: () => void;
    onCancel: () => void;
}) {
    const t = useTranslations(
        "Admin.dashboard.serviceRequestsPanel",
    );

    let statusOptions: {
        value: string;
        label: string;
    }[];

    if (item.kind === "cita-previa") {
        statusOptions = [
            {
                value: "aceptada",
                label: t("editor.appointmentAccept"),
            },
            {
                value: "reprogramada",
                label: t("editor.appointmentReschedule"),
            },
        ];
    } else if (item.kind === "presupuestos") {
        statusOptions = [
            {
                value: "pendiente",
                label: t("statuses.pending"),
            },
            {
                value: "en_gestion",
                label: t("statuses.inManagement"),
            },
            {
                value: "respondida",
                label: t("statuses.answered"),
            },
        ];
    } else {
        statusOptions = [
            {
                value: "pendiente",
                label: t("statuses.pending"),
            },
            {
                value: "en_gestion",
                label: t("statuses.inManagement"),
            },
            {
                value: "contactado",
                label: t("statuses.contacted"),
            },
        ];
    }

    return (
        <section className="mt-5 border border-[#dce3e9] bg-[#f8fafc] p-5">
            <div className="mb-5">
                <h3 className="text-sm font-semibold text-[#202328]">
                    {t("editor.title")}
                </h3>

                <p className="mt-1 text-xs leading-5 text-[#737b85]">
                    {t("editor.description")}
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor={`request-status-${item.id}`}
                        className="block text-xs font-semibold text-[#515a64]"
                    >
                        {t("editor.status")}
                    </label>

                    <select
                        id={`request-status-${item.id}`}
                        value={draftStatus}
                        onChange={(event) =>
                            onStatusChange(event.currentTarget.value)
                        }
                        className={inputClassName}
                        disabled={busy}
                    >
                        {statusOptions.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {item.kind === "cita-previa" && (
                    <div>
                        <label
                            htmlFor={`request-datetime-${item.id}`}
                            className="block text-xs font-semibold text-[#515a64]"
                        >
                            {t("editor.confirmedDateTime")}
                        </label>

                        <input
                            id={`request-datetime-${item.id}`}
                            type="datetime-local"
                            value={draftConfirmedDateTime}
                            onChange={(event) =>
                                onDateTimeChange(
                                    event.currentTarget.value,
                                )
                            }
                            className={inputClassName}
                            required
                            disabled={busy}
                        />

                        <p className="mt-2 text-[11px] leading-5 text-[#737b85]">
                            {t("editor.confirmedDateTimeHint")}
                        </p>
                    </div>
                )}
            </div>

            <div className="mt-5">
                <label
                    htmlFor={`request-note-${item.id}`}
                    className="block text-xs font-semibold text-[#515a64]"
                >
                    {t("editor.note")}
                </label>

                <textarea
                    id={`request-note-${item.id}`}
                    value={draftNote}
                    onChange={(event) =>
                        onNoteChange(event.currentTarget.value)
                    }
                    rows={4}
                    maxLength={10000}
                    className={`${inputClassName} resize-y`}
                    placeholder={t("editor.notePlaceholder")}
                    disabled={busy}
                />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={onSave}
                    disabled={busy}
                    className={primaryButtonClassName}
                >
                    {busy
                        ? t("editor.saving")
                        : t("editor.save")}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={busy}
                    className={secondaryButtonClassName}
                >
                    {t("editor.cancel")}
                </button>
            </div>
        </section>
    );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function AdminServiceRequests({
    user,
}: {
    user: AdminUser;
}) {
    const t = useTranslations(
        "Admin.dashboard.serviceRequestsPanel",
    );

    const locale = useLocale();

    const canManage =
        user.role === "admin" ||
        user.role === "admin_principal";

    const [activeKind, setActiveKind] =
        useState<ServiceRequestKind>("cita-previa");

    const [statusFilter, setStatusFilter] =
        useState<StatusFilter>("todos");

    const [showTrash, setShowTrash] = useState(false);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] =
        useState<AdminServiceRequestPage | null>(null);

    const [loadedRequestKey, setLoadedRequestKey] =
        useState<string | null>(null);

    const [loadingMoreKey, setLoadingMoreKey] =
        useState<string | null>(null);

    const [refreshKey, setRefreshKey] = useState(0);

    const [listError, setListError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const [busyId, setBusyId] = useState<string | null>(null);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [draftStatus, setDraftStatus] = useState("");

    const [draftConfirmedDateTime, setDraftConfirmedDateTime] =
        useState("");

    const [draftNote, setDraftNote] = useState("");

    const requestGenerationRef = useRef(0);

    // --------------------------------------------------------
    // IDENTIFICADOR DE CONSULTA
    // --------------------------------------------------------

    const requestKey = JSON.stringify([
        activeKind,
        debouncedSearch,
        statusFilter,
        showTrash,
        refreshKey,
    ]);

    // --------------------------------------------------------
    // ESTADOS DERIVADOS
    // --------------------------------------------------------

    const loading = loadedRequestKey !== requestKey;

    const loadingMore = loadingMoreKey === requestKey;

    const currentListError =
        loadedRequestKey === requestKey
            ? listError
            : null;

    const statusLabels: Record<string, string> = {
        pendiente: t("statuses.pending"),
        aceptada: t("statuses.accepted"),
        reprogramada: t("statuses.rescheduled"),
        en_gestion: t("statuses.inManagement"),
        respondida: t("statuses.answered"),
        contactado: t("statuses.contacted"),
        archivada: t("statuses.archived"),
    };

    const statusOptions: {
        value: ServiceRequestStatus;
        label: string;
    }[] = activeKind === "cita-previa"
        ? [
            {
                value: "pendiente",
                label: t("statuses.pending"),
            },
            {
                value: "aceptada",
                label: t("statuses.accepted"),
            },
            {
                value: "reprogramada",
                label: t("statuses.rescheduled"),
            },
            {
                value: "archivada",
                label: t("statuses.archived"),
            },
        ]
        : activeKind === "presupuestos"
            ? [
                {
                    value: "pendiente",
                    label: t("statuses.pending"),
                },
                {
                    value: "en_gestion",
                    label: t("statuses.inManagement"),
                },
                {
                    value: "respondida",
                    label: t("statuses.answered"),
                },
                {
                    value: "archivada",
                    label: t("statuses.archived"),
                },
            ]
            : [
                {
                    value: "pendiente",
                    label: t("statuses.pending"),
                },
                {
                    value: "en_gestion",
                    label: t("statuses.inManagement"),
                },
                {
                    value: "contactado",
                    label: t("statuses.contacted"),
                },
                {
                    value: "archivada",
                    label: t("statuses.archived"),
                },
            ];

    // --------------------------------------------------------
    // BÚSQUEDA CON RETRASO
    // --------------------------------------------------------

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
        }, 300);

        return () => {
            window.clearTimeout(timeout);
        };
    }, [search]);

    // --------------------------------------------------------
    // LISTADO: CASO DE USO
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        const generation =
            ++requestGenerationRef.current;

        adminServiceRequestsDependencies.list
            .execute(
                activeKind,
                {
                    busqueda: debouncedSearch || undefined,

                    estado: statusFilter === "todos"
                        ? undefined
                        : statusFilter,

                    papelera: showTrash,
                    limit: PAGE_SIZE,
                    offset: 0,
                },
                controller.signal,
            )
            .then((result) => {
                if (
                    controller.signal.aborted ||
                    requestGenerationRef.current !== generation
                ) {
                    return;
                }

                setPage(result);
                setListError(null);
                setEditingId(null);
                setLoadingMoreKey(null);
                setLoadedRequestKey(requestKey);
            })
            .catch((error: unknown) => {
                if (
                    controller.signal.aborted ||
                    requestGenerationRef.current !== generation
                ) {
                    return;
                }

                setPage(null);

                setListError(
                    error instanceof AdminServiceRequestsRepositoryError
                        ? t(getRequestErrorTranslationKey(error))
                        : t("errors.loadFailed"),
                );

                setLoadingMoreKey(null);
                setLoadedRequestKey(requestKey);
            });

        return () => {
            controller.abort();
        };
    }, [
        activeKind,
        debouncedSearch,
        statusFilter,
        showTrash,
        refreshKey,
        requestKey,
        t,
    ]);

    // --------------------------------------------------------
    // PAGINACIÓN: CASO DE USO
    // --------------------------------------------------------

    async function handleLoadMore() {
        if (
            !page ||
            !page.has_more ||
            loadingMore
        ) {
            return;
        }

        const generation = requestGenerationRef.current;

        setLoadingMoreKey(requestKey);
        setListError(null);

        try {
            const result =
                await adminServiceRequestsDependencies.list.execute(
                    activeKind,
                    {
                        busqueda: debouncedSearch || undefined,

                        estado: statusFilter === "todos"
                            ? undefined
                            : statusFilter,

                        papelera: showTrash,
                        limit: PAGE_SIZE,
                        offset: page.items.length,
                    },
                );

            if (
                requestGenerationRef.current !== generation
            ) {
                return;
            }

            setPage((current) => {
                if (!current) {
                    return result;
                }

                return {
                    ...result,
                    items: [
                        ...current.items,
                        ...result.items,
                    ],
                };
            });
        } catch (error) {
            if (requestGenerationRef.current === generation) {
                setListError(
                    error instanceof AdminServiceRequestsRepositoryError
                        ? t(getRequestErrorTranslationKey(error))
                        : t("errors.loadFailed"),
                );
            }
        } finally {
            if (requestGenerationRef.current === generation) {
                setLoadingMoreKey(null);
            }
        }
    }

    // --------------------------------------------------------
    // OPERACIONES COMUNES: CASOS DE USO
    // --------------------------------------------------------

    async function executeMutation(
        id: string,
        operation: () => Promise<void>,
        successMessage: string,
        onSuccess?: () => void,
    ) {
        if (busyId !== null) {
            return;
        }

        setBusyId(id);
        setActionError(null);
        setNotice(null);

        try {
            await operation();

            setNotice(successMessage);

            onSuccess?.();

            setRefreshKey((current) => current + 1);
        } catch (error) {
            setActionError(
                error instanceof AdminServiceRequestsRepositoryError
                    ? t(getRequestErrorTranslationKey(error))
                    : t("errors.actionFailed"),
            );
        } finally {
            setBusyId(null);
        }
    }

    function startEditing(item: AdminServiceRequest) {
        setActionError(null);
        setNotice(null);

        setEditingId(item.id);

        setDraftStatus(
            getInitialDraftStatus(item),
        );

        setDraftNote(
            item.notaAdmin ?? "",
        );

        setDraftConfirmedDateTime(
            item.kind === "cita-previa"
                ? toDateTimeInputValue(
                    item.confirmedDateTime,
                )
                : "",
        );
    }

    // --------------------------------------------------------
    // GUARDAR CAMBIOS: CASO DE USO
    // --------------------------------------------------------

    function saveChanges(item: AdminServiceRequest) {
        let input: UpdateAdminServiceRequestInput;

        const notaAdmin = draftNote.trim() || null;

        if (item.kind === "cita-previa") {
            if (
                draftStatus !== "aceptada" &&
                draftStatus !== "reprogramada"
            ) {
                setActionError(
                    t("errors.invalidAppointmentStatus"),
                );

                return;
            }

            if (!draftConfirmedDateTime) {
                setActionError(
                    t("errors.appointmentDateRequired"),
                );

                return;
            }

            input = {
                kind: "cita-previa",
                data: {
                    estado: draftStatus as
                        | "aceptada"
                        | "reprogramada",

                    fechaHoraConfirmada:
                        draftConfirmedDateTime,

                    notaAdmin,
                },
            };
        } else if (item.kind === "presupuestos") {
            if (
                draftStatus !== "pendiente" &&
                draftStatus !== "en_gestion" &&
                draftStatus !== "respondida"
            ) {
                setActionError(
                    t("errors.invalidBudgetStatus"),
                );

                return;
            }

            input = {
                kind: "presupuestos",
                data: {
                    estado: draftStatus as
                        | "pendiente"
                        | "en_gestion"
                        | "respondida",

                    notaAdmin,
                },
            };
        } else {
            if (
                draftStatus !== "pendiente" &&
                draftStatus !== "en_gestion" &&
                draftStatus !== "contactado"
            ) {
                setActionError(
                    t("errors.invalidFleetStatus"),
                );

                return;
            }

            input = {
                kind: "flotistas",
                data: {
                    estado: draftStatus as
                        | "pendiente"
                        | "en_gestion"
                        | "contactado",

                    notaAdmin,
                },
            };
        }

        void executeMutation(
            item.id,

            () =>
                adminServiceRequestsDependencies.update.execute(
                    item.id,
                    input,
                ),

            t("messages.updated"),

            () => setEditingId(null),
        );
    }

    // --------------------------------------------------------
    // ARCHIVAR: CASO DE USO
    // --------------------------------------------------------

    function handleArchive(item: AdminServiceRequest) {
        if (
            !window.confirm(
                t("confirm.archive", {
                    id: item.id,
                }),
            )
        ) {
            return;
        }

        void executeMutation(
            item.id,

            () =>
                adminServiceRequestsDependencies.archive.execute(
                    item.kind,
                    item.id,
                ),

            t("messages.archived"),
        );
    }

    // --------------------------------------------------------
    // PAPELERA: CASO DE USO
    // --------------------------------------------------------

    function handleDelete(item: AdminServiceRequest) {
        if (
            !window.confirm(
                t("confirm.delete", {
                    id: item.id,
                }),
            )
        ) {
            return;
        }

        void executeMutation(
            item.id,

            () =>
                adminServiceRequestsDependencies.delete.execute(
                    item.kind,
                    item.id,
                ),

            t("messages.deleted"),
        );
    }

    // --------------------------------------------------------
    // RESTAURAR: CASO DE USO
    // --------------------------------------------------------

    function handleRestore(item: AdminServiceRequest) {
        if (
            !window.confirm(
                t("confirm.restore", {
                    id: item.id,
                }),
            )
        ) {
            return;
        }

        void executeMutation(
            item.id,

            () =>
                adminServiceRequestsDependencies.restore.execute(
                    item.kind,
                    item.id,
                ),

            t("messages.restored"),
        );
    }

    // --------------------------------------------------------
    // CAMBIOS DE PESTAÑA Y FILTROS
    // --------------------------------------------------------

    function handleKindChange(
        nextKind: ServiceRequestKind,
    ) {
        setActiveKind(nextKind);
        setStatusFilter("todos");
        setEditingId(null);
        setActionError(null);
        setNotice(null);
    }

    function getRequestTitle(
        item: AdminServiceRequest,
    ): string {
        if (item.kind === "cita-previa") {
            return t("requestTitles.appointment", {
                id: item.id,
            });
        }

        if (item.kind === "presupuestos") {
            return t("requestTitles.budget", {
                id: item.id,
            });
        }

        return t("requestTitles.fleet", {
            id: item.id,
        });
    }

    // --------------------------------------------------------
    // RENDER
    // --------------------------------------------------------

    return (
        <div className="mx-auto w-full max-w-[1500px]">
            <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe3e7] pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0078d6]">
                        {t("heading.eyebrow")}
                    </p>

                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#17191d] sm:text-3xl">
                        {t("heading.title")}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#737b85]">
                        {t("heading.description")}
                    </p>
                </div>

                <div className="text-xs text-[#737b85]">
                    {t("heading.user", {
                        name: user.displayName,
                    })}
                </div>
            </header>

            {/* PESTAÑAS */}

            <div
                className="mb-6 flex flex-wrap gap-2 border-b border-[#dfe3e7]"
                role="tablist"
                aria-label={t("tabs.ariaLabel")}
            >
                {KIND_OPTIONS.map((option) => {
                    const active =
                        activeKind === option.value;

                    return (
                        <button
                            key={option.value}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() =>
                                handleKindChange(option.value)
                            }
                            className={`
                                min-h-11
                                border-b-2
                                px-4
                                text-sm
                                font-semibold
                                transition-colors
                                ${
                                    active
                                        ? "border-[#0078d6] text-[#0078d6]"
                                        : "border-transparent text-[#737b85] hover:text-[#202328]"
                                }
                            `}
                        >
                            {t(option.translationKey)}
                        </button>
                    );
                })}
            </div>

            {/* FILTROS */}

            <section className="mb-6 border border-[#e2e5e9] bg-white p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_230px_auto_auto] lg:items-end">
                    <div>
                        <label
                            htmlFor="service-request-search"
                            className="block text-xs font-semibold text-[#515a64]"
                        >
                            {t("filters.searchLabel")}
                        </label>

                        <input
                            id="service-request-search"
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.currentTarget.value,
                                )
                            }
                            placeholder={t("filters.searchPlaceholder")}
                            className={inputClassName}
                            autoComplete="off"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="service-request-status"
                            className="block text-xs font-semibold text-[#515a64]"
                        >
                            {t("filters.statusLabel")}
                        </label>

                        <select
                            id="service-request-status"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.currentTarget.value as StatusFilter,
                                )
                            }
                            className={inputClassName}
                        >
                            <option value="todos">
                                {t("filters.allStatuses")}
                            </option>

                            {statusOptions.map((status) => (
                                <option
                                    key={status.value}
                                    value={status.value}
                                >
                                    {status.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setShowTrash((current) => !current);
                            setEditingId(null);
                        }}
                        aria-pressed={showTrash}
                        className={
                            showTrash
                                ? primaryButtonClassName
                                : secondaryButtonClassName
                        }
                    >
                        {showTrash
                            ? t("filters.showActive")
                            : t("filters.showTrash")}
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            setRefreshKey((current) => current + 1)
                        }
                        disabled={loading}
                        className={secondaryButtonClassName}
                    >
                        {t("filters.refresh")}
                    </button>
                </div>
            </section>

            {/* AVISOS */}

            {notice && (
                <p
                    role="status"
                    className="mb-5 border border-[#c9e6d3] bg-[#effaf2] px-4 py-3 text-sm text-[#277344]"
                >
                    {notice}
                </p>
            )}

            {actionError && (
                <p
                    role="alert"
                    className="mb-5 border border-[#edd0d0] bg-[#fff7f7] px-4 py-3 text-sm text-[#a12d2d]"
                >
                    {actionError}
                </p>
            )}

            {currentListError && (
                <div
                    role="alert"
                    className="mb-5 border border-[#edd0d0] bg-white p-5"
                >
                    <p className="text-sm font-semibold text-[#a12d2d]">
                        {t("errors.loadTitle")}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-[#737b85]">
                        {currentListError}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setRefreshKey((current) => current + 1)
                        }
                        className={`${secondaryButtonClassName} mt-4`}
                    >
                        {t("filters.refresh")}
                    </button>
                </div>
            )}

            {/* CONTADOR */}

            {page && !loading && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#737b85]">
                        {t("resultsCount", {
                            count: page.items.length,
                            total: page.total,
                        })}
                    </p>

                    {showTrash && (
                        <span className="border border-[#e0e3e7] bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#737b85]">
                            {t("trashLabel")}
                        </span>
                    )}
                </div>
            )}

            {!canManage && (
                <p className="mb-4 border border-[#e2e5e9] bg-white px-4 py-3 text-xs leading-5 text-[#737b85]">
                    {t("readOnly")}
                </p>
            )}

            {/* LISTADO */}

            <div className="space-y-4">
                {loading && (
                    <div className="border border-[#e2e5e9] bg-white px-6 py-12 text-center">
                        <p className="text-sm font-medium text-[#515a64]">
                            {t("loading")}
                        </p>
                    </div>
                )}

                {!loading && page && page.items.length === 0 && (
                    <div className="border border-[#e2e5e9] bg-white px-6 py-14 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#e2e5e9] bg-[#f7f8f9] text-[#737b85]">
                            <svg
                                viewBox="0 0 24 24"
                                className="h-6 w-6"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M4 5h16v14H4z" />
                                <path d="M8 9h8M8 13h8M8 17h4" />
                            </svg>
                        </div>

                        <h2 className="mt-4 text-base font-semibold text-[#202328]">
                            {t("empty.title")}
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-[#737b85]">
                            {t("empty.description")}
                        </p>
                    </div>
                )}

                {!loading && page?.items.map((item) => {
                    const isBusy = busyId === item.id;
                    const isEditing = editingId === item.id;
                    const archived = isArchived(item);

                    return (
                        <article
                            key={`${item.kind}-${item.id}`}
                            className="border border-[#e2e5e9] bg-white"
                        >
                            <div className="flex flex-col justify-between gap-4 border-b border-[#edf0f2] p-5 sm:flex-row sm:items-start">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base font-semibold text-[#202328]">
                                            {getRequestTitle(item)}
                                        </h2>

                                        <span
                                            className={`
                                                border
                                                px-2.5
                                                py-1
                                                text-[10px]
                                                font-semibold
                                                uppercase
                                                tracking-wide
                                                ${getStatusClass(item.estado)}
                                            `}
                                        >
                                            {statusLabels[item.estado]
                                                ?? t("statuses.unknown")}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-xs text-[#858d96]">
                                        {t("receivedAt", {
                                            date: formatDateTime(
                                                item.fechaCreacion,
                                                locale,
                                            ),
                                        })}
                                    </p>
                                </div>

                                {!showTrash && (
                                    <div className="flex flex-wrap gap-2">
                                        {!archived && canManage && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    isEditing
                                                        ? setEditingId(null)
                                                        : startEditing(item)
                                                }
                                                disabled={isBusy}
                                                className={secondaryButtonClassName}
                                            >
                                                {isEditing
                                                    ? t("actions.closeManagement")
                                                    : t("actions.manage")}
                                            </button>
                                        )}

                                        {canManage && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleArchive(item)
                                                }
                                                disabled={isBusy || archived}
                                                className={secondaryButtonClassName}
                                            >
                                                {t("actions.archive")}
                                            </button>
                                        )}

                                        {canManage && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(item)
                                                }
                                                disabled={isBusy}
                                                className={dangerButtonClassName}
                                            >
                                                {t("actions.trash")}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {showTrash && canManage && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRestore(item)
                                        }
                                        disabled={isBusy}
                                        className={primaryButtonClassName}
                                    >
                                        {t("actions.restore")}
                                    </button>
                                )}
                            </div>

                            <div className="space-y-5 p-5">
                                <RequestInformation
                                    item={item}
                                    locale={locale}
                                />

                                <RequestContact item={item} />

                                {item.kind === "cita-previa" && (
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b929b]">
                                            {t("sections.appointmentDetails")}
                                        </p>

                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#515a64]">
                                            {item.details}
                                        </p>
                                    </div>
                                )}

                                {item.kind === "presupuestos" && (
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b929b]">
                                            {t("sections.budgetDetails")}
                                        </p>

                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#515a64]">
                                            {item.details}
                                        </p>
                                    </div>
                                )}

                                {item.kind === "flotistas" && item.details && (
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8b929b]">
                                            {t("sections.fleetDetails")}
                                        </p>

                                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#515a64]">
                                            {item.details}
                                        </p>
                                    </div>
                                )}

                                {item.notaAdmin && (
                                    <div className="border-l-2 border-[#0078d6] bg-[#f5f9fd] px-4 py-3">
                                        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#47749a]">
                                            {t("editor.note")}
                                        </p>

                                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#405568]">
                                            {item.notaAdmin}
                                        </p>
                                    </div>
                                )}

                                <RequestSpigaStatus
                                    item={item}
                                    locale={locale}
                                />

                                {isEditing && canManage && (
                                    <RequestEditor
                                        item={item}
                                        draftStatus={draftStatus}
                                        draftConfirmedDateTime={draftConfirmedDateTime}
                                        draftNote={draftNote}
                                        busy={isBusy}
                                        onStatusChange={setDraftStatus}
                                        onDateTimeChange={setDraftConfirmedDateTime}
                                        onNoteChange={setDraftNote}
                                        onSave={() => saveChanges(item)}
                                        onCancel={() => setEditingId(null)}
                                    />
                                )}

                                {isBusy && (
                                    <p
                                        role="status"
                                        className="text-xs text-[#737b85]"
                                    >
                                        {t("actions.processing")}
                                    </p>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* CARGAR MÁS */}

            {!loading && page?.has_more && !currentListError && (
                <div className="mt-7 flex justify-center">
                    <button
                        type="button"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className={secondaryButtonClassName}
                    >
                        {loadingMore
                            ? t("pagination.loadingMore")
                            : t("pagination.loadMore")}
                    </button>
                </div>
            )}
        </div>
    );
}