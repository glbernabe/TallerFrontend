export type AdminOpeningHourApiDay =
    | "Lunes"
    | "Martes"
    | "Miercoles"
    | "Jueves"
    | "Viernes"
    | "Sábado"
    | "Domingo";

export interface AdminOpeningHourApiResponse {
    id: number;
    dia: AdminOpeningHourApiDay;

    apertura_manana: string | null;
    cierre_manana: string | null;

    apertura_tarde: string | null;
    cierre_tarde: string | null;

    cerrado: boolean;
    orden: number;

    fecha_publicacion: string | null;
    fecha_creacion: string;
    fecha_actualizacion: string;
}

export interface AdminOpeningHourApiUpdate {
    id: number;

    apertura_manana: string | null;
    cierre_manana: string | null;

    apertura_tarde: string | null;
    cierre_tarde: string | null;

    cerrado: boolean;
}

export interface AdminOpeningHoursApiUpdateRequest {
    horarios: AdminOpeningHourApiUpdate[];
}