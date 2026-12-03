import type {
    AdminDashboardSummaryRepository,
} from "@/core/admin/dashboard/application/ports/AdminDashboardSummaryRepository";

import type {
    AdminDashboardSummary,
} from "@/core/admin/dashboard/domain/AdminDashboardSummary";

const BASE_URL = "/api/admin/dashboard/summary";

type ApiSummary = {
    noticias: unknown;
    consultas: unknown;
    curriculums: unknown;
    equipo: unknown;
    solicitudes_pendientes: unknown;
};

export class AdminDashboardSummaryApiRepository
    implements AdminDashboardSummaryRepository
{
    async getSummary(
        signal?: AbortSignal,
    ): Promise<AdminDashboardSummary> {
        let response: Response;

        try {
            response = await fetch(BASE_URL, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                },
                credentials: "same-origin",
                cache: "no-store",
                signal,
            });
        } catch (error) {
            if (signal?.aborted) {
                throw error;
            }

            throw new Error(
                "No se pudo conectar con el servicio de resumen.",
            );
        }

        if (!response.ok) {
            let message = `No se pudieron cargar los indicadores (HTTP ${response.status}).`;

            try {
                const body = await response.json() as {
                    detail?: unknown;
                    message?: unknown;
                };

                if (typeof body.detail === "string") {
                    message = body.detail;
                } else if (typeof body.message === "string") {
                    message = body.message;
                }
            } catch {
                // Se conserva el mensaje HTTP por defecto.
            }

            throw new Error(message);
        }

        let data: ApiSummary;

        try {
            data = await response.json() as ApiSummary;
        } catch {
            throw new Error(
                "El servidor ha devuelto un resumen con formato no válido.",
            );
        }

        const fields = [
            data?.noticias,
            data?.consultas,
            data?.curriculums,
            data?.equipo,
            data?.solicitudes_pendientes,
        ];

        if (
            !fields.every(
                (value) =>
                    typeof value === "number" &&
                    Number.isSafeInteger(value) &&
                    value >= 0,
            )
        ) {
            throw new Error(
                "El resumen recibido contiene contadores no válidos.",
            );
        }

        return {
            news: data.noticias as number,
            serviceRequests: data.consultas as number,
            curriculums: data.curriculums as number,
            teamContacts: data.equipo as number,
            pendingServiceRequests: data.solicitudes_pendientes as number,
        };
    }
}
