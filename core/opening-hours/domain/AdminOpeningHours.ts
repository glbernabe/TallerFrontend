export type AdminOpeningDay =
    | "Lunes"
    | "Martes"
    | "Miércoles"
    | "Jueves"
    | "Viernes"
    | "Sábado"
    | "Domingo";

export interface AdminOpeningHour {
    id: number;
    day: AdminOpeningDay;

    morningOpening: string | null;
    morningClosing: string | null;

    afternoonOpening: string | null;
    afternoonClosing: string | null;

    closed: boolean;
    order: number;
}

export interface AdminOpeningHourUpdate {
    id: number;

    morningOpening: string | null;
    morningClosing: string | null;

    afternoonOpening: string | null;
    afternoonClosing: string | null;

    closed: boolean;
}