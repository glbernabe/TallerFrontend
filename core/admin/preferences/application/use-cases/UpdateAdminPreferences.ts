
import type {
    AdminPreferences,
    UpdateAdminPreferencesInput,
} from "@/core/admin/preferences/domain/AdminSettings";

import type {
    AdminSettingsRepository,
} from "@/core/admin/preferences/application/ports/AdminSettingsRepository";


export class UpdateAdminPreferences {

    constructor(
        private readonly repository: AdminSettingsRepository
    ) {}


    execute(
        input: UpdateAdminPreferencesInput,
        signal?: AbortSignal
    ): Promise<AdminPreferences> {
        return this.repository.updatePreferences(
            input,
            signal
        );
    }
}
