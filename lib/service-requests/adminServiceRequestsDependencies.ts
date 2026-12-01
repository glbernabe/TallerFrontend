import {
    AdminServiceRequestsApiRepository,
} from "@/infrastructure/api/admin/service-requests/AdminServiceRequestsApiRepository";

import {
    ListAdminServiceRequestsUseCase,
} from "@/core/service-requests/application/use-cases/ListAdminServiceRequestsUseCase";

import {
    UpdateAdminServiceRequestUseCase,
} from "@/core/service-requests/application/use-cases/UpdateAdminServiceRequestUseCase";

import {
    ArchiveAdminServiceRequestUseCase,
} from "@/core/service-requests/application/use-cases/ArchiveAdminServiceRequestUseCase";

import {
    DeleteAdminServiceRequestUseCase,
} from "@/core/service-requests/application/use-cases/DeleteAdminServiceRequestUseCase";

import {
    RestoreAdminServiceRequestUseCase,
} from "@/core/service-requests/application/use-cases/RestoreAdminServiceRequestUseCase";

const adminServiceRequestsRepository =
    new AdminServiceRequestsApiRepository();

export const adminServiceRequestsDependencies = {
    list: new ListAdminServiceRequestsUseCase(
        adminServiceRequestsRepository,
    ),

    update: new UpdateAdminServiceRequestUseCase(
        adminServiceRequestsRepository,
    ),

    archive: new ArchiveAdminServiceRequestUseCase(
        adminServiceRequestsRepository,
    ),

    delete: new DeleteAdminServiceRequestUseCase(
        adminServiceRequestsRepository,
    ),

    restore: new RestoreAdminServiceRequestUseCase(
        adminServiceRequestsRepository,
    ),
};