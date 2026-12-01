import type {
    AppointmentRequestSubmission,
} from "../../domain/ServiceRequestSubmission";

import type {
    ServiceRequestsRepository,
} from "../ports/ServiceRequestsRepository";

import {
    ServiceRequestValidationError,
    cleanOptionalText,
    cleanText,
    validateConsent,
    validateEmail,
    validateName,
    validatePhone,
} from "./ServiceRequestValidation";

const VEHICLE_TYPES = [
    "van",
    "truck",
    "bus",
    "fuso",
    "other",
] as const;

const CUSTOMER_TYPES = ["yes", "no"] as const;

const OPERATION_TYPES = [
    "maintenance",
    "repair",
    "diagnosis",
    "other",
] as const;

const PREFERRED_TIMES = [
    "morning",
    "afternoon",
    "any",
] as const;

function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
}

export class SubmitAppointmentRequestUseCase {
    constructor(
        private readonly repository: ServiceRequestsRepository,
    ) {}

    async execute(
        submission: AppointmentRequestSubmission,
    ): Promise<void> {
        const vehicleType = cleanText(
            submission.vehicleType,
        );

        const makeModel = cleanText(
            submission.makeModel,
        );

        const registration = cleanText(
            submission.registration,
        );

        const customerType = cleanText(
            submission.customerType,
        );

        const operationType = cleanText(
            submission.operationType,
        );

        const preferredDate = cleanText(
            submission.preferredDate,
        );

        const preferredTime = cleanText(
            submission.preferredTime,
        );

        const details = cleanText(
            submission.details,
        );

        if (
            !VEHICLE_TYPES.includes(
                vehicleType as typeof VEHICLE_TYPES[number],
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_vehicle_type",
            );
        }

        if (
            !CUSTOMER_TYPES.includes(
                customerType as typeof CUSTOMER_TYPES[number],
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_customer_type",
            );
        }

        if (
            !OPERATION_TYPES.includes(
                operationType as typeof OPERATION_TYPES[number],
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_operation_type",
            );
        }

        if (
            !PREFERRED_TIMES.includes(
                preferredTime as typeof PREFERRED_TIMES[number],
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_preferred_time",
            );
        }

        if (!isValidDate(preferredDate)) {
            throw new ServiceRequestValidationError(
                "invalid_preferred_date",
            );
        }

        if (!makeModel) {
            throw new ServiceRequestValidationError(
                "make_model_required",
            );
        }

        if (makeModel.length > 120) {
            throw new ServiceRequestValidationError(
                "make_model_too_long",
            );
        }

        if (!registration) {
            throw new ServiceRequestValidationError(
                "registration_required",
            );
        }

        if (registration.length > 20) {
            throw new ServiceRequestValidationError(
                "registration_too_long",
            );
        }

        if (!details) {
            throw new ServiceRequestValidationError(
                "details_required",
            );
        }

        if (details.length > 4000) {
            throw new ServiceRequestValidationError(
                "details_too_long",
            );
        }

        const name = validateName(submission.name);
        const phone = validatePhone(submission.phone);
        const email = validateEmail(submission.email);

        const company = cleanOptionalText(
            submission.company,
        );

        if (company && company.length > 160) {
            throw new ServiceRequestValidationError(
                "name_too_long",
            );
        }

        validateConsent(submission.privacy);

        await this.repository.submitAppointment({
            vehicleType: vehicleType as AppointmentRequestSubmission["vehicleType"],
            makeModel,
            registration,
            customerType: customerType as AppointmentRequestSubmission["customerType"],
            operationType: operationType as AppointmentRequestSubmission["operationType"],
            preferredDate,
            preferredTime: preferredTime as AppointmentRequestSubmission["preferredTime"],
            details,
            name,
            company,
            phone,
            email,
            privacy: true,
        });
    }
}