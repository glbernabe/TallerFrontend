import type {
    AdminCurriculumRepository,
} from "../ports/AdminCurriculumRepository";

export class ToggleCurriculumFavoriteUseCase {
    constructor(
        private readonly repository: AdminCurriculumRepository,
    ) {}

    execute(
        id: number,
        favorito: boolean,
    ): Promise<void> {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error(
                "El identificador del currículum no es válido.",
            );
        }

        if (typeof favorito !== "boolean") {
            throw new Error(
                "El valor del favorito no es válido.",
            );
        }

        return this.repository.setFavorite(id, favorito);
    }
}