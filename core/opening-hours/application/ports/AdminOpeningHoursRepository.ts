import type {
    AdminOpeningHour,
    AdminOpeningHourUpdate,
} from "../../domain/AdminOpeningHours";

export interface AdminOpeningHoursRepository {
    getAll(signal?: AbortSignal): Promise<AdminOpeningHour[]>;

    updateAll(
        hours: AdminOpeningHourUpdate[]
    ): Promise<AdminOpeningHour[]>;
}