import type {
  ChangeAdminWebUserStatus,
} from "../../domain/AdminWebUser";

import type {
  AdminUsersRepository,
} from "../ports/AdminUsersRepository";

import {
  AdminUsersError,
} from "../errors/AdminUsersError";

import {
  validateUserId,
} from "./adminUsersValidation";

export class UpdateAdminUserStatus {
  constructor(
    private readonly repository: AdminUsersRepository,
  ) {}

  async execute(
    userId: number,
    input: ChangeAdminWebUserStatus,
  ): Promise<void> {
    validateUserId(userId);

    if (typeof input.is_active !== "boolean") {
      throw new AdminUsersError("INVALID_USER_DATA");
    }

    await this.repository.changeStatus(userId, input);
  }
}