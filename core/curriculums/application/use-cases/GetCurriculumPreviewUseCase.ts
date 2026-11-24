import type {
    AdminCurriculumRepository,
} from "../ports/AdminCurriculumRepository";

export class GetCurriculumPreviewUseCase {
    constructor(
        private readonly repository: AdminCurriculumRepository,
    ) {}

    execute(
        id: number,
        signal?: AbortSignal,
    ) {
        if (
            !Number.isSafeInteger(id) ||
            id <= 0
        ) {
            throw new Error(
                "El identificador del currículum no es válido.",
            );
        }

        return this.repository.getPreview(id, signal);
    }
}