"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  AdminWebUser,
  CreateAdminWebUser,
  UpdateAdminWebUser,
  ChangeAdminWebUserStatus,
} from "@/core/admin/users/domain/AdminWebUser";

import {
  AdminUsersError,
  type AdminUsersErrorCode,
} from "@/core/admin/users/application/errors/AdminUsersError";

import {
  adminUsersContainer,
} from "@/lib/admin/users/adminUsersDependencies";

export type AdminUsersNotice =
  | "created"
  | "updated"
  | "activated"
  | "deactivated"
  | null;

function getErrorCode(error: unknown): AdminUsersErrorCode {
  if (error instanceof AdminUsersError) {
    return error.code;
  }

  return "REQUEST_FAILED";
}

export function useAdminUsersController() {
  const [users, setUsers] = useState<AdminWebUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<AdminUsersErrorCode | null>(null);
  const [notice, setNotice] = useState<AdminUsersNotice>(null);

  const hasLoaded = useRef(false);

  // Carga inicial. No se llama a reload() aquí porque reload()
  // actualiza estado inmediatamente y dispara la regla de React.
  useEffect(() => {
    let active = true;

    adminUsersContainer.listAdminUsers.execute()
      .then((result) => {
        if (active) {
          setUsers(result);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(getErrorCode(cause));
        }
      })
      .finally(() => {
        if (active) {
          hasLoaded.current = true;
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Recarga manual: se ejecuta desde un evento de usuario.
  const reload = useCallback(async () => {
    if (hasLoaded.current) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const result =
        await adminUsersContainer.listAdminUsers.execute();

      setUsers(result);
      hasLoaded.current = true;
    } catch (cause) {
      setError(getErrorCode(cause));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const createUser = useCallback(
    async (input: CreateAdminWebUser) => {
      setError(null);
      setNotice(null);

      try {
        const created =
          await adminUsersContainer.createAdminUser.execute(input);

        setUsers((current) => [
          created,
          ...current.filter((user) => user.id !== created.id),
        ]);

        setNotice("created");

        return created;
      } catch (cause) {
        setError(getErrorCode(cause));
        throw cause;
      }
    },
    [],
  );

  const updateUser = useCallback(
    async (
      userId: number,
      input: UpdateAdminWebUser,
    ) => {
      setError(null);
      setNotice(null);

      try {
        const updated =
          await adminUsersContainer.updateAdminUser.execute(
            userId,
            input,
          );

        setUsers((current) =>
          current.map((user) =>
            user.id === updated.id ? updated : user,
          ),
        );

        setNotice("updated");

        return updated;
      } catch (cause) {
        setError(getErrorCode(cause));
        throw cause;
      }
    },
    [],
  );

  const updateUserStatus = useCallback(
    async (
      userId: number,
      input: ChangeAdminWebUserStatus,
    ) => {
      setError(null);
      setNotice(null);

      try {
        await adminUsersContainer.updateAdminUserStatus.execute(
          userId,
          input,
        );

        // Tu endpoint puede responder 204, por lo que actualizamos
        // el estado local tras confirmar que la operación ha terminado.
        setUsers((current) =>
          current.map((user) =>
            user.id === userId
              ? { ...user, is_active: input.is_active }
              : user,
          ),
        );

        setNotice(
          input.is_active ? "activated" : "deactivated",
        );
      } catch (cause) {
        setError(getErrorCode(cause));
        throw cause;
      }
    },
    [],
  );

  const clearFeedback = useCallback(() => {
    setError(null);
    setNotice(null);
  }, []);

  return {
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
  };
}