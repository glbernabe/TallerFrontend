import type {
    AdminCurriculumFilters,
} from "../../domain/AdminCurriculum";

import type {
    AdminCurriculumRepository,
} from "../ports/AdminCurriculumRepository";

export class ListAdminCurriculumsUseCase {
    constructor(
        private readonly repository: AdminCurriculumRepository,
    ) {}

    async execute(
        filters: AdminCurriculumFilters,
        signal?: AbortSignal,
    ) {
        const limit = Math.max(
            1,
            Math.min(
                Math.trunc(filters.limit || 20),
                100,
            ),
        );

        const offset = Math.max(
            0,
            Math.trunc(filters.offset || 0),
        );

        const normalizedSearch =
            filters.busqueda?.trim() || undefined;

        return this.repository.list(
            {
                ...filters,
                busqueda: normalizedSearch,
                limit,
                offset,
            },
            signal,
        );
    }
}