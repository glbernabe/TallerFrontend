import type {
  AdminWebUser,
  CreateAdminWebUser,
} from "../../domain/AdminWebUser";

import type { AdminUsersRepository } from "../ports/AdminUsersRepository";
import {
  validateEmail,
  validatePassword,
  validateUsername,
} from "./adminUsersValidation";

export class CreateAdminUser {
  constructor(
    private readonly repository: AdminUsersRepository,
  ) {}

  async execute(
    input: CreateAdminWebUser,
  ): Promise<AdminWebUser> {
    validateUsername(input.username);
    validateEmail(input.email);
    validatePassword(input.password, true);

    return this.repository.create({
      username: input.username.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      nombre: input.nombre?.trim() || null,
      apellido: input.apellido?.trim() || null,
    });
  }
}