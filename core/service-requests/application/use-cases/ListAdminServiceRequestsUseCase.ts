import type {
    AdminServiceRequestFilters,
    ServiceRequestKind,
} from "../../domain/AdminServiceRequest";

import type {
    AdminServiceRequestsRepository,
} from "../ports/AdminServiceRequestsRepository";

export class ListAdminServiceRequestsUseCase {
    constructor(
        private readonly repository: AdminServiceRequestsRepository,
    ) {}

    execute(
        kind: ServiceRequestKind,
        filters: AdminServiceRequestFilters,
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

        return this.repository.list(
            kind,
            {
                ...filters,
                busqueda: filters.busqueda?.trim() || undefined,
                limit,
                offset,
            },
            signal,
        );
    }
}