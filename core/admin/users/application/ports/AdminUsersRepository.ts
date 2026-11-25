import type {
    AdminWebUser,
    ChangeAdminWebUserStatus,
    CreateAdminWebUser,
    UpdateAdminWebUser,
} from "../../domain/AdminWebUser";

export interface AdminUsersRepository {
    findAll(): Promise<AdminWebUser[]>;

    create(
        input: CreateAdminWebUser,
    ): Promise<AdminWebUser>;

    update(
        userId: number,
        input: UpdateAdminWebUser,
    ): Promise<AdminWebUser>;

    changeStatus(
        userId: number,
        input: ChangeAdminWebUserStatus,
    ): Promise<void>;
}