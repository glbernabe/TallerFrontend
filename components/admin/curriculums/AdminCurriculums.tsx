"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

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

type CurriculumFilter =
    | "all"
    | "pending"
    | "preselected"
    | "rejected"
    | "favorites"
    | "trash";

const PAGE_SIZE = 20;

const FILTERS: {
    id: CurriculumFilter;
    label: string;
}[] = [
    { id: "all", label: "Todos" },
    { id: "pending", label: "Pendientes" },
    { id: "preselected", label: "Preseleccionados" },
    { id: "rejected", label: "Descartados" },
    { id: "favorites", label: "Favoritos" },
    { id: "trash", label: "Papelera" },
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
    const canManage =
        user.role === "admin" ||
        user.role === "admin_principal";

    const [curriculums, setCurriculums] =
        useState<AdminCurriculum[]>([]);

    const [stats, setStats] =
        useState<AdminCurriculumStats>(EMPTY_STATS);

    const [total, setTotal] = useState(0);

    const [activeFilter, setActiveFilter] =
        useState<CurriculumFilter>("all");

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [statsLoading, setStatsLoading] = useState(true);

    const [hasMore, setHasMore] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [statsError, setStatsError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const [busyId, setBusyId] = useState<number | null>(null);

    const [selectedCurriculum, setSelectedCurriculum] =
        useState<AdminCurriculum | null>(null);

    const [reloadKey, setReloadKey] = useState(0);

    const nextOffsetRef = useRef(0);
    const inFlightRef = useRef(false);
    const generationRef = useRef(0);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const filters = useMemo(
        () => buildFilters(activeFilter, debouncedSearch),
        [activeFilter, debouncedSearch],
    );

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
            signal: AbortSignal,
        ) => {
            if (append && inFlightRef.current) {
                return;
            }

            inFlightRef.current = true;

            if (append) {
                setLoadingMore(true);
            } else {
                setLoading(true);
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

                if (
                    signal.aborted ||
                    generation !== generationRef.current
                ) {
                    return;
                }

                setCurriculums((current) =>
                    append
                        ? [...current, ...result.items]
                        : result.items,
                );

                setTotal(result.total);

                nextOffsetRef.current =
                    offset + result.items.length;

                setHasMore(result.has_more);
                setError(null);
            } catch (cause) {
                if (
                    signal.aborted ||
                    generation !== generationRef.current
                ) {
                    return;
                }

                setError(
                    cause instanceof Error
                        ? cause.message
                        : "No se pudieron cargar los currículums.",
                );
            } finally {
                if (generation === generationRef.current) {
                    inFlightRef.current = false;

                    if (append) {
                        setLoadingMore(false);
                    } else {
                        setLoading(false);
                    }
                }
            }
        },
        [filters],
    );

    // --------------------------------------------------------
    // REINICIAR LISTADO AL CAMBIAR FILTROS
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        const generation = ++generationRef.current;

        inFlightRef.current = false;
        nextOffsetRef.current = 0;

        setCurriculums([]);
        setTotal(0);
        setHasMore(false);
        setLoadingMore(false);
        setError(null);

        void fetchPage(
            0,
            false,
            generation,
            controller.signal,
        );

        return () => {
            controller.abort();
        };
    }, [fetchPage, reloadKey]);

    // --------------------------------------------------------
    // ESTADÍSTICAS: CASO DE USO
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        async function loadStats() {
            setStatsLoading(true);
            setStatsError(null);

            try {
                const result =
                    await adminCurriculumDependencies.stats.execute(
                        controller.signal,
                    );

                if (controller.signal.aborted) {
                    return;
                }

                setStats(result);
            } catch (cause) {
                if (controller.signal.aborted) {
                    return;
                }

                setStatsError(
                    cause instanceof Error
                        ? cause.message
                        : "No se pudieron cargar las estadísticas.",
                );
            } finally {
                if (!controller.signal.aborted) {
                    setStatsLoading(false);
                }
            }
        }

        void loadStats();

        return () => controller.abort();
    }, [reloadKey]);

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
            controller.signal,
        );
    }, [
        fetchPage,
        hasMore,
        loading,
        loadingMore,
    ]);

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
        setError(null);
        setNotice(null);

        try {
            await operation();

            setNotice(successMessage);
            setReloadKey((value) => value + 1);

            if (selectedCurriculum?.id === curriculum.id) {
                setSelectedCurriculum(null);
            }
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "No se pudo completar la operación.",
            );
        } finally {
            setBusyId(null);
        }
    }

    function changeStatus(
        curriculum: AdminCurriculum,
        estado: CurriculumEstado,
    ) {
        const labels: Record<CurriculumEstado, string> = {
            pendiente: "pendiente",
            preseleccionado: "preseleccionado",
            descartado: "descartado",
        };

        void performAction(
            curriculum,
            () =>
                adminCurriculumDependencies.updateStatus.execute(
                    curriculum.id,
                    estado,
                ),
            `Candidatura marcada como ${labels[estado]}.`,
        );
    }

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
                ? "Candidatura añadida a favoritos."
                : "Candidatura retirada de favoritos.",
        );
    }

    function archiveCurriculum(curriculum: AdminCurriculum) {
        const confirmed = window.confirm(
            `¿Quieres enviar a la papelera el currículum de ${curriculum.nombre}? Podrás restaurarlo después.`,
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
            "Candidatura enviada a la papelera.",
        );
    }

    function restoreCurriculum(curriculum: AdminCurriculum) {
        void performAction(
            curriculum,
            () =>
                adminCurriculumDependencies.restore.execute(
                    curriculum.id,
                ),
            "Candidatura restaurada correctamente.",
        );
    }

    // --------------------------------------------------------
    // ESTADÍSTICAS VISUALES
    // --------------------------------------------------------

    const statisticCards = [
        {
            label: "Total de currículums",
            value: stats.total,
            description: "Candidaturas recibidas",
            icon: "file" as const,
        },
        {
            label: "Pendientes",
            value: stats.pendientes,
            description: "Pendientes de revisar",
            icon: "clock" as const,
        },
        {
            label: "Preseleccionados",
            value: stats.preseleccionados,
            description: "Candidatos de interés",
            icon: "check" as const,
        },
        {
            label: "Favoritos",
            value: stats.favoritos,
            description: "Candidaturas destacadas",
            icon: "star" as const,
        },
    ];

    const emptyMessage =
        activeFilter === "trash"
            ? "La papelera está vacía"
            : activeFilter === "favorites"
              ? "Todavía no hay favoritos"
              : activeFilter === "pending"
                ? "No hay candidaturas pendientes"
                : activeFilter === "preselected"
                  ? "No hay candidatos preseleccionados"
                  : activeFilter === "rejected"
                    ? "No hay candidaturas descartadas"
                    : "Todavía no hay currículums";

    // --------------------------------------------------------
    // RENDERIZADO
    // --------------------------------------------------------

    return (
        <section className="space-y-5">

            {/* RESUMEN */}

            <div className="flex flex-col gap-3 border border-[#e2e5e9] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-semibold text-[#202328]">
                        Gestión de currículums
                    </p>

                    <p className="mt-1 max-w-2xl text-xs leading-5 text-[#737b85]">
                        Revisa las candidaturas, consulta los documentos
                        PDF y organiza los candidatos según su estado
                        de selección.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        setReloadKey((value) => value + 1)
                    }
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
                    Actualizar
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
                    No se pudieron cargar las estadísticas: {statsError}
                </div>
            )}

            {/* BÚSQUEDA Y FILTROS */}

            <div className="space-y-4 border border-[#e2e5e9] bg-white p-4">
                <label className="relative block">
                    <span className="sr-only">
                        Buscar currículums
                    </span>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        placeholder="Buscar por nombre, correo electrónico o teléfono..."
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

                    <span className="
                        pointer-events-none
                        absolute
                        left-3
                        top-3.5
                        text-[#8a929b]
                    ">
                        <SearchIcon />
                    </span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                    {FILTERS.map((filter) => {
                        const active =
                            activeFilter === filter.id;

                        return (
                            <button
                                key={filter.id}
                                type="button"
                                onClick={() =>
                                    setActiveFilter(filter.id)
                                }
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
                                {filter.label}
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
                            Candidaturas recibidas
                        </h2>

                        <p className="mt-1 text-xs text-[#858d96]">
                            {loading
                                ? "Cargando candidaturas…"
                                : `${curriculums.length} de ${total} candidaturas`}
                        </p>
                    </div>

                    {!loading && (
                        <span className="text-[10px] font-medium text-[#9299a1]">
                            {hasMore
                                ? "Desplázate para cargar más"
                                : "Listado actualizado"}
                        </span>
                    )}
                </div>

                {loading && curriculums.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="
                            mx-auto
                            h-7
                            w-7
                            animate-spin
                            rounded-full
                            border-2
                            border-[#e2e5e9]
                            border-t-[#0078d6]
                        " />

                        <p className="mt-4 text-xs text-[#737b85]">
                            Cargando currículums…
                        </p>
                    </div>
                ) : error && curriculums.length === 0 ? (
                    <div className="px-5 py-14 text-center">
                        <h3 className="text-sm font-semibold text-[#202328]">
                            No se ha podido cargar el listado
                        </h3>

                        <p className="mt-2 text-xs text-[#737b85]">
                            Comprueba la conexión con FastAPI y que tu
                            sesión siga activa.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setReloadKey((value) => value + 1)
                            }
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
                            Reintentar
                        </button>
                    </div>
                ) : curriculums.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="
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
                        ">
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
                            {emptyMessage}
                        </h3>

                        <p className="mt-2 text-xs text-[#737b85]">
                            Prueba a modificar los filtros o la búsqueda.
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
                                        Cargando más candidaturas…
                                    </span>
                                )}
                            </div>
                        )}

                        {!hasMore && curriculums.length > 0 && (
                            <p className="pt-6 text-center text-[10px] text-[#9299a1]">
                                Has llegado al final del listado.
                            </p>
                        )}
                    </div>
                )}
            </div>

            {!canManage && (
                <p className="text-xs leading-5 text-[#9299a1]">
                    Tu perfil dispone de permisos de consulta. Las
                    acciones de clasificación, favoritos y papelera
                    están reservadas a los administradores.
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