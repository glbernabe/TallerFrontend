import type {
  AdminWebUser,
  ChangeAdminWebUserStatus,
  CreateAdminWebUser,
  UpdateAdminWebUser,
} from "@/core/admin/users/domain/AdminWebUser";

import type {
  AdminUsersRepository,
} from "@/core/admin/users/application/ports/AdminUsersRepository";

import {
  AdminUsersError,
  type AdminUsersErrorCode,
} from "@/core/admin/users/application/errors/AdminUsersError";

const BASE_URL = "/api/admin/users";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function nullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function parseAdminWebUser(value: unknown): AdminWebUser {
  if (!isRecord(value)) {
    throw new AdminUsersError("INVALID_RESPONSE");
  }

  const role = value.rol;

  if (role !== "admin_principal" && role !== "admin") {
    throw new AdminUsersError("INVALID_USER_DATA");
  }

  if (
    typeof value.id !== "number" ||
    !Number.isInteger(value.id) ||
    typeof value.username !== "string" ||
    typeof value.email !== "string" ||
    typeof value.is_active !== "boolean"
  ) {
    throw new AdminUsersError("INVALID_USER_DATA");
  }

  return {
    id: value.id,
    username: value.username,
    email: value.email,
    nombre: nullableString(value.nombre),
    apellido: nullableString(value.apellido),
    rol: role,
    is_active: value.is_active,
    ultimo_acceso: nullableString(value.ultimo_acceso),
    fecha_creacion: nullableString(value.fecha_creacion),
    fecha_actualizacion: nullableString(value.fecha_actualizacion),
  };
}

function getErrorCode(status: number): AdminUsersErrorCode {
  if (status === 401) return "SESSION_EXPIRED";
  if (status === 403) return "FORBIDDEN";
  if (status === 409) return "CONFLICT";
  if (status === 422 || status === 400) return "INVALID_USER_DATA";
  if (status >= 500) return "SERVER_ERROR";

  return "REQUEST_FAILED";
}

async function readResponseBody(
  response: Response,
): Promise<unknown> {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export class AdminUsersApiRepository
  implements AdminUsersRepository {
  private async request<T>(
    path: string,
    init: RequestInit = {},
  ): Promise<T> {
    let response: Response;

    try {
      response = await fetch(`${BASE_URL}${path}`, {
        ...init,
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          ...(init.body ? { "Content-Type": "application/json" } : {}),
          ...init.headers,
        },
        cache: "no-store",
      });
    } catch {
      throw new AdminUsersError("REQUEST_FAILED");
    }

    const body = await readResponseBody(response);

    if (!response.ok) {
      const code = getErrorCode(response.status);

      const detail =
        isRecord(body) && typeof body.detail === "string"
          ? body.detail
          : isRecord(body) && typeof body.message === "string"
            ? body.message
            : undefined;

      throw new AdminUsersError(code, detail);
    }

    return body as T;
  }

  async findAll(): Promise<AdminWebUser[]> {
    const body = await this.request<unknown>("", {
      method: "GET",
    });

    const items = Array.isArray(body)
      ? body
      : isRecord(body) && Array.isArray(body.items)
        ? body.items
        : null;

    if (!items) {
      throw new AdminUsersError("INVALID_RESPONSE");
    }

    return items.map(parseAdminWebUser);
  }

  async create(
    input: CreateAdminWebUser,
  ): Promise<AdminWebUser> {
    const body = await this.request<unknown>("", {
      method: "POST",
      body: JSON.stringify(input),
    });

    return parseAdminWebUser(body);
  }

  async update(
    userId: number,
    input: UpdateAdminWebUser,
  ): Promise<AdminWebUser> {
    const body = await this.request<unknown>(
      `/${userId}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );

    return parseAdminWebUser(body);
  }

  async changeStatus(
    userId: number,
    input: ChangeAdminWebUserStatus,
  ): Promise<void> {
    await this.request<void>(
      `/${userId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );
  }
}