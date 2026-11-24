import {
    AdminCurriculumApiRepository,
} from "@/infrastructure/api/admin/curriculums/AdminCurriculumApiRepository";

import {
    ListAdminCurriculumsUseCase,
} from "@/core/curriculums/application/use-cases/ListAdminCurriculumsUseCase";

import {
    GetAdminCurriculumStatsUseCase,
} from "@/core/curriculums/application/use-cases/GetAdminCurriculumStatsUseCase";

import {
    GetCurriculumPreviewUseCase,
} from "@/core/curriculums/application/use-cases/GetCurriculumPreviewUseCase";

import {
    UpdateCurriculumStatusUseCase,
} from "@/core/curriculums/application/use-cases/UpdateCurriculumStatusUseCase";

import {
    ToggleCurriculumFavoriteUseCase,
} from "@/core/curriculums/application/use-cases/ToggleCurriculumFavoriteUseCase";

import {
    ArchiveCurriculumUseCase,
} from "@/core/curriculums/application/use-cases/ArchiveCurriculumUseCase";

import {
    RestoreCurriculumUseCase,
} from "@/core/curriculums/application/use-cases/RestoreCurriculumUseCase";

// ============================================================
// REPOSITORIO ADMINISTRATIVO
// ============================================================

const adminCurriculumRepository =
    new AdminCurriculumApiRepository();

// ============================================================
// CASOS DE USO
// ============================================================

export const adminCurriculumDependencies = {
    list: new ListAdminCurriculumsUseCase(
        adminCurriculumRepository,
    ),

    stats: new GetAdminCurriculumStatsUseCase(
        adminCurriculumRepository,
    ),

    preview: new GetCurriculumPreviewUseCase(
        adminCurriculumRepository,
    ),

    updateStatus: new UpdateCurriculumStatusUseCase(
        adminCurriculumRepository,
    ),

    toggleFavorite: new ToggleCurriculumFavoriteUseCase(
        adminCurriculumRepository,
    ),

    archive: new ArchiveCurriculumUseCase(
        adminCurriculumRepository,
    ),

    restore: new RestoreCurriculumUseCase(
        adminCurriculumRepository,
    ),
};