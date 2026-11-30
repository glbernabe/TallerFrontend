
import type {
    ChangeAdminPasswordInput,
    ChangeAdminPasswordResult,
} from "@/core/admin/preferences/domain/AdminSettings";

import type {
    AdminSettingsRepository,
} from "@/core/admin/preferences/application/ports/AdminSettingsRepository";


export class ChangeAdminPassword {

    constructor(
        private readonly repository: AdminSettingsRepository
    ) {}


    execute(
        input: ChangeAdminPasswordInput,
        signal?: AbortSignal
    ): Promise<ChangeAdminPasswordResult> {
        return this.repository.changePassword(
            input,
            signal
        );
    }
}
