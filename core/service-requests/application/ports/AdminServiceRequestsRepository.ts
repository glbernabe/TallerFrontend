import type {
    AdminServiceRequestFilters,
    AdminServiceRequestPage,
    ServiceRequestKind,
    UpdateAdminServiceRequestInput,
} from "../../domain/AdminServiceRequest";

export type AdminServiceRequestsRepositoryErrorCode =
    | "unauthorized"
    | "forbidden"
    | "not_found"
    | "unavailable"
    | "invalid_response"
    | "rejected";

export class AdminServiceRequestsRepositoryError extends Error {
    constructor(
        public readonly code: AdminServiceRequestsRepositoryErrorCode,
        public readonly status?: number,
        message?: string,
    ) {
        super(message ?? code);

        this.name = "AdminServiceRequestsRepositoryError";
    }
}

export interface AdminServiceRequestsRepository {
    list(
        kind: ServiceRequestKind,
        filters: AdminServiceRequestFilters,
        signal?: AbortSignal,
    ): Promise<AdminServiceRequestPage>;

    update(
        id: string,
        input: UpdateAdminServiceRequestInput,
    ): Promise<void>;

    archive(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void>;

    delete(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void>;

    restore(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void>;
}