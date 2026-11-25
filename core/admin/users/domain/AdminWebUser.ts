export type AdminUserRole = "admin_principal" | "admin";

export interface AdminWebUser {
  id: number;
  username: string;
  email: string;
  nombre: string | null;
  apellido: string | null;
  rol: AdminUserRole;
  is_active: boolean;
  ultimo_acceso: string | null;
  fecha_creacion: string | null;
  fecha_actualizacion: string | null;
}

export interface CreateAdminWebUser {
  username: string;
  email: string;
  password: string;
  nombre: string | null;
  apellido: string | null;
}

export interface UpdateAdminWebUser {
  username: string;
  email: string;
  nombre: string | null;
  apellido: string | null;
  password?: string;
}

export interface ChangeAdminWebUserStatus {
  is_active: boolean;
}

export function getAdminWebUserDisplayName(
  user: Pick<AdminWebUser, "username" | "nombre" | "apellido">,
): string {
  const fullName = [user.nombre, user.apellido]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(" ")
    .trim();

  return fullName || user.username;
}

export function isPrincipalAdmin(
  role: AdminUserRole,
): boolean {
  return role === "admin_principal";
}