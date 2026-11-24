import {
    AdminCurriculumRepositoryError,
} from "@/core/curriculums/application/ports/AdminCurriculumRepository";

import type {
    AdminCurriculumRepository,
} from "@/core/curriculums/application/ports/AdminCurriculumRepository";

import type {
    AdminCurriculumFilters,
    AdminCurriculumPage,
    AdminCurriculumPreview,
    AdminCurriculumStats,
    CurriculumEstado,
} from "@/core/curriculums/domain/AdminCurriculum";

const BASE_URL = "/api/admin/curriculums";

export class AdminCurriculumApiRepository
    implements AdminCurriculumRepository
{
    // ========================================================
    // PETICIONES HTTP
    // ========================================================

    private async request(
        endpoint: string,
        init: RequestInit = {},
    ): Promise<Response> {
        const headers = new Headers(init.headers);

        if (!headers.has("Accept")) {
            headers.set("Accept", "application/json");
        }

        let response: Response;

        try {
            response = await fetch(endpoint, {
                ...init,
                headers,
                credentials: "same-origin",
                cache: "no-store",
            });
        } catch (error) {
            // Las cancelaciones de consultas no son errores de conexión.
            if (init.signal?.aborted) {
                throw error;
            }

            throw new AdminCurriculumRepositoryError(
                "unavailable",
                undefined,
                "No se pudo conectar con el servicio de currículums.",
            );
        }

        if (!response.ok) {
            const message = await this.readErrorMessage(response);

            const code =
                response.status === 401
                    ? "unauthorized"
                    : response.status === 403
                      ? "forbidden"
                      : response.status === 404
                        ? "not_found"
                        : "rejected";

            throw new AdminCurriculumRepositoryError(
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
            // La respuesta no utiliza JSON.
        }

        return raw.slice(0, 300);
    }

    private async readJson<T>(
        response: Response,
    ): Promise<T> {
        try {
            return (await response.json()) as T;
        } catch {
            throw new AdminCurriculumRepositoryError(
                "invalid_response",
                response.status,
                "El servidor ha devuelto una respuesta JSON no válida.",
            );
        }
    }

    // ========================================================
    // LISTADO Y PAGINACIÓN
    // ========================================================

    async list(
        filters: AdminCurriculumFilters,
        signal?: AbortSignal,
    ): Promise<AdminCurriculumPage> {
        const params = new URLSearchParams();

        params.set("limit", String(filters.limit));
        params.set("offset", String(filters.offset));

        if (filters.busqueda) {
            params.set("busqueda", filters.busqueda);
        }

        if (filters.estado) {
            params.set("estado", filters.estado);
        }

        if (filters.favorito !== undefined) {
            params.set("favorito", String(filters.favorito));
        }

        if (filters.papelera !== undefined) {
            params.set("papelera", String(filters.papelera));
        }

        const response = await this.request(
            `${BASE_URL}?${params.toString()}`,
            {
                method: "GET",
                signal,
            },
        );

        const data =
            await this.readJson<AdminCurriculumPage>(response);

        if (
            !data ||
            !Array.isArray(data.items) ||
            typeof data.total !== "number" ||
            typeof data.has_more !== "boolean"
        ) {
            throw new AdminCurriculumRepositoryError(
                "invalid_response",
                response.status,
                "El listado de currículums tiene un formato no válido.",
            );
        }

        return data;
    }

    // ========================================================
    // ESTADÍSTICAS
    // ========================================================

    async getStats(
        signal?: AbortSignal,
    ): Promise<AdminCurriculumStats> {
        const response = await this.request(
            `${BASE_URL}/stats`,
            {
                method: "GET",
                signal,
            },
        );

        const data =
            await this.readJson<AdminCurriculumStats>(response);

        const requiredFields: (keyof AdminCurriculumStats)[] = [
            "total",
            "pendientes",
            "preseleccionados",
            "descartados",
            "favoritos",
            "papelera",
        ];

        const valid = requiredFields.every(
            (field) =>
                typeof data[field] === "number" &&
                Number.isFinite(data[field]),
        );

        if (!valid) {
            throw new AdminCurriculumRepositoryError(
                "invalid_response",
                response.status,
                "Las estadísticas recibidas no tienen un formato válido.",
            );
        }

        return data;
    }

    // ========================================================
    // PREVISUALIZACIÓN PDF
    // ========================================================

    async getPreview(
        id: number,
        signal?: AbortSignal,
    ): Promise<AdminCurriculumPreview> {
        if (!Number.isSafeInteger(id) || id <= 0) {
            throw new Error(
                "El identificador del currículum no es válido.",
            );
        }

        const response = await this.request(
            `${BASE_URL}/${id}/preview`,
            {
                method: "GET",
                headers: {
                    Accept: "application/pdf",
                },
                signal,
            },
        );

        const contentType =
            response.headers.get("content-type") ?? "";

        if (!contentType.toLowerCase().includes("application/pdf")) {
            throw new AdminCurriculumRepositoryError(
                "invalid_response",
                response.status,
                `Se esperaba un PDF, pero el servidor devolvió ${
                    contentType || "un tipo de contenido desconocido"
                }.`,
            );
        }

        const content = await response.arrayBuffer();

        if (content.byteLength === 0) {
            throw new AdminCurriculumRepositoryError(
                "invalid_response",
                response.status,
                "El documento PDF recibido está vacío.",
            );
        }

        const signature = new TextDecoder().decode(
            content.slice(0, 5),
        );

        if (signature !== "%PDF-") {
            throw new AdminCurriculumRepositoryError(
                "invalid_response",
                response.status,
                "El contenido recibido no tiene una firma PDF válida.",
            );
        }

        const disposition =
            response.headers.get("content-disposition") ?? "";

        const filenameMatch = disposition.match(
            /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i,
        );

        let filename = `curriculum-${id}.pdf`;

        if (filenameMatch?.[1]) {
            try {
                filename = decodeURIComponent(filenameMatch[1]);
            } catch {
                filename = filenameMatch[1];
            }
        } else if (filenameMatch?.[2]) {
            filename = filenameMatch[2];
        }

        return {
            content,
            contentType: "application/pdf",
            filename,
        };
    }

    // ========================================================
    // CAMBIAR ESTADO
    // ========================================================

    async updateStatus(
        id: number,
        estado: CurriculumEstado,
    ): Promise<void> {
        await this.request(
            `${BASE_URL}/${id}/estado`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    estado,
                }),
            },
        );
    }

    // ========================================================
    // FAVORITOS
    // ========================================================

    async setFavorite(
        id: number,
        favorito: boolean,
    ): Promise<void> {
        await this.request(
            `${BASE_URL}/${id}/favorito`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    favorito,
                }),
            },
        );
    }

    // ========================================================
    // PAPELERA
    // ========================================================

    async archive(id: number): Promise<void> {
        await this.request(
            `${BASE_URL}/${id}`,
            {
                method: "DELETE",
            },
        );
    }

    // ========================================================
    // RESTAURAR
    // ========================================================

    async restore(id: number): Promise<void> {
        await this.request(
            `${BASE_URL}/${id}/restaurar`,
            {
                method: "POST",
            },
        );
    }
}