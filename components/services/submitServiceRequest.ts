export type ServiceRequestKind =
    | "cita-previa"
    | "presupuestos"
    | "flotistas";

type CreatedServiceRequest = {
    id: number;
    tipo: string;
    message: string;
};

const FIELD_MAPPINGS: Record<
    ServiceRequestKind,
    Record<string, string>
> = {
    "cita-previa": {
        vehicleType: "tipo_vehiculo",
        makeModel: "marca_modelo",
        registration: "matricula",
        customerType: "tipo_cliente",
        operationType: "tipo_operacion",
        preferredDate: "fecha_preferida",
        preferredTime: "franja_horaria_preferida",
        details: "detalles",
        name: "nombre",
        company: "empresa",
        phone: "telefono",
        email: "email",
        privacy: "privacidad_aceptada",
    },

    presupuestos: {
        vehicleType: "tipo_vehiculo",
        makeModel: "marca_modelo",
        registration: "matricula",
        mileage: "kilometraje",
        operationType: "tipo_operacion",
        details: "detalles",
        name: "nombre",
        company: "empresa",
        phone: "telefono",
        email: "email",
        privacy: "privacidad_aceptada",
    },

    flotistas: {
        company: "empresa",
        taxId: "cif",
        fleetSize: "tamano_flota",
        vehicleTypes: "tipos_vehiculo",
        serviceType: "tipo_servicio",
        details: "detalles",
        contactName: "nombre_contacto",
        email: "email",
        phone: "telefono",
        privacy: "privacidad_aceptada",
    },
};

function mapSubmissionToApi(
    kind: ServiceRequestKind,
    payload: object,
): Record<string, unknown> {
    const mapping = FIELD_MAPPINGS[kind];

    const entries = Object.entries(
        payload as Record<string, unknown>,
    );

    return Object.fromEntries(
        entries.map(([key, value]) => [
            mapping[key] ?? key,
            value,
        ]),
    );
}

function getErrorMessage(
    responseData: unknown,
    statusCode: number,
): string {
    if (
        responseData !== null &&
        typeof responseData === "object" &&
        "detail" in responseData
    ) {
        const detail = responseData.detail;

        if (typeof detail === "string") {
            return detail;
        }

        if (Array.isArray(detail)) {
            return detail
                .map((item) => {
                    if (
                        item !== null &&
                        typeof item === "object" &&
                        "msg" in item &&
                        typeof item.msg === "string"
                    ) {
                        return item.msg;
                    }

                    return "Error de validación";
                })
                .join(". ");
        }
    }

    return `No se pudo enviar la solicitud (HTTP ${statusCode}).`;
}

export async function submitServiceRequest(
    kind: ServiceRequestKind,
    payload: object,
): Promise<CreatedServiceRequest> {
    const apiPayload = mapSubmissionToApi(
        kind,
        payload,
    );

    const response = await fetch(
        `/api/solicitudes/${kind}`,
        {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify(apiPayload),
            credentials: "same-origin",
            cache: "no-store",
        },
    );

    let responseData: unknown = null;

    try {
        responseData = await response.json();
    } catch {
        responseData = null;
    }

    if (!response.ok) {
        throw new Error(
            getErrorMessage(
                responseData,
                response.status,
            ),
        );
    }

    if (
        responseData === null ||
        typeof responseData !== "object" ||
        !("id" in responseData) ||
        typeof responseData.id !== "number"
    ) {
        throw new Error(
            "El servidor no ha devuelto una confirmación válida.",
        );
    }

    return responseData as CreatedServiceRequest;
}
