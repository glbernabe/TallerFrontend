import type {
  AdminWebUser,
} from "@/core/admin/users/domain/AdminWebUser";

export type {
  AdminWebUser,
};

export type UserStatusFilter =
  | "all"
  | "active"
  | "inactive";

export interface AdminUserFormValues {
  username: string;
  email: string;
  nombre: string;
  apellido: string;
  password: string;
  confirmPassword: string;
}