import type {
    AdminOpeningHour,
    AdminOpeningHourUpdate,
} from "@/core/opening-hours/domain/AdminOpeningHours";

import type {
    AdminOpeningHourApiResponse,
    AdminOpeningHourApiUpdate,
    AdminOpeningHourApiDay,
} from "./AdminOpeningHoursApiTypes";

const API_DAY_TO_DOMAIN: Record<
    AdminOpeningHourApiDay,
    AdminOpeningHour["day"]
> = {
    Lunes: "Lunes",
    Martes: "Martes",
    Miercoles: "Miércoles",
    Jueves: "Jueves",
    Viernes: "Viernes",
    "Sábado": "Sábado",
    Domingo: "Domingo",
};

function normalizeApiTime(
    value: string | null
): string | null {
    if (!value) return null;

    // HTML input type="time" utiliza HH:mm.
    return value.slice(0, 5);
}

function normalizeUpdateTime(
    value: string | null
): string | null {
    if (!value) return null;

    // Pydantic recibe una hora válida en formato HH:mm:ss.
    return value.length === 5
        ? `${value}:00`
        : value;
}

export function mapAdminOpeningHourFromApi(
    item: AdminOpeningHourApiResponse
): AdminOpeningHour {
    return {
        id: item.id,
        day: API_DAY_TO_DOMAIN[item.dia],

        morningOpening: normalizeApiTime(item.apertura_manana),
        morningClosing: normalizeApiTime(item.cierre_manana),

        afternoonOpening: normalizeApiTime(item.apertura_tarde),
        afternoonClosing: normalizeApiTime(item.cierre_tarde),

        closed: item.cerrado,
        order: item.orden,
    };
}

export function mapAdminOpeningHourToApi(
    item: AdminOpeningHourUpdate
): AdminOpeningHourApiUpdate {
    return {
        id: item.id,

        apertura_manana: normalizeUpdateTime(
            item.morningOpening
        ),
        cierre_manana: normalizeUpdateTime(
            item.morningClosing
        ),

        apertura_tarde: normalizeUpdateTime(
            item.afternoonOpening
        ),
        cierre_tarde: normalizeUpdateTime(
            item.afternoonClosing
        ),

        cerrado: item.closed,
    };
}