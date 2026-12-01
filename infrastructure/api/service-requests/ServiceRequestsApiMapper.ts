import type {
    AppointmentRequestSubmission,
    BudgetRequestSubmission,
    FleetRequestSubmission,
} from "@/core/service-requests/domain/ServiceRequestSubmission";

import type {
    ApiAppointmentRequest,
    ApiBudgetRequest,
    ApiFleetRequest,
} from "./ServiceRequestsApiTypes";

export function mapAppointmentRequestToApi(
    submission: AppointmentRequestSubmission,
): ApiAppointmentRequest {
    return {
        tipo_vehiculo: submission.vehicleType,
        marca_modelo: submission.makeModel,
        matricula: submission.registration,
        tipo_cliente: submission.customerType,
        tipo_operacion: submission.operationType,
        fecha_preferida: submission.preferredDate,
        franja_horaria_preferida: submission.preferredTime,
        detalles: submission.details,
        nombre: submission.name,
        empresa: submission.company,
        telefono: submission.phone,
        email: submission.email,
        privacidad_aceptada: submission.privacy,
    };
}

export function mapBudgetRequestToApi(
    submission: BudgetRequestSubmission,
): ApiBudgetRequest {
    return {
        tipo_vehiculo: submission.vehicleType,
        marca_modelo: submission.makeModel,
        matricula: submission.registration,
        kilometraje: submission.mileage,
        tipo_operacion: submission.operationType,
        detalles: submission.details,
        nombre: submission.name,
        empresa: submission.company,
        telefono: submission.phone,
        email: submission.email,
        privacidad_aceptada: submission.privacy,
    };
}

export function mapFleetRequestToApi(
    submission: FleetRequestSubmission,
): ApiFleetRequest {
    return {
        empresa: submission.company,
        cif: submission.taxId,
        tamano_flota: submission.fleetSize,
        tipos_vehiculo: submission.vehicleTypes,
        tipo_servicio: submission.serviceType,
        detalles: submission.details,
        nombre_contacto: submission.contactName,
        email: submission.email,
        telefono: submission.phone,
        privacidad_aceptada: submission.privacy,
    };
}