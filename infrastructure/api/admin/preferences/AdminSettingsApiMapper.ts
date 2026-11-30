
import type {
    AdminProfile,
    UpdateAdminProfileInput,
    AdminPreferences,
    UpdateAdminPreferencesInput,
    ChangeAdminPasswordInput,
    ChangeAdminPasswordResult,
} from "@/core/admin/preferences/domain/AdminSettings";

import type {
    AdminProfileApiResponse,
    UpdateAdminProfileApiRequest,
    AdminPreferencesApiResponse,
    UpdateAdminPreferencesApiRequest,
    ChangeAdminPasswordApiRequest,
    ChangeAdminPasswordApiResponse,
} from "./AdminSettingsApiTypes";


/* ============================================================
   PERFIL
   ============================================================ */

export function mapAdminProfileFromApi(
    data: AdminProfileApiResponse
): AdminProfile {
    return {
        id: data.id,

        username: data.username,
        email: data.email,

        nombre: data.nombre,
        apellido: data.apellido,
        telefono: data.telefono,

        rol: data.rol,
        isActive: data.is_active,

        createdAt: data.fecha_creacion,
        updatedAt: data.fecha_actualizacion,
    };
}


export function mapAdminProfileUpdateToApi(
    input: UpdateAdminProfileInput
): UpdateAdminProfileApiRequest {
    const result: UpdateAdminProfileApiRequest = {};

    if ("email" in input) {
        result.email = input.email;
    }

    if ("nombre" in input) {
        result.nombre = input.nombre;
    }

    if ("apellido" in input) {
        result.apellido = input.apellido;
    }

    if ("telefono" in input) {
        result.telefono = input.telefono;
    }

    return result;
}


/* ============================================================
   PREFERENCIAS
   ============================================================ */

export function mapAdminPreferencesFromApi(
    data: AdminPreferencesApiResponse
): AdminPreferences {
    return {
        userId: data.web_user_id,

        theme: data.tema,
        language: data.idioma,

        createdAt: data.fecha_creacion,
        updatedAt: data.fecha_actualizacion,
    };
}


export function mapAdminPreferencesUpdateToApi(
    input: UpdateAdminPreferencesInput
): UpdateAdminPreferencesApiRequest {
    const result: UpdateAdminPreferencesApiRequest = {};

    if ("theme" in input) {
        result.tema = input.theme;
    }

    if ("language" in input) {
        result.idioma = input.language;
    }

    return result;
}


/* ============================================================
   CAMBIO DE CONTRASEÑA
   ============================================================ */

export function mapChangePasswordToApi(
    input: ChangeAdminPasswordInput
): ChangeAdminPasswordApiRequest {
    return {
        contrasena_actual: input.currentPassword,
        nueva_contrasena: input.newPassword,
    };
}


export function mapChangePasswordFromApi(
    data: ChangeAdminPasswordApiResponse
): ChangeAdminPasswordResult {
    return {
        message: data.message,
        requiresLogin: data.requiere_inicio_sesion,
    };
}
