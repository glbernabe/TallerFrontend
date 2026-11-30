import type {
    AdminOpeningHoursRepository,
} from "@/core/opening-hours/application/ports/AdminOpeningHoursRepository";

import type {
    AdminOpeningHour,
    AdminOpeningHourUpdate,
} from "@/core/opening-hours/domain/AdminOpeningHours";

import {
    mapAdminOpeningHourFromApi,
    mapAdminOpeningHourToApi,
} from "./AdminOpeningHoursApiMapper";

import type {
    AdminOpeningHourApiResponse,
    AdminOpeningHoursApiUpdateRequest,
} from "./AdminOpeningHoursApiTypes";

const ENDPOINT = "/api/admin/horarios-apertura";

async function readApiError(
    response: Response
): Promise<string> {
    const raw = await response.text();

    if (!raw) {
        return `Error ${response.status}: ${response.statusText}`;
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
                        : JSON.stringify(item)
                )
                .join(" · ");
        }
    } catch {
        // La respuesta puede ser texto sin formato JSON.
    }

    return raw.slice(0, 400);
}

async function readOpeningHours(
    response: Response
): Promise<AdminOpeningHour[]> {
    const data = await response.json() as
        | AdminOpeningHourApiResponse[]
        | unknown;

    if (!Array.isArray(data)) {
        throw new Error(
            "La API no ha devuelto una lista válida de horarios."
        );
    }

    return data.map((item) =>
        mapAdminOpeningHourFromApi(
            item as AdminOpeningHourApiResponse
        )
    );
}

export class AdminOpeningHoursApiRepository
    implements AdminOpeningHoursRepository {

    async getAll(
        signal?: AbortSignal
    ): Promise<AdminOpeningHour[]> {
        const response = await fetch(ENDPOINT, {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            signal,
        });

        if (!response.ok) {
            throw new Error(await readApiError(response));
        }

        return readOpeningHours(response);
    }

    async updateAll(
        hours: AdminOpeningHourUpdate[]
    ): Promise<AdminOpeningHour[]> {
        const payload: AdminOpeningHoursApiUpdateRequest = {
            horarios: hours.map(
                mapAdminOpeningHourToApi
            ),
        };

        const response = await fetch(ENDPOINT, {
            method: "PUT",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(await readApiError(response));
        }

        return readOpeningHours(response);
    }
}