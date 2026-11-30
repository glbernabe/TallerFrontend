
import type {
    AdminProfile,
    UpdateAdminProfileInput,
    AdminPreferences,
    UpdateAdminPreferencesInput,
    ChangeAdminPasswordInput,
    ChangeAdminPasswordResult,
} from "@/core/admin/preferences/domain/AdminSettings";


export interface AdminSettingsRepository {

    /* ========================================================
       PERFIL
       ======================================================== */

    getProfile(
        signal?: AbortSignal
    ): Promise<AdminProfile>;


    updateProfile(
        input: UpdateAdminProfileInput,
        signal?: AbortSignal
    ): Promise<AdminProfile>;


    /* ========================================================
       PREFERENCIAS
       ======================================================== */

    getPreferences(
        signal?: AbortSignal
    ): Promise<AdminPreferences>;


    updatePreferences(
        input: UpdateAdminPreferencesInput,
        signal?: AbortSignal
    ): Promise<AdminPreferences>;


    /* ========================================================
       SEGURIDAD
       ======================================================== */

    changePassword(
        input: ChangeAdminPasswordInput,
        signal?: AbortSignal
    ): Promise<ChangeAdminPasswordResult>;
}
