
import type {
    AdminPreferences,
} from "@/core/admin/preferences/domain/AdminSettings";

import type {
    AdminSettingsRepository,
} from "@/core/admin/preferences/application/ports/AdminSettingsRepository";


export class GetAdminPreferences {

    constructor(
        private readonly repository: AdminSettingsRepository
    ) {}


    execute(
        signal?: AbortSignal
    ): Promise<AdminPreferences> {
        return this.repository.getPreferences(signal);
    }
}
