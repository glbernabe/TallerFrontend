import type { AdminOpeningHoursRepository } from "../ports/AdminOpeningHoursRepository";

export class GetAdminOpeningHours {
    constructor(
        private readonly repository: AdminOpeningHoursRepository
    ) {}

    execute(signal?: AbortSignal) {
        return this.repository.getAll(signal);
    }
}