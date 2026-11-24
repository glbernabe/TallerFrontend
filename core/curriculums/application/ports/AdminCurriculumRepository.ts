import type {
    AdminCurriculumFilters,
    AdminCurriculumPage,
    AdminCurriculumPreview,
    AdminCurriculumStats,
    CurriculumEstado,
} from "../../domain/AdminCurriculum";

export type AdminCurriculumRepositoryErrorCode =
    | "unauthorized"
    | "forbidden"
    | "not_found"
    | "unavailable"
    | "invalid_response"
    | "rejected";

export class AdminCurriculumRepositoryError extends Error {
    constructor(
        public readonly code: AdminCurriculumRepositoryErrorCode,
        public readonly status?: number,
        message?: string,
    ) {
        super(message ?? code);

        this.name = "AdminCurriculumRepositoryError";
    }
}

export interface AdminCurriculumRepository {
    list(
        filters: AdminCurriculumFilters,
        signal?: AbortSignal,
    ): Promise<AdminCurriculumPage>;

    getStats(
        signal?: AbortSignal,
    ): Promise<AdminCurriculumStats>;

    getPreview(
        id: number,
        signal?: AbortSignal,
    ): Promise<AdminCurriculumPreview>;

    updateStatus(
        id: number,
        estado: CurriculumEstado,
    ): Promise<void>;

    setFavorite(
        id: number,
        favorito: boolean,
    ): Promise<void>;

    archive(id: number): Promise<void>;

    restore(id: number): Promise<void>;
}