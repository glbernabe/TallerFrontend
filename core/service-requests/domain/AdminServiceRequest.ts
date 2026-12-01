import type {
    AppointmentVehicleType,
    CustomerType,
    FleetServiceType,
    FleetVehicleType,
    PreferredTime,
    ServiceOperationType,
} from "./ServiceRequestSubmission";

export type ServiceRequestKind =
    | "cita-previa"
    | "presupuestos"
    | "flotistas";

export type AppointmentRequestStatus =
    | "pendiente"
    | "aceptada"
    | "reprogramada"
    | "archivada";

export type BudgetRequestStatus =
    | "pendiente"
    | "en_gestion"
    | "respondida"
    | "archivada";

export type FleetRequestStatus =
    | "pendiente"
    | "en_gestion"
    | "contactado"
    | "archivada";

export type ServiceRequestStatus =
    | AppointmentRequestStatus
    | BudgetRequestStatus
    | FleetRequestStatus;

export type SpigaSyncStatus =
    | "pendiente"
    | "sincronizado"
    | "error"
    | "no_aplica";

export type AdminServiceRequestBase = {
    id: string;
    estado: ServiceRequestStatus;

    notaAdmin: string | null;
    gestionadoPorWebUserId: string | null;
    fechaGestion: string | null;

    fechaArchivado: string | null;
    eliminadoEn: string | null;

    spigaReferenciaId: string | null;
    spigaEstadoSincronizacion: SpigaSyncStatus;
    spigaFechaSincronizacion: string | null;
    spigaErrorSincronizacion: string | null;

    fechaCreacion: string;
    fechaActualizacion: string;
};

export type AdminAppointmentRequest =
    AdminServiceRequestBase & {
        kind: "cita-previa";

        vehicleType: AppointmentVehicleType;
        makeModel: string;
        registration: string;
        customerType: CustomerType;
        operationType: ServiceOperationType;

        preferredDate: string;
        preferredTime: PreferredTime;
        confirmedDateTime: string | null;

        details: string;
        name: string;
        company: string | null;
        phone: string;
        email: string;

        privacyAccepted: boolean;
        privacyAcceptedAt: string | null;
    };

export type AdminBudgetRequest =
    AdminServiceRequestBase & {
        kind: "presupuestos";

        vehicleType: AppointmentVehicleType;
        makeModel: string;
        registration: string | null;
        mileage: number | null;
        operationType: ServiceOperationType;

        details: string;
        name: string;
        company: string | null;
        phone: string;
        email: string;

        privacyAccepted: boolean;
        privacyAcceptedAt: string | null;
    };

export type AdminFleetRequest =
    AdminServiceRequestBase & {
        kind: "flotistas";

        company: string;
        taxId: string | null;
        fleetSize: number;
        vehicleTypes: FleetVehicleType[];
        serviceType: FleetServiceType;

        details: string | null;
        contactName: string;
        email: string;
        phone: string;

        privacyAccepted: boolean;
        privacyAcceptedAt: string | null;
    };

export type AdminServiceRequest =
    | AdminAppointmentRequest
    | AdminBudgetRequest
    | AdminFleetRequest;

export type AdminServiceRequestFilters = {
    busqueda?: string;
    estado?: ServiceRequestStatus;
    papelera?: boolean;
    limit: number;
    offset: number;
};

export type AdminServiceRequestPage = {
    items: AdminServiceRequest[];
    total: number;
    limit: number;
    offset: number;
    has_more: boolean;
};

/**
 * Datos necesarios para resolver una solicitud de cita.
 *
 * fechaHoraConfirmada admite el formato local:
 * YYYY-MM-DDTHH:mm
 */
export type UpdateAppointmentRequestInput = {
    estado: "aceptada" | "reprogramada";
    fechaHoraConfirmada: string;
    notaAdmin?: string | null;
};

export type UpdateBudgetRequestInput = {
    estado: Exclude<BudgetRequestStatus, "archivada">;
    notaAdmin?: string | null;
};

export type UpdateFleetRequestInput = {
    estado: Exclude<FleetRequestStatus, "archivada">;
    notaAdmin?: string | null;
};

export type UpdateAdminServiceRequestInput =
    | {
        kind: "cita-previa";
        data: UpdateAppointmentRequestInput;
    }
    | {
        kind: "presupuestos";
        data: UpdateBudgetRequestInput;
    }
    | {
        kind: "flotistas";
        data: UpdateFleetRequestInput;
    };