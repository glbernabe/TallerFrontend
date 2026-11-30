import type {
    AdminOpeningHour,
    AdminOpeningHourUpdate,
} from "../../domain/AdminOpeningHours";

import type { AdminOpeningHoursRepository } from "../ports/AdminOpeningHoursRepository";

export class UpdateAdminOpeningHours {
    constructor(
        private readonly repository: AdminOpeningHoursRepository
    ) {}

    execute(
        hours: AdminOpeningHourUpdate[]
    ): Promise<AdminOpeningHour[]> {
        return this.repository.updateAll(hours);
    }
}