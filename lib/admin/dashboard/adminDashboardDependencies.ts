import {
    GetAdminDashboardSummary,
} from "@/core/admin/dashboard/application/use-cases/GetAdminDashboardSummary";

import {
    AdminDashboardSummaryApiRepository,
} from "@/infrastructure/api/admin/dashboard/AdminDashboardSummaryApiRepository";

const adminDashboardSummaryRepository =
    new AdminDashboardSummaryApiRepository();

export const adminDashboardDependencies = {
    summary: new GetAdminDashboardSummary(
        adminDashboardSummaryRepository,
    ),
};
