export type {
    AdminCurriculum,
    AdminCurriculumFilters,
    AdminCurriculumPage,
    AdminCurriculumPreview,
    AdminCurriculumStats,
    CurriculumEstado,
} from "@/core/curriculums/domain/AdminCurriculum";

import type {
    AdminCurriculum,
    CurriculumEstado,
} from "@/core/curriculums/domain/AdminCurriculum";

export function formatCurriculumDate(
    value: string | null,
): string {
    if (!value) {
        return "Fecha no disponible";
    }

    const normalized = value.trim().replace(" ", "T");

    const hasTimezone =
        /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);

    const date = new Date(
        hasTimezone
            ? normalized
            : `${normalized}Z`,
    );

    if (Number.isNaN(date.getTime())) {
        return "Fecha no disponible";
    }

    return new Intl.DateTimeFormat("es-ES", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

export function getCurriculumStatusLabel(
    estado: CurriculumEstado,
): string {
    switch (estado) {
        case "preseleccionado":
            return "Preseleccionado";

        case "descartado":
            return "Descartado";

        default:
            return "Pendiente";
    }
}

export function getCurriculumFullName(
    curriculum: AdminCurriculum,
): string {
    return curriculum.nombre.trim() || "Candidato sin nombre";
}