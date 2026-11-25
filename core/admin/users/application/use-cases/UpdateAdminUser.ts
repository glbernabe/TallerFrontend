import type {
  AdminWebUser,
  UpdateAdminWebUser,
} from "../../domain/AdminWebUser";

import type { AdminUsersRepository } from "../ports/AdminUsersRepository";
import {
  validateEmail,
  validatePassword,
  validateUserId,
  validateUsername,
} from "./adminUsersValidation";

export class UpdateAdminUser {
  constructor(
    private readonly repository: AdminUsersRepository,
  ) {}

  async execute(
    userId: number,
    input: UpdateAdminWebUser,
  ): Promise<AdminWebUser> {
    validateUserId(userId);
    validateUsername(input.username);
    validateEmail(input.email);
    validatePassword(input.password ?? "", false);

    return this.repository.update(userId, {
      username: input.username.trim(),
      email: input.email.trim().toLowerCase(),
      nombre: input.nombre?.trim() || null,
      apellido: input.apellido?.trim() || null,
      ...(input.password ? { password: input.password } : {}),
    });
  }
}