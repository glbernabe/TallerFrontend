import {
    ServiceRequestsApiRepository,
} from "@/infrastructure/api/service-requests/ServiceRequestsApiRepository";

import {
    SubmitAppointmentRequestUseCase,
} from "@/core/service-requests/application/use-cases/SubmitAppointmentRequestUseCase";

import {
    SubmitBudgetRequestUseCase,
} from "@/core/service-requests/application/use-cases/SubmitBudgetRequestUseCase";

import {
    SubmitFleetRequestUseCase,
} from "@/core/service-requests/application/use-cases/SubmitFleetRequestUseCase";

const serviceRequestsRepository =
    new ServiceRequestsApiRepository();

export const serviceRequestsDependencies = {
    submitAppointment:
        new SubmitAppointmentRequestUseCase(
            serviceRequestsRepository,
        ),

    submitBudget:
        new SubmitBudgetRequestUseCase(
            serviceRequestsRepository,
        ),

    submitFleet:
        new SubmitFleetRequestUseCase(
            serviceRequestsRepository,
        ),
};