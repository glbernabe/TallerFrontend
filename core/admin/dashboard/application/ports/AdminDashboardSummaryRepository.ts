import type {
    AdminDashboardSummary,
} from "@/core/admin/dashboard/domain/AdminDashboardSummary";

export interface AdminDashboardSummaryRepository {
    getSummary(
        signal?: AbortSignal,
    ): Promise<AdminDashboardSummary>;
}
