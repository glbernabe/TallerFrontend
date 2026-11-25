import type { AdminWebUser } from "../../domain/AdminWebUser";
import type { AdminUsersRepository } from "../ports/AdminUsersRepository";

export class ListAdminUsers {
  constructor(
    private readonly repository: AdminUsersRepository,
  ) {}

  async execute(): Promise<AdminWebUser[]> {
    return this.repository.findAll();
  }
}