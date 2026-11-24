import type {
    AdminCurriculumRepository,
} from "../ports/AdminCurriculumRepository";

export class ArchiveCurriculumUseCase {
    constructor(
        private readonly repository: AdminCurriculumRepository,
    ) {}

    execute(id: number): Promise<void> {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error(
                "El identificador del currículum no es válido.",
            );
        }

        return this.repository.archive(id);
    }
}