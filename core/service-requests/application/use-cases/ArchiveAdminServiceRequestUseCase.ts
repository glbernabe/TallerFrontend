import type {
    ServiceRequestKind,
} from "../../domain/AdminServiceRequest";

import type {
    AdminServiceRequestsRepository,
} from "../ports/AdminServiceRequestsRepository";

import {
    validateRequestId,
} from "./ServiceRequestValidation";

export class ArchiveAdminServiceRequestUseCase {
    constructor(
        private readonly repository: AdminServiceRequestsRepository,
    ) {}

    execute(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void> {
        validateRequestId(id);

        return this.repository.archive(kind, id);
    }
}