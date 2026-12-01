import type {
    ServiceRequestsRepository,
} from "@/core/service-requests/application/ports/ServiceRequestsRepository";

import {
    ServiceRequestsRepositoryError,
} from "@/core/service-requests/application/ports/ServiceRequestsRepository";

import type {
    AppointmentRequestSubmission,
    BudgetRequestSubmission,
    FleetRequestSubmission,
} from "@/core/service-requests/domain/ServiceRequestSubmission";

import {
    ApiError,
    apiRequest,
} from "../ApiClient";

import {
    mapAppointmentRequestToApi,
    mapBudgetRequestToApi,
    mapFleetRequestToApi,
} from "./ServiceRequestsApiMapper";

export class ServiceRequestsApiRepository
    implements ServiceRequestsRepository {

    private async submit(
        endpoint: string,
        payload: unknown,
    ): Promise<void> {
        try {
            await apiRequest(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
                cache: "no-store",
            });
        } catch (error) {
            if (error instanceof ApiError) {
                if (error.status === null) {
                    throw new ServiceRequestsRepositoryError(
                        "unavailable",
                    );
                }

                throw new ServiceRequestsRepositoryError(
                    "rejected",
                    error.status,
                );
            }

            if (
                error instanceof Error &&
                error.message.includes("API_INTERNAL_URL")
            ) {
                throw new ServiceRequestsRepositoryError(
                    "not_configured",
                );
            }

            throw new ServiceRequestsRepositoryError(
                "unavailable",
            );
        }
    }

    submitAppointment(
        submission: AppointmentRequestSubmission,
    ): Promise<void> {
        return this.submit(
            "api/public/solicitudes/cita-previa",
            mapAppointmentRequestToApi(submission),
        );
    }

    submitBudget(
        submission: BudgetRequestSubmission,
    ): Promise<void> {
        return this.submit(
            "api/public/solicitudes/presupuestos",
            mapBudgetRequestToApi(submission),
        );
    }

    submitFleet(
        submission: FleetRequestSubmission,
    ): Promise<void> {
        return this.submit(
            "api/public/solicitudes/flotistas",
            mapFleetRequestToApi(submission),
        );
    }
}