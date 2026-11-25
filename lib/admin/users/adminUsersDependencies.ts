import { AdminUsersApiRepository } from "@/infrastructure/api/admin/users/AdminUsersApiRepository";

import { ListAdminUsers } from "@/core/admin/users/application/use-cases/ListAdminUsers";
import { CreateAdminUser } from "@/core/admin/users/application/use-cases/CreateAdminUser";
import { UpdateAdminUser } from "@/core/admin/users/application/use-cases/UpdateAdminUser";
import { UpdateAdminUserStatus } from "@/core/admin/users/application/use-cases/UpdateAdminUserStatus";

const repository = new AdminUsersApiRepository();

export const adminUsersContainer = {
  listAdminUsers: new ListAdminUsers(repository),
  createAdminUser: new CreateAdminUser(repository),
  updateAdminUser: new UpdateAdminUser(repository),
  updateAdminUserStatus: new UpdateAdminUserStatus(repository),
};