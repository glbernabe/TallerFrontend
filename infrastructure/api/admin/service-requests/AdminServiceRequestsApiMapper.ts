import type {
    AdminAppointmentRequest,
    AdminBudgetRequest,
    AdminFleetRequest,
    AdminServiceRequest,
    ServiceRequestKind,
    UpdateAdminServiceRequestInput,
} from "@/core/service-requests/domain/AdminServiceRequest";

import type {
    ApiAdminServiceRequest,
    ApiAdminServiceRequestBase,
    AdminServiceRequestUpdateApiPayload,
} from "./AdminServiceRequestsApiTypes";

function mapBase(
    item: ApiAdminServiceRequestBase,
) {
    return {
        id: String(item.id),
        estado: item.estado as AdminServiceRequest["estado"],

        notaAdmin: item.nota_admin,
        gestionadoPorWebUserId:
            item.gestionado_por_web_user_id === null
                ? null
                : String(item.gestionado_por_web_user_id),

        fechaGestion: item.fecha_gestion,
        fechaArchivado: item.fecha_archivado,
        eliminadoEn: item.eliminado_en,

        spigaReferenciaId: item.spiga_referencia_id,
        spigaEstadoSincronizacion:
            item.spiga_estado_sincronizacion,

        spigaFechaSincronizacion:
            item.spiga_fecha_sincronizacion,

        spigaErrorSincronizacion:
            item.spiga_error_sincronizacion,

        fechaCreacion: item.fecha_creacion,
        fechaActualizacion: item.fecha_actualizacion,
    };
}

export function mapAdminServiceRequest(
    kind: ServiceRequestKind,
    item: ApiAdminServiceRequest,
): AdminServiceRequest {
    const base = mapBase(item);

    if (kind === "cita-previa") {
        const apiItem = item as Extract<
            ApiAdminServiceRequest,
            { fecha_preferida: string }
        >;

        const mapped: AdminAppointmentRequest = {
            ...base,
            kind: "cita-previa",

            vehicleType: apiItem.tipo_vehiculo as AdminAppointmentRequest["vehicleType"],
            makeModel: apiItem.marca_modelo,
            registration: apiItem.matricula,
            customerType: apiItem.tipo_cliente as AdminAppointmentRequest["customerType"],
            operationType: apiItem.tipo_operacion as AdminAppointmentRequest["operationType"],

            preferredDate: apiItem.fecha_preferida,
            preferredTime: apiItem.franja_horaria_preferida as AdminAppointmentRequest["preferredTime"],
            confirmedDateTime: apiItem.fecha_hora_confirmada,

            details: apiItem.detalles,
            name: apiItem.nombre,
            company: apiItem.empresa,
            phone: apiItem.telefono,
            email: apiItem.email,

            privacyAccepted: apiItem.privacidad_aceptada,
            privacyAcceptedAt: apiItem.fecha_aceptacion_privacidad,
        };

        return mapped;
    }

    if (kind === "presupuestos") {
        const apiItem = item as Extract<
            ApiAdminServiceRequest,
            { kilometraje: number | null }
        >;

        const mapped: AdminBudgetRequest = {
            ...base,
            kind: "presupuestos",

            vehicleType: apiItem.tipo_vehiculo as AdminBudgetRequest["vehicleType"],
            makeModel: apiItem.marca_modelo,
            registration: apiItem.matricula,
            mileage: apiItem.kilometraje,
            operationType: apiItem.tipo_operacion as AdminBudgetRequest["operationType"],

            details: apiItem.detalles,
            name: apiItem.nombre,
            company: apiItem.empresa,
            phone: apiItem.telefono,
            email: apiItem.email,

            privacyAccepted: apiItem.privacidad_aceptada,
            privacyAcceptedAt: apiItem.fecha_aceptacion_privacidad,
        };

        return mapped;
    }

    const apiItem = item as Extract<
        ApiAdminServiceRequest,
        { tamano_flota: number }
    >;

    const mapped: AdminFleetRequest = {
        ...base,
        kind: "flotistas",

        company: apiItem.empresa,
        taxId: apiItem.cif,
        fleetSize: apiItem.tamano_flota,
        vehicleTypes: apiItem.tipos_vehiculo as AdminFleetRequest["vehicleTypes"],
        serviceType: apiItem.tipo_servicio as AdminFleetRequest["serviceType"],

        details: apiItem.detalles,
        contactName: apiItem.nombre_contacto,
        email: apiItem.email,
        phone: apiItem.telefono,

        privacyAccepted: apiItem.privacidad_aceptada,
        privacyAcceptedAt: apiItem.fecha_aceptacion_privacidad,
    };

    return mapped;
}

export function mapAdminServiceRequestUpdateToApi(
    input: UpdateAdminServiceRequestInput,
): AdminServiceRequestUpdateApiPayload {
    if (input.kind === "cita-previa") {
        return {
            estado: input.data.estado,
            fecha_hora_confirmada:
                input.data.fechaHoraConfirmada,
            nota_admin: input.data.notaAdmin ?? null,
        };
    }

    return {
        estado: input.data.estado,
        nota_admin: input.data.notaAdmin ?? null,
    };
}