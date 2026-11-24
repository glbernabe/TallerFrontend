import type {
    CurriculumEstado,
} from "../../domain/AdminCurriculum";

import type {
    AdminCurriculumRepository,
} from "../ports/AdminCurriculumRepository";

const VALID_STATES: CurriculumEstado[] = [
    "pendiente",
    "preseleccionado",
    "descartado",
];

export class UpdateCurriculumStatusUseCase {
    constructor(
        private readonly repository: AdminCurriculumRepository,
    ) {}

    execute(
        id: number,
        estado: CurriculumEstado,
    ): Promise<void> {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error(
                "El identificador del currículum no es válido.",
            );
        }

        if (!VALID_STATES.includes(estado)) {
            throw new Error(
                "El estado de clasificación no es válido.",
            );
        }

        return this.repository.updateStatus(id, estado);
    }
}