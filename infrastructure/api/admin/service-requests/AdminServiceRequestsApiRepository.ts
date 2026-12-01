import type {
    AdminServiceRequestsRepository,
} from "@/core/service-requests/application/ports/AdminServiceRequestsRepository";

import {
    AdminServiceRequestsRepositoryError,
} from "@/core/service-requests/application/ports/AdminServiceRequestsRepository";

import type {
    AdminServiceRequestFilters,
    AdminServiceRequestPage,
    ServiceRequestKind,
    UpdateAdminServiceRequestInput,
} from "@/core/service-requests/domain/AdminServiceRequest";

import type {
    ApiAdminServiceRequestPage,
} from "./AdminServiceRequestsApiTypes";

import {
    mapAdminServiceRequest,
    mapAdminServiceRequestUpdateToApi,
} from "./AdminServiceRequestsApiMapper";

const BASE_URL = "/api/admin/solicitudes";

export class AdminServiceRequestsApiRepository
    implements AdminServiceRequestsRepository {

    private async request(
        endpoint: string,
        init: RequestInit = {},
    ): Promise<Response> {
        const headers = new Headers(init.headers);

        if (!headers.has("Accept")) {
            headers.set("Accept", "application/json");
        }

        if (
            init.body &&
            !headers.has("Content-Type")
        ) {
            headers.set(
                "Content-Type",
                "application/json",
            );
        }

        let response: Response;

        try {
            response = await fetch(endpoint, {
                ...init,
                headers,
                credentials: "same-origin",
                cache: "no-store",
            });
        } catch {
            if (init.signal?.aborted) {
                throw new Error(
                    "La petición ha sido cancelada.",
                );
            }

            throw new AdminServiceRequestsRepositoryError(
                "unavailable",
                undefined,
                "No se pudo conectar con el servicio de solicitudes.",
            );
        }

        if (!response.ok) {
            const message = await this.readErrorMessage(
                response,
            );

            const code =
                response.status === 401
                    ? "unauthorized"
                    : response.status === 403
                        ? "forbidden"
                        : response.status === 404
                            ? "not_found"
                            : "rejected";

            throw new AdminServiceRequestsRepositoryError(
                code,
                response.status,
                message,
            );
        }

        return response;
    }

    private async readErrorMessage(
        response: Response,
    ): Promise<string> {
        const raw = await response.text();

        if (!raw) {
            return `Error HTTP ${response.status}.`;
        }

        try {
            const data = JSON.parse(raw) as {
                detail?: unknown;
                message?: unknown;
            };

            if (typeof data.detail === "string") {
                return data.detail;
            }

            if (typeof data.message === "string") {
                return data.message;
            }

            if (Array.isArray(data.detail)) {
                return data.detail
                    .map((item) =>
                        typeof item === "string"
                            ? item
                            : JSON.stringify(item),
                    )
                    .join(" · ");
            }
        } catch {
            // El backend puede devolver un texto sin JSON.
        }

        return raw.slice(0, 400);
    }

    private async requestJson<T>(
        endpoint: string,
        init: RequestInit = {},
    ): Promise<T> {
        const response = await this.request(
            endpoint,
            init,
        );

        try {
            return await response.json() as T;
        } catch {
            throw new AdminServiceRequestsRepositoryError(
                "invalid_response",
                response.status,
                "El servidor ha devuelto una respuesta JSON no válida.",
            );
        }
    }

    private async requestVoid(
        endpoint: string,
        init: RequestInit = {},
    ): Promise<void> {
        const response = await this.request(
            endpoint,
            init,
        );

        if (response.status !== 204) {
            await response.arrayBuffer();
        }
    }
    async list(
        kind: ServiceRequestKind,
        filters: AdminServiceRequestFilters,
        signal?: AbortSignal,
    ): Promise<AdminServiceRequestPage> {
        const params = new URLSearchParams();

        params.set("limit", String(filters.limit));
        params.set("offset", String(filters.offset));

        if (filters.busqueda) {
            params.set("busqueda", filters.busqueda);
        }

        if (filters.estado) {
            params.set("estado", filters.estado);
        }

        if (filters.papelera !== undefined) {
            params.set(
                "papelera",
                String(filters.papelera),
            );
        }

        const response = await this.requestJson<
            ApiAdminServiceRequestPage
        >(
            `${BASE_URL}/${kind}?${params.toString()}`,
            {
                method: "GET",
                signal,
            },
        );

        if (
            !response ||
            !Array.isArray(response.items) ||
            typeof response.total !== "number" ||
            typeof response.limit !== "number" ||
            typeof response.offset !== "number" ||
            typeof response.has_more !== "boolean"
        ) {
            throw new AdminServiceRequestsRepositoryError(
                "invalid_response",
                undefined,
                "El listado de solicitudes tiene un formato no válido.",
            );
        }

        return {
            items: response.items.map(
                (item) => mapAdminServiceRequest(kind, item),
            ),
            total: response.total,
            limit: response.limit,
            offset: response.offset,
            has_more: response.has_more,
        };
    }

    async update(
        id: string,
        input: UpdateAdminServiceRequestInput,
    ): Promise<void> {
        const payload =
            mapAdminServiceRequestUpdateToApi(input);

        await this.requestVoid(
            `${BASE_URL}/${input.kind}/${encodeURIComponent(id)}`,
            {
                method: "PATCH",
                body: JSON.stringify(payload),
            },
        );
    }

    archive(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void> {
        return this.requestVoid(
            `${BASE_URL}/${kind}/${encodeURIComponent(id)}/archivar`,
            {
                method: "POST",
            },
        );
    }

    delete(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void> {
        return this.requestVoid(
            `${BASE_URL}/${kind}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",
            },
        );
    }

    restore(
        kind: ServiceRequestKind,
        id: string,
    ): Promise<void> {
        return this.requestVoid(
            `${BASE_URL}/${kind}/${encodeURIComponent(id)}/restaurar`,
            {
                method: "POST",
            },
        );
    }
}