
export type AdminRole =
    | "admin_principal"
    | "admin";

export type AdminTheme =
    | "light"
    | "dark"
    | "system";

export type AdminLanguage =
    | "es"
    | "en";


/* ============================================================
   PERFIL DEL ADMINISTRADOR
   ============================================================ */

export interface AdminProfile {
    id: number;

    username: string;
    email: string;

    nombre: string | null;
    apellido: string | null;
    telefono: string | null;

    rol: AdminRole;
    isActive: boolean;

    createdAt: string | null;
    updatedAt: string | null;
}


export type UpdateAdminProfileInput = {
    email?: string;
    nombre?: string | null;
    apellido?: string | null;
    telefono?: string | null;
};


/* ============================================================
   PREFERENCIAS PERSONALES
   ============================================================ */

export interface AdminPreferences {
    userId: number;

    theme: AdminTheme;
    language: AdminLanguage;

    createdAt: string | null;
    updatedAt: string | null;
}


export interface UpdateAdminPreferencesInput {
    theme?: AdminTheme;
    language?: AdminLanguage;
}


/* ============================================================
   CAMBIO DE CONTRASEÑA
   ============================================================ */

export interface ChangeAdminPasswordInput {
    currentPassword: string;
    newPassword: string;
}


export interface ChangeAdminPasswordResult {
    message: string;
    requiresLogin: boolean;
}
