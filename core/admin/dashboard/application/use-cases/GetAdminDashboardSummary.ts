import type {
    AdminDashboardSummaryRepository,
} from "@/core/admin/dashboard/application/ports/AdminDashboardSummaryRepository";

import type {
    AdminDashboardSummary,
} from "@/core/admin/dashboard/domain/AdminDashboardSummary";

export class GetAdminDashboardSummary {
    constructor(
        private readonly repository: AdminDashboardSummaryRepository,
    ) {}

    execute(
        signal?: AbortSignal,
    ): Promise<AdminDashboardSummary> {
        return this.repository.getSummary(signal);
    }
}
