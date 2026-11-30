
import type {
    AdminProfile,
    UpdateAdminProfileInput,
} from "@/core/admin/preferences/domain/AdminSettings";

import type {
    AdminSettingsRepository,
} from "@/core/admin/preferences/application/ports/AdminSettingsRepository";


export class UpdateAdminProfile {

    constructor(
        private readonly repository: AdminSettingsRepository
    ) {}


    execute(
        input: UpdateAdminProfileInput,
        signal?: AbortSignal
    ): Promise<AdminProfile> {
        return this.repository.updateProfile(
            input,
            signal
        );
    }
}
