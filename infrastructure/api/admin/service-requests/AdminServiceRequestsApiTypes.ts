import type {
    AppointmentVehicleType,
    CustomerType,
    FleetServiceType,
    FleetVehicleType,
    PreferredTime,
    ServiceOperationType,
} from "@/core/service-requests/domain/ServiceRequestSubmission";

import type {
    SpigaSyncStatus,
} from "@/core/service-requests/domain/AdminServiceRequest";

export type ApiAdminServiceRequestBase = {
    id: number | string;
    estado: string;

    nota_admin: string | null;
    gestionado_por_web_user_id: number | string | null;
    fecha_gestion: string | null;

    fecha_archivado: string | null;
    eliminado_en: string | null;

    spiga_referencia_id: string | null;
    spiga_estado_sincronizacion: SpigaSyncStatus;
    spiga_fecha_sincronizacion: string | null;
    spiga_error_sincronizacion: string | null;

    fecha_creacion: string;
    fecha_actualizacion: string;
};

export type ApiAdminAppointmentRequest =
    ApiAdminServiceRequestBase & {
        tipo_vehiculo: AppointmentVehicleType;
        marca_modelo: string;
        matricula: string;
        tipo_cliente: CustomerType;
        tipo_operacion: ServiceOperationType;
        fecha_preferida: string;
        franja_horaria_preferida: PreferredTime;
        fecha_hora_confirmada: string | null;
        detalles: string;
        nombre: string;
        empresa: string | null;
        telefono: string;
        email: string;
        privacidad_aceptada: boolean;
        fecha_aceptacion_privacidad: string | null;
    };

export type ApiAdminBudgetRequest =
    ApiAdminServiceRequestBase & {
        tipo_vehiculo: AppointmentVehicleType;
        marca_modelo: string;
        matricula: string | null;
        kilometraje: number | null;
        tipo_operacion: ServiceOperationType;
        detalles: string;
        nombre: string;
        empresa: string | null;
        telefono: string;
        email: string;
        privacidad_aceptada: boolean;
        fecha_aceptacion_privacidad: string | null;
    };

export type ApiAdminFleetRequest =
    ApiAdminServiceRequestBase & {
        empresa: string;
        cif: string | null;
        tamano_flota: number;
        tipos_vehiculo: FleetVehicleType[];
        tipo_servicio: FleetServiceType;
        detalles: string | null;
        nombre_contacto: string;
        email: string;
        telefono: string;
        privacidad_aceptada: boolean;
        fecha_aceptacion_privacidad: string | null;
    };

export type ApiAdminServiceRequest =
    | ApiAdminAppointmentRequest
    | ApiAdminBudgetRequest
    | ApiAdminFleetRequest;

export type ApiAdminServiceRequestPage = {
    items: ApiAdminServiceRequest[];
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
};

export type AdminServiceRequestUpdateApiPayload = {
    estado: string;
    fecha_hora_confirmada?: string;
    nota_admin?: string | null;
};