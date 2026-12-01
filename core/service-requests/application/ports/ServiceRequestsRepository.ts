import type {
    AppointmentRequestSubmission,
    BudgetRequestSubmission,
    FleetRequestSubmission,
} from "../../domain/ServiceRequestSubmission";

export type ServiceRequestsRepositoryErrorCode =
    | "not_configured"
    | "unavailable"
    | "rejected"
    | "invalid_response";

export class ServiceRequestsRepositoryError extends Error {
    constructor(
        public readonly code: ServiceRequestsRepositoryErrorCode,
        public readonly status?: number,
        message?: string,
    ) {
        super(message ?? code);

        this.name = "ServiceRequestsRepositoryError";
    }
}

export interface ServiceRequestsRepository {
    submitAppointment(
        submission: AppointmentRequestSubmission,
    ): Promise<void>;

    submitBudget(
        submission: BudgetRequestSubmission,
    ): Promise<void>;

    submitFleet(
        submission: FleetRequestSubmission,
    ): Promise<void>;
}