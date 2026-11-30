
import type { AdminProfile } from "@/core/admin/preferences/domain/AdminSettings";
import type { AdminSettingsRepository } from "@/core/admin/preferences/application/ports/AdminSettingsRepository";


export class GetAdminProfile {

    constructor(
        private readonly repository: AdminSettingsRepository
    ) {}


    execute(
        signal?: AbortSignal
    ): Promise<AdminProfile> {
        return this.repository.getProfile(signal);
    }
}
