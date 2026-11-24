import type {
    AdminCurriculumRepository,
} from "../ports/AdminCurriculumRepository";

export class GetAdminCurriculumStatsUseCase {
    constructor(
        private readonly repository: AdminCurriculumRepository,
    ) {}

    execute(signal?: AbortSignal) {
        return this.repository.getStats(signal);
    }
}