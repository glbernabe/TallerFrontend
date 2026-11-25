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
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function getNullableString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function parseAdminWebUser(value: unknown): AdminWebUser {
  if (!isRecord(value)) {
    throw new AdminUsersError("INVALID_RESPONSE");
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

  if (
    value.rol !== "admin_principal" &&
    value.rol !== "admin"
  ) {
    throw new AdminUsersError("INVALID_USER_DATA");
  }

  return {
    id: value.id,
    username: value.username,
    email: value.email,
    nombre: getNullableString(value.nombre),
    apellido: getNullableString(value.apellido),
    rol: value.rol,
    is_active: value.is_active,
    ultimo_acceso: getNullableString(value.ultimo_acceso),
    fecha_creacion: getNullableString(value.fecha_creacion),
    fecha_actualizacion: getNullableString(value.fecha_actualizacion),
  };
}

function getErrorCode(status: number): AdminUsersErrorCode {
  if (status === 401) return "SESSION_EXPIRED";
  if (status === 403) return "FORBIDDEN";
  if (status === 409) return "CONFLICT";
  if (status === 400 || status === 422) return "INVALID_USER_DATA";
  if (status >= 500) return "SERVER_ERROR";

  return "REQUEST_FAILED";
}

async function readApiError(response: Response): Promise<string> {
  const raw = await response.text();

  if (!raw) {
    return `Error ${response.status}: ${response.statusText}`;
  }

  try {
    const data: unknown = JSON.parse(raw);

    if (!isRecord(data)) {
      return raw.slice(0, 500);
    }

    if (typeof data.detail === "string") {
      return data.detail;
    }

    if (typeof data.message === "string") {
      return data.message;
    }

    if (Array.isArray(data.detail)) {
      return data.detail
        .map((item: unknown) => {
          if (
            isRecord(item) &&
            typeof item.msg === "string"
          ) {
            return item.msg;
          }

          if (typeof item === "string") {
            return item;
          }

          return JSON.stringify(item);
        })
        .join(" · ");
    }
  } catch {
    // La respuesta puede contener texto sin formato.
  }

  return raw.slice(0, 500);
}

export class AdminUsersApiRepository
  implements AdminUsersRepository
{
  private async request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    const headers = new Headers(options.headers);

    headers.set("Accept", "application/json");

    if (options.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    let response: Response;

    try {
      response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers,
        credentials: "same-origin",
        cache: "no-store",
      });
    } catch {
      throw new AdminUsersError("REQUEST_FAILED");
    }

    if (!response.ok) {
      const detail = await readApiError(response);

      throw new AdminUsersError(
        getErrorCode(response.status),
        detail,
      );
    }

    if (
      response.status === 204 ||
      response.status === 205
    ) {
      return undefined as T;
    }

    const contentType =
      response.headers.get("content-type") ?? "";

    if (!contentType.includes("application/json")) {
      return undefined as T;
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new AdminUsersError("INVALID_RESPONSE");
    }
  }

  async findAll(): Promise<AdminWebUser[]> {
    const data = await this.request<unknown>("", {
      method: "GET",
    });

    let items: unknown[];

    if (Array.isArray(data)) {
      items = data;
    } else if (
      isRecord(data) &&
      Array.isArray(data.items)
    ) {
      items = data.items;
    } else {
      throw new AdminUsersError("INVALID_RESPONSE");
    }

    return items.map(parseAdminWebUser);
  }

  async create(
    input: CreateAdminWebUser,
  ): Promise<AdminWebUser> {
    const data = await this.request<unknown>("", {
      method: "POST",
      body: JSON.stringify(input),
    });

    return parseAdminWebUser(data);
  }

  async update(
    userId: number,
    input: UpdateAdminWebUser,
  ): Promise<AdminWebUser> {
    const data = await this.request<unknown>(
      `/${encodeURIComponent(String(userId))}`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );

    return parseAdminWebUser(data);
  }

  async changeStatus(
    userId: number,
    input: ChangeAdminWebUserStatus,
  ): Promise<void> {
    await this.request<void>(
      `/${encodeURIComponent(String(userId))}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      },
    );
  }
}