"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import { useTranslations } from "next-intl";

import type { AdminUser } from "../dashboard/types";

import {
    adminCurriculumDependencies,
} from "@/lib/curriculums/adminCurriculumDependencies";

import CurriculumCard from "./CurriculumCard";
import CurriculumPreviewModal from "./CurriculumPreviewModal";

import type {
    AdminCurriculum,
    AdminCurriculumFilters,
    AdminCurriculumStats,
    CurriculumEstado,
} from "./types";

// ============================================================
// TIPOS
// ============================================================

type CurriculumFilter =
    | "all"
    | "pending"
    | "preselected"
    | "rejected"
    | "favorites"
    | "trash";

interface CurriculumListResult {
    requestKey: string;
    items: AdminCurriculum[];
    total: number;
    hasMore: boolean;
    error: string | null;
}

interface CurriculumStatsResult {
    requestKey: number;
    stats: AdminCurriculumStats;
    error: string | null;
}

const PAGE_SIZE = 20;

const FILTERS: CurriculumFilter[] = [
    "all",
    "pending",
    "preselected",
    "rejected",
    "favorites",
    "trash",
];

const EMPTY_STATS: AdminCurriculumStats = {
    total: 0,
    pendientes: 0,
    preseleccionados: 0,
    descartados: 0,
    favoritos: 0,
    papelera: 0,
};

// ============================================================
// ICONOS
// ============================================================

function SearchIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
            className="h-4 w-4"
        >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
        </svg>
    );
}

function RefreshIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4"
        >
            <path d="M20 7v5h-5M4 17v-5h5" />
            <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
        </svg>
    );
}

// ============================================================
// TARJETA ESTADÍSTICA
// ============================================================

function StatisticCard({
    label,
    value,
    description,
    icon,
}: {
    label: string;
    value: number | string;
    description: string;
    icon: "file" | "clock" | "check" | "star";
}) {
    const paths = {
        file: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h5" />
            </>
        ),

        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),

        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 2.5 2.5L16 9" />
            </>
        ),

        star: (
            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3z" />
        ),
    };

    return (
        <article className="border border-[#e2e5e9] bg-white p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-[#626a73]">
                    {label}
                </p>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#f0f3f6] text-[#59636e]">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-[18px] w-[18px]"
                    >
                        {paths[icon]}
                    </svg>
                </div>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-tight text-[#17191d]">
                {value}
            </p>

            <p className="mt-1 text-[11px] text-[#9299a1]">
                {description}
            </p>
        </article>
    );
}

// ============================================================
// CONVERSIÓN DE FILTROS
// ============================================================

function buildFilters(
    filter: CurriculumFilter,
    search: string,
): AdminCurriculumFilters {
    const base: AdminCurriculumFilters = {
        busqueda: search.trim() || undefined,
        limit: PAGE_SIZE,
        offset: 0,
        papelera: false,
    };

    switch (filter) {
        case "pending":
            return {
                ...base,
                estado: "pendiente",
            };

        case "preselected":
            return {
                ...base,
                estado: "preseleccionado",
            };

        case "rejected":
            return {
                ...base,
                estado: "descartado",
            };

        case "favorites":
            return {
                ...base,
                favorito: true,
            };

        case "trash":
            return {
                ...base,
                papelera: true,
            };

        default:
            return base;
    }
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function AdminCurriculums({
    user,
}: {
    user: AdminUser;
}) {
    const t = useTranslations(
        "Admin.dashboard.curriculumsPanel",
    );

    const canManage =
        user.role === "admin" ||
        user.role === "admin_principal";

    // --------------------------------------------------------
    // ESTADOS DE DATOS
    // --------------------------------------------------------

    const [listResult, setListResult] =
        useState<CurriculumListResult | null>(null);

    const [statsResult, setStatsResult] =
        useState<CurriculumStatsResult | null>(null);

    const [activeFilter, setActiveFilter] =
        useState<CurriculumFilter>("all");

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [loadingMoreKey, setLoadingMoreKey] =
        useState<string | null>(null);

    const [actionError, setActionError] =
        useState<string | null>(null);

    const [notice, setNotice] = useState<string | null>(null);

    const [busyId, setBusyId] = useState<number | null>(null);

    const [selectedCurriculum, setSelectedCurriculum] =
        useState<AdminCurriculum | null>(null);

    const [reloadKey, setReloadKey] = useState(0);

    // --------------------------------------------------------
    // REFERENCIAS
    // --------------------------------------------------------

    const nextOffsetRef = useRef(0);

    const inFlightRef = useRef(false);

    const generationRef = useRef(0);

    const sentinelRef = useRef<HTMLDivElement | null>(null);

    // --------------------------------------------------------
    // FILTROS
    // --------------------------------------------------------

    const filters = useMemo(
        () => buildFilters(activeFilter, debouncedSearch),
        [activeFilter, debouncedSearch],
    );

    // Identificador de la petición actual.
    // Cambia al modificar los filtros o actualizar el listado.

    const requestKey = useMemo(
        () =>
            JSON.stringify({
                filter: activeFilter,
                search: debouncedSearch,
                reload: reloadKey,
            }),
        [activeFilter, debouncedSearch, reloadKey],
    );

    // --------------------------------------------------------
    // RESULTADOS DE LA PETICIÓN ACTUAL
    // --------------------------------------------------------

    const currentList =
        listResult?.requestKey === requestKey
            ? listResult
            : null;

    const currentStats =
        statsResult?.requestKey === reloadKey
            ? statsResult
            : null;

    // Datos del listado actual.

    const curriculums = currentList?.items ?? [];

    const total = currentList?.total ?? 0;

    const hasMore = currentList?.hasMore ?? false;

    // Estados derivados.
    // No necesitan setState dentro de useEffect.

    const loading = currentList === null;

    const loadingMore =
        loadingMoreKey === requestKey;

    const statsLoading = currentStats === null;

    // Errores.

    const error =
        actionError ?? currentList?.error ?? null;

    const statsError =
        currentStats?.error ?? null;

    // Estadísticas.

    const stats =
        currentStats?.stats ?? EMPTY_STATS;

    // --------------------------------------------------------
    // ETIQUETAS DE FILTROS
    // --------------------------------------------------------

    const filterLabels: Record<CurriculumFilter, string> = {
        all: t("filters.all"),
        pending: t("filters.pending"),
        preselected: t("filters.preselected"),
        rejected: t("filters.rejected"),
        favorites: t("filters.favorites"),
        trash: t("filters.trash"),
    };

    // --------------------------------------------------------
    // DEBOUNCE DE BÚSQUEDA
    // --------------------------------------------------------

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(search);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [search]);

    // --------------------------------------------------------
    // LISTADO: CASO DE USO
    // --------------------------------------------------------

    const fetchPage = useCallback(
        async (
            offset: number,
            append: boolean,
            generation: number,
            currentRequestKey: string,
            signal: AbortSignal,
        ) => {
            if (append && inFlightRef.current) {
                return;
            }

            inFlightRef.current = true;

            // Esta petición corresponde a una carga adicional.
            // Se ejecuta desde la interacción del observador,
            // no directamente desde el cuerpo del efecto.

            if (append) {
                setLoadingMoreKey(currentRequestKey);
            }

            try {
                const result =
                    await adminCurriculumDependencies.list.execute(
                        {
                            ...filters,
                            offset,
                        },
                        signal,
                    );

                // Ignorar respuestas de peticiones antiguas.

                if (
                    signal.aborted ||
                    generation !== generationRef.current
                ) {
                    return;
                }

                if (append) {
                    // Añadir los resultados a la página actual.

                    setListResult((current) => {
                        if (
                            !current ||
                            current.requestKey !== currentRequestKey
                        ) {
                            return current;
                        }

                        return {
                            ...current,
                            items: [
                                ...current.items,
                                ...result.items,
                            ],
                            total: result.total,
                            hasMore: result.has_more,
                            error: null,
                        };
                    });
                } else {
                    // Sustituir el listado completo.

                    setListResult({
                        requestKey: currentRequestKey,
                        items: result.items,
                        total: result.total,
                        hasMore: result.has_more,
                        error: null,
                    });
                }

                nextOffsetRef.current =
                    offset + result.items.length;
            } catch {
                if (
                    signal.aborted ||
                    generation !== generationRef.current
                ) {
                    return;
                }

                const errorMessage = t("errors.loadFailed");

                setListResult((current) => {
                    // Si falla una página adicional,
                    // conservamos los resultados ya cargados.

                    if (
                        append &&
                        current?.requestKey === currentRequestKey
                    ) {
                        return {
                            ...current,
                            error: errorMessage,
                        };
                    }

                    return {
                        requestKey: currentRequestKey,
                        items: [],
                        total: 0,
                        hasMore: false,
                        error: errorMessage,
                    };
                });
            } finally {
                if (generation === generationRef.current) {
                    inFlightRef.current = false;

                    if (append) {
                        setLoadingMoreKey((current) =>
                            current === currentRequestKey
                                ? null
                                : current,
                        );
                    }
                }
            }
        },
        [filters, t],
    );

    // --------------------------------------------------------
    // CARGA INICIAL Y CAMBIO DE FILTROS
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        const generation = ++generationRef.current;

        inFlightRef.current = false;

        nextOffsetRef.current = 0;

        // No hacemos setState aquí.
        // El estado loading se deriva de currentList.

        void fetchPage(
            0,
            false,
            generation,
            requestKey,
            controller.signal,
        );

        return () => {
            controller.abort();
        };
    }, [fetchPage, requestKey]);

    // --------------------------------------------------------
    // ESTADÍSTICAS: CASO DE USO
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        async function loadStats() {
            try {
                const result =
                    await adminCurriculumDependencies.stats.execute(
                        controller.signal,
                    );

                if (controller.signal.aborted) {
                    return;
                }

                setStatsResult({
                    requestKey: reloadKey,
                    stats: result,
                    error: null,
                });
            } catch {
                if (controller.signal.aborted) {
                    return;
                }

                setStatsResult({
                    requestKey: reloadKey,
                    stats: EMPTY_STATS,
                    error: t("errors.statsFailed"),
                });
            }
        }

        // No hacemos setState antes de iniciar la petición.
        // statsLoading se deriva de currentStats.

        void loadStats();

        return () => controller.abort();
    }, [reloadKey, t]);

    // --------------------------------------------------------
    // CARGA DE MÁS CANDIDATURAS
    // --------------------------------------------------------

    const loadMore = useCallback(() => {
        if (
            !hasMore ||
            loading ||
            loadingMore ||
            inFlightRef.current
        ) {
            return;
        }

        const controller = new AbortController();

        void fetchPage(
            nextOffsetRef.current,
            true,
            generationRef.current,
            requestKey,
            controller.signal,
        );
    }, [
        fetchPage,
        hasMore,
        loading,
        loadingMore,
        requestKey,
    ]);

    // --------------------------------------------------------
    // OBSERVADOR DE CARGA INFINITA
    // --------------------------------------------------------

    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (
            !sentinel ||
            !hasMore ||
            loading ||
            loadingMore
        ) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    loadMore();
                }
            },
            {
                rootMargin: "300px",
            },
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [
        hasMore,
        loading,
        loadingMore,
        loadMore,
    ]);

    // --------------------------------------------------------
    // ACCIONES ADMINISTRATIVAS
    // --------------------------------------------------------

    async function performAction(
        curriculum: AdminCurriculum,
        operation: () => Promise<void>,
        successMessage: string,
    ) {
        if (!canManage || busyId !== null) {
            return;
        }

        setBusyId(curriculum.id);
        setActionError(null);
        setNotice(null);

        try {
            await operation();

            setNotice(successMessage);

            // Fuerza una nueva carga del listado y las estadísticas.

            setReloadKey((value) => value + 1);

            if (selectedCurriculum?.id === curriculum.id) {
                setSelectedCurriculum(null);
            }
        } catch {
            setActionError(t("errors.actionFailed"));
        } finally {
            setBusyId(null);
        }
    }

    // --------------------------------------------------------
    // TRADUCCIÓN DE ESTADOS
    // --------------------------------------------------------

    function getStatusTranslation(
        estado: CurriculumEstado,
    ): string {
        switch (estado) {
            case "pendiente":
                return t("statuses.pendiente");

            case "preseleccionado":
                return t("statuses.preseleccionado");

            case "descartado":
                return t("statuses.descartado");
        }
    }

    // --------------------------------------------------------
    // CAMBIAR ESTADO DE CANDIDATURA
    // --------------------------------------------------------

    function changeStatus(
        curriculum: AdminCurriculum,
        estado: CurriculumEstado,
    ) {
        void performAction(
            curriculum,
            () =>
                adminCurriculumDependencies.updateStatus.execute(
                    curriculum.id,
                    estado,
                ),
            t("messages.statusUpdated", {
                status: getStatusTranslation(estado),
            }),
        );
    }

    // --------------------------------------------------------
    // FAVORITOS
    // --------------------------------------------------------

    function toggleFavorite(curriculum: AdminCurriculum) {
        const nextValue = !curriculum.favorito;

        void performAction(
            curriculum,
            () =>
                adminCurriculumDependencies.toggleFavorite.execute(
                    curriculum.id,
                    nextValue,
                ),
            nextValue
                ? t("messages.favouriteAdded")
                : t("messages.favouriteRemoved"),
        );
    }

    // --------------------------------------------------------
    // ENVIAR A LA PAPELERA
    // --------------------------------------------------------

    function archiveCurriculum(curriculum: AdminCurriculum) {
        const confirmed = window.confirm(
            t("confirm.moveToTrash", {
                name: curriculum.nombre,
            }),
        );

        if (!confirmed) {
            return;
        }

        void performAction(
            curriculum,
            () =>
                adminCurriculumDependencies.archive.execute(
                    curriculum.id,
                ),
            t("messages.archived"),
        );
    }

    // --------------------------------------------------------
    // RESTAURAR CANDIDATURA
    // --------------------------------------------------------

    function restoreCurriculum(curriculum: AdminCurriculum) {
        const confirmed = window.confirm(
            t("confirm.restore", {
                name: curriculum.nombre,
            }),
        );

        if (!confirmed) {
            return;
        }

        void performAction(
            curriculum,
            () =>
                adminCurriculumDependencies.restore.execute(
                    curriculum.id,
                ),
            t("messages.restored"),
        );
    }

    // --------------------------------------------------------
    // ESTADÍSTICAS VISUALES
    // --------------------------------------------------------

    const statisticCards = [
        {
            label: t("summary.total"),
            value: stats.total,
            description: t("description"),
            icon: "file" as const,
        },
        {
            label: t("summary.pending"),
            value: stats.pendientes,
            description: t("summary.pending"),
            icon: "clock" as const,
        },
        {
            label: t("summary.preselected"),
            value: stats.preseleccionados,
            description: t("summary.preselected"),
            icon: "check" as const,
        },
        {
            label: t("summary.favourites"),
            value: stats.favoritos,
            description: t("summary.favourites"),
            icon: "star" as const,
        },
    ];

    // --------------------------------------------------------
    // MENSAJES DE LISTADO VACÍO
    // --------------------------------------------------------

    function getEmptyMessage(): string {
        switch (activeFilter) {
            case "trash":
                return t("empty.trashTitle");

            case "favorites":
                return t("empty.noFavorites");

            case "pending":
                return t("empty.noPending");

            case "preselected":
                return t("empty.noPreselected");

            case "rejected":
                return t("empty.noRejected");

            default:
                return t("empty.noApplications");
        }
    }

    // --------------------------------------------------------
    // ACTUALIZAR LISTADO
    // --------------------------------------------------------

    function refreshList() {
        setActionError(null);
        setNotice(null);
        setReloadKey((value) => value + 1);
    }

    // --------------------------------------------------------
    // RENDERIZADO
    // --------------------------------------------------------

    return (
        <section className="space-y-5">

            {/* RESUMEN */}

            <div className="flex flex-col gap-3 border border-[#e2e5e9] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0078d6]">
                        {t("eyebrow")}
                    </p>

                    <h1 className="mt-1 text-sm font-semibold text-[#202328]">
                        {t("heading")}
                    </h1>

                    <p className="mt-1 max-w-2xl text-xs leading-5 text-[#737b85]">
                        {t("description")}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshList}
                    disabled={loading || statsLoading}
                    className="
                        inline-flex
                        min-h-10
                        w-fit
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
                        disabled:opacity-50
                    "
                >
                    <RefreshIcon />

                    {loading || statsLoading
                        ? t("refreshing")
                        : t("refresh")}
                </button>
            </div>

            {/* ESTADÍSTICAS */}

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {statisticCards.map((item) => (
                    <StatisticCard
                        key={item.label}
                        label={item.label}
                        value={
                            statsLoading || statsError
                                ? "—"
                                : item.value
                        }
                        description={item.description}
                        icon={item.icon}
                    />
                ))}
            </div>

            {statsError && (
                <div
                    role="alert"
                    className="border border-[#f0c7c7] bg-[#fff7f7] px-4 py-3 text-xs text-[#9b2929]"
                >
                    {statsError}
                </div>
            )}

            {/* BÚSQUEDA Y FILTROS */}

            <div className="space-y-4 border border-[#e2e5e9] bg-white p-4">
                <label className="relative block">
                    <span className="sr-only">
                        {t("search")}
                    </span>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => {
                            setActionError(null);
                            setSearch(event.target.value);
                        }}
                        placeholder={t("searchPlaceholder")}
                        className="
                            min-h-11
                            w-full
                            border
                            border-[#dfe3e7]
                            bg-white
                            py-2
                            pl-10
                            pr-3
                            text-sm
                            text-[#202328]
                            outline-none
                            placeholder:text-[#9aa1a9]
                            focus:border-[#0078d6]
                        "
                    />

                    <span
                        className="
                            pointer-events-none
                            absolute
                            left-3
                            top-3.5
                            text-[#8a929b]
                        "
                    >
                        <SearchIcon />
                    </span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                    {FILTERS.map((filter) => {
                        const active =
                            activeFilter === filter;

                        return (
                            <button
                                key={filter}
                                type="button"
                                onClick={() => {
                                    setActionError(null);
                                    setNotice(null);
                                    setActiveFilter(filter);
                                }}
                                aria-pressed={active}
                                className={`
                                    inline-flex
                                    min-h-9
                                    items-center
                                    border
                                    px-3
                                    text-[11px]
                                    font-semibold
                                    transition-colors
                                    focus-visible:outline-2
                                    focus-visible:outline-offset-2
                                    focus-visible:outline-[#0078d6]
                                    ${
                                        active
                                            ? "border-[#17191d] bg-[#17191d] text-white"
                                            : "border-[#e2e5e9] bg-white text-[#626a73] hover:border-[#aab3bd] hover:text-[#202328]"
                                    }
                                `}
                            >
                                {filterLabels[filter]}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ERRORES Y AVISOS */}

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

            {/* LISTADO */}

            <div className="border border-[#e2e5e9] bg-white">
                <div className="flex flex-col gap-2 border-b border-[#e9ecef] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-sm font-semibold text-[#202328]">
                            {t("table.applicant")}
                        </h2>

                        <p className="mt-1 text-xs text-[#858d96]">
                            {loading
                                ? t("loading")
                                : t("resultsCount", {
                                      count: curriculums.length,
                                      total,
                                  })}
                        </p>
                    </div>

                    {!loading && (
                        <span className="text-[10px] font-medium text-[#9299a1]">
                            {hasMore
                                ? t("labels.loadMoreHint")
                                : t("labels.listUpdated")}
                        </span>
                    )}
                </div>

                {loading && curriculums.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div
                            className="
                                mx-auto
                                h-7
                                w-7
                                animate-spin
                                rounded-full
                                border-2
                                border-[#e2e5e9]
                                border-t-[#0078d6]
                            "
                        />

                        <p className="mt-4 text-xs text-[#737b85]">
                            {t("loading")}
                        </p>
                    </div>
                ) : error && curriculums.length === 0 ? (
                    <div className="px-5 py-14 text-center">
                        <h3 className="text-sm font-semibold text-[#202328]">
                            {t("errors.loadFailed")}
                        </h3>

                        <p className="mt-2 text-xs text-[#737b85]">
                            {t("errors.network")}
                        </p>

                        <button
                            type="button"
                            onClick={refreshList}
                            className="
                                mt-5
                                min-h-10
                                bg-[#17191d]
                                px-4
                                text-xs
                                font-semibold
                                text-white
                                hover:bg-[#0078d6]
                            "
                        >
                            {t("refresh")}
                        </button>
                    </div>
                ) : curriculums.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div
                            className="
                                mx-auto
                                flex
                                h-14
                                w-14
                                items-center
                                justify-center
                                border
                                border-[#e4e7ea]
                                bg-[#f7f8f9]
                                text-[#737b85]
                            "
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                className="h-6 w-6"
                            >
                                <path d="M4 4h16l2 11h-6l-2 3h-4l-2-3H2L4 4z" />
                                <path d="M2 15h6l2 3h4l2-3h6" />
                            </svg>
                        </div>

                        <h3 className="mt-4 text-sm font-semibold text-[#202328]">
                            {getEmptyMessage()}
                        </h3>

                        <p className="mt-2 text-xs text-[#737b85]">
                            {t("empty.hint")}
                        </p>
                    </div>
                ) : (
                    <div className="p-4 sm:p-5">
                        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                            {curriculums.map((curriculum) => (
                                <CurriculumCard
                                    key={curriculum.id}
                                    curriculum={curriculum}
                                    canManage={canManage}
                                    busy={busyId === curriculum.id}
                                    onOpen={() =>
                                        setSelectedCurriculum(curriculum)
                                    }
                                    onToggleFavorite={() =>
                                        toggleFavorite(curriculum)
                                    }
                                    onChangeStatus={(estado) =>
                                        changeStatus(curriculum, estado)
                                    }
                                    onTrash={() =>
                                        archiveCurriculum(curriculum)
                                    }
                                    onRestore={() =>
                                        restoreCurriculum(curriculum)
                                    }
                                />
                            ))}
                        </div>

                        {hasMore && (
                            <div
                                ref={sentinelRef}
                                className="flex min-h-16 items-center justify-center"
                            >
                                {loadingMore && (
                                    <span className="text-xs text-[#858d96]">
                                        {t("labels.loadingMore")}
                                    </span>
                                )}
                            </div>
                        )}

                        {!hasMore && curriculums.length > 0 && (
                            <p className="pt-6 text-center text-[10px] text-[#9299a1]">
                                {t("labels.endOfList")}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* PERMISOS DE CONSULTA */}

            {!canManage && (
                <p className="text-xs leading-5 text-[#9299a1]">
                    {t("labels.readOnly")}
                </p>
            )}

            {/* MODAL */}

            {selectedCurriculum && (
                <CurriculumPreviewModal
                    curriculum={selectedCurriculum}
                    onClose={() =>
                        setSelectedCurriculum(null)
                    }
                />
            )}
        </section>
    );
}