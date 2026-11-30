
/* ============================================================
   PERFIL
   ============================================================ */

export interface AdminProfileApiResponse {
    id: number;

    username: string;
    email: string;

    nombre: string | null;
    apellido: string | null;
    telefono: string | null;

    rol: "admin_principal" | "admin";
    is_active: boolean;

    ultimo_acceso?: string | null;
    fecha_creacion: string | null;
    fecha_actualizacion: string | null;
}


export interface UpdateAdminProfileApiRequest {
    email?: string;
    nombre?: string | null;
    apellido?: string | null;
    telefono?: string | null;
}


/* ============================================================
   PREFERENCIAS
   ============================================================ */

export interface AdminPreferencesApiResponse {
    web_user_id: number;

    tema: "light" | "dark" | "system";
    idioma: "es" | "en";

    fecha_creacion: string | null;
    fecha_actualizacion: string | null;
}


export interface UpdateAdminPreferencesApiRequest {
    tema?: "light" | "dark" | "system";
    idioma?: "es" | "en";
}


/* ============================================================
   CAMBIO DE CONTRASEÑA
   ============================================================ */

export interface ChangeAdminPasswordApiRequest {
    contrasena_actual: string;
    nueva_contrasena: string;
}


export interface ChangeAdminPasswordApiResponse {
    message: string;
    requiere_inicio_sesion: boolean;
}
