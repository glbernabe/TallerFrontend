"use client";

import {
    useMemo,
    useState,
} from "react";

import { useLocale, useTranslations } from "next-intl";

import {
    getAdminWebUserDisplayName,
    type AdminUserRole,
    type AdminWebUser,
} from "@/core/admin/users/domain/AdminWebUser";

import {
    useAdminSession,
} from "@/components/admin/dashboard/AdminSessionContext";

import {
    useAdminUsersController,
} from "@/components/admin/users/hooks/useAdminUsersController";

import AdminUserFormModal, {
    type AdminUserFormValues,
} from "./AdminUserFormModal";

import type {
    UserStatusFilter,
} from "./types";

function formatDate(
    value: string | null,
    locale: string,
): string {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat(locale, {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}

function getErrorKey(error: string): string {
    const errorKeys: Record<string, string> = {
        INVALID_USER_ID: "invalidUserId",
        USERNAME_REQUIRED: "usernameRequired",
        USERNAME_LENGTH: "usernameLength",
        EMAIL_REQUIRED: "emailRequired",
        EMAIL_INVALID: "emailInvalid",
        PASSWORD_REQUIRED: "passwordRequired",
        PASSWORD_LENGTH: "passwordLength",
        PASSWORD_TOO_LONG: "passwordTooLong",
        REQUEST_FAILED: "requestFailed",
        SESSION_EXPIRED: "sessionExpired",
        FORBIDDEN: "forbidden",
        CONFLICT: "conflict",
        SERVER_ERROR: "server",
        INVALID_RESPONSE: "invalidResponse",
        INVALID_USER_DATA: "invalidUserData",
    };

    return errorKeys[error] ?? "requestFailed";
}

export default function AdminUsers() {
    const t = useTranslations("Admin.users");
    const locale = useLocale();

    const session = useAdminSession();

    const {
        users,
        loading,
        refreshing,
        error,
        notice,
        reload,
        createUser,
        updateUser,
        updateUserStatus,
        clearFeedback,
    } = useAdminUsersController();

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<UserStatusFilter>("all");

    const [modalOpen, setModalOpen] = useState(false);

    const [selectedUser, setSelectedUser] =
        useState<AdminWebUser | null>(null);

    const currentRole = session.role as AdminUserRole;
    const isPrincipal = currentRole === "admin_principal";

    const visibleUsers = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !normalizedSearch ||
                [
                    user.username,
                    user.email,
                    user.nombre ?? "",
                    user.apellido ?? "",
                ].some((value) =>
                    value.toLowerCase().includes(normalizedSearch),
                );

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && user.is_active) ||
                (statusFilter === "inactive" && !user.is_active);

            return matchesSearch && matchesStatus;
        });
    }, [users, search, statusFilter]);

    const activeUsers = users.filter((user) => user.is_active).length;
    const inactiveUsers = users.length - activeUsers;

    function canEditUser(user: AdminWebUser): boolean {
        if (isPrincipal) {
            return true;
        }

        return (
            user.username.toLowerCase() ===
            session.username.toLowerCase()
        );
    }

    function canChangeUserStatus(user: AdminWebUser): boolean {
        return (
            isPrincipal &&
            user.rol === "admin" &&
            user.username.toLowerCase() !==
            session.username.toLowerCase()
        );
    }

    function openCreateModal() {
        clearFeedback();
        setSelectedUser(null);
        setModalOpen(true);
    }

    function openEditModal(user: AdminWebUser) {
        clearFeedback();
        setSelectedUser(user);
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
        setSelectedUser(null);
    }

    async function handleFormSubmit(values: AdminUserFormValues) {
        if (selectedUser) {
            await updateUser(selectedUser.id, {
                username: values.username,
                email: values.email,
                nombre: values.nombre || null,
                apellido: values.apellido || null,
                ...(values.password
                    ? { password: values.password }
                    : {}),
            });
        } else {
            await createUser({
                username: values.username,
                email: values.email,
                nombre: values.nombre || null,
                apellido: values.apellido || null,
                password: values.password,
            });
        }

        closeModal();
    }

    async function handleStatusChange(user: AdminWebUser) {
        if (!canChangeUserStatus(user)) {
            return;
        }

        await updateUserStatus(user.id, {
            is_active: !user.is_active,
        });
    }

    const errorMessage = error
        ? t(`errors.${getErrorKey(error)}` as never)
        : null;

    const noticeMessage = notice
        ? t(`feedback.${notice}` as never)
        : null;

    const cardClass =
        "rounded-xl border border-[#e2e5e9] bg-white p-5 shadow-[0_2px_10px_rgba(18,30,44,0.045)] transition-all duration-200";

    const secondaryButtonClass =
        "inline-flex items-center justify-center rounded-lg border border-[#dfe3e7] bg-white px-3 py-2 text-sm font-medium text-[#4f5964] transition-all duration-200 hover:-translate-y-px hover:border-[#0078d6] hover:bg-[#f5faff] hover:text-[#0078d6] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

    return (
        <div className="admin-users-page mx-auto w-full max-w-[1500px] space-y-7">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[#17191d] sm:text-3xl">
                        {t("title")}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#737b85]">
                        {t("description")}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => void reload()}
                        disabled={loading || refreshing}
                        className={secondaryButtonClass}
                    >
                        {refreshing ? t("refreshing") : t("refresh")}
                    </button>

                    {isPrincipal && (
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center justify-center rounded-lg bg-[#17191d] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-px hover:bg-[#0078d6] hover:shadow-md active:scale-[0.98]"
                        >
                            <span className="mr-2" aria-hidden="true">
                                +
                            </span>
                            {t("createUser")}
                        </button>
                    )}
                </div>
            </header>

            {errorMessage && (
                <div
                    className="admin-toast admin-toast--error"
                    role="alert"
                >
                    <span>{errorMessage}</span>

                    <button
                        type="button"
                        onClick={clearFeedback}
                        aria-label={t("dismiss")}
                        className="font-semibold"
                    >
                        ✕
                    </button>
                </div>
            )}

            {noticeMessage && (
                <div
                    className="admin-toast admin-toast--success"
                    role="status"
                >
                    <span>{noticeMessage}</span>

                    <button
                        type="button"
                        onClick={clearFeedback}
                        aria-label={t("dismiss")}
                        className="font-semibold"
                    >
                        ✕
                    </button>
                </div>
            )}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className={cardClass}>
                    <p className="text-sm font-medium text-neutral-500">
                        {t("statistics.total")}
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-neutral-900">
                        {loading ? "—" : users.length}
                    </p>
                </div>

                <div className={cardClass}>
                    <p className="text-sm font-medium text-neutral-500">
                        {t("statistics.active")}
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-green-700">
                        {loading ? "—" : activeUsers}
                    </p>
                </div>

                <div className={cardClass}>
                    <p className="text-sm font-medium text-neutral-500">
                        {t("statistics.inactive")}
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-neutral-500">
                        {loading ? "—" : inactiveUsers}
                    </p>
                </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold text-neutral-900">
                            {t("table.title")}
                        </h2>

                        <p className="mt-1 text-xs text-neutral-500">
                            {t("table.results", {
                                count: visibleUsers.length,
                            })}
                        </p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t("searchPlaceholder")}
                            aria-label={t("searchPlaceholder")}
                            className="min-w-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-800 sm:w-64"
                        />

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value as UserStatusFilter,
                                )
                            }
                            aria-label={t("table.filterStatus")}
                            className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-800"
                        >
                            <option value="all">{t("statusFilter.all")}</option>
                            <option value="active">{t("statusFilter.active")}</option>
                            <option value="inactive">{t("statusFilter.inactive")}</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-sm text-neutral-500">
                        {t("loading")}
                    </div>
                ) : users.length === 0 ? (
                    <div className="p-10 text-center">
                        <p className="font-medium text-neutral-800">
                            {t("empty.title")}
                        </p>

                        <p className="mt-1 text-sm text-neutral-500">
                            {t("empty.description")}
                        </p>
                    </div>
                ) : visibleUsers.length === 0 ? (
                    <div className="p-10 text-center text-sm text-neutral-500">
                        {t("empty.noResults")}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left text-sm">
                            <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                                <tr>
                                    <th className="px-5 py-3 font-medium">
                                        {t("table.user")}
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        {t("table.email")}
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        {t("table.role")}
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        {t("table.status")}
                                    </th>

                                    <th className="px-5 py-3 font-medium">
                                        {t("table.lastAccess")}
                                    </th>

                                    <th className="px-5 py-3 text-right font-medium">
                                        {t("table.actions")}
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-neutral-100">
                                {visibleUsers.map((user) => {
                                    const editable = canEditUser(user);
                                    const statusEditable = canChangeUserStatus(user);

                                    return (
                                        <tr
                                            key={user.id}
                                            className="transition hover:bg-neutral-50"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="font-medium text-neutral-900">
                                                    {getAdminWebUserDisplayName(user)}
                                                </div>

                                                <div className="mt-0.5 text-xs text-neutral-500">
                                                    @{user.username}
                                                </div>

                                                {user.username.toLowerCase() ===
                                                    session.username.toLowerCase() && (
                                                        <span className="mt-1 inline-block text-xs text-neutral-500">
                                                            {t("table.you")}
                                                        </span>
                                                    )}
                                            </td>

                                            <td className="px-5 py-4 text-neutral-600">
                                                {user.email}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={
                                                        user.rol === "admin_principal"
                                                            ? "inline-flex rounded-full bg-neutral-900 px-2.5 py-1 text-xs font-medium text-white"
                                                            : "inline-flex rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700"
                                                    }
                                                >
                                                    {user.rol === "admin_principal"
                                                        ? t("roles.principal")
                                                        : t("roles.admin")}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={
                                                        user.is_active
                                                            ? "inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700"
                                                            : "inline-flex rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600"
                                                    }
                                                >
                                                    {user.is_active
                                                        ? t("status.active")
                                                        : t("status.inactive")}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-neutral-500">
                                                {formatDate(user.ultimo_acceso, locale)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    {editable && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(user)}
                                                            className={secondaryButtonClass}
                                                        >
                                                            {t("actions.edit")}
                                                        </button>
                                                    )}

                                                    {statusEditable && (
                                                        <button
                                                            type="button"
                                                            onClick={() => void handleStatusChange(user)}
                                                            className={
                                                                user.is_active
                                                                    ? "inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                                                                    : "inline-flex items-center justify-center rounded-lg border border-green-200 px-3 py-2 text-sm font-medium text-green-700 transition hover:bg-green-50"
                                                            }
                                                        >
                                                            {user.is_active
                                                                ? t("actions.deactivate")
                                                                : t("actions.activate")}
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {modalOpen && (
                <AdminUserFormModal
                    key={selectedUser?.id ?? "new-user"}
                    user={selectedUser}
                    onClose={closeModal}
                    onSubmit={handleFormSubmit}
                />
            )}
        </div>
    );
}