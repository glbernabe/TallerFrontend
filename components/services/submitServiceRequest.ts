import type {
    AppointmentRequestSubmission,
    BudgetRequestSubmission,
    FleetRequestSubmission,
} from "@/core/service-requests/domain/ServiceRequestSubmission";

export type PublicServiceRequestKind =
    | "cita-previa"
    | "presupuestos"
    | "flotistas";

type ServiceRequestPayload =
    | AppointmentRequestSubmission
    | BudgetRequestSubmission
    | FleetRequestSubmission;

export class ServiceRequestSubmissionError extends Error {
    constructor(
        public readonly status: number | null,
    ) {
        super("No se pudo enviar la solicitud.");
        this.name = "ServiceRequestSubmissionError";
    }
}

export async function submitServiceRequest(
    kind: PublicServiceRequestKind,
    payload: ServiceRequestPayload,
): Promise<void> {
    let response: Response;

    try {
        response = await fetch(`/api/solicitudes/${kind}`, {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            credentials: "same-origin",
            cache: "no-store",
            body: JSON.stringify(payload),
        });
    } catch {
        throw new ServiceRequestSubmissionError(null);
    }

    if (!response.ok) {
        throw new ServiceRequestSubmissionError(
            response.status,
        );
    }

    let result: unknown;

    try {
        result = await response.json();
    } catch {
        throw new ServiceRequestSubmissionError(
            response.status,
        );
    }

    if (
        typeof result !== "object" ||
        result === null ||
        !("ok" in result) ||
        result.ok !== true
    ) {
        throw new ServiceRequestSubmissionError(
            response.status,
        );
    }
}