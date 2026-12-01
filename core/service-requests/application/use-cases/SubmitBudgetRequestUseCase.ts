import type {
    BudgetRequestSubmission,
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

const OPERATION_TYPES = [
    "maintenance",
    "repair",
    "diagnosis",
    "other",
] as const;

const MAX_UNSIGNED_INT = 4294967295;

export class SubmitBudgetRequestUseCase {
    constructor(
        private readonly repository: ServiceRequestsRepository,
    ) {}

    async execute(
        submission: BudgetRequestSubmission,
    ): Promise<void> {
        const vehicleType = cleanText(
            submission.vehicleType,
        );

        const makeModel = cleanText(
            submission.makeModel,
        );

        const registration = cleanOptionalText(
            submission.registration,
        );

        const operationType = cleanText(
            submission.operationType,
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
            !OPERATION_TYPES.includes(
                operationType as typeof OPERATION_TYPES[number],
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_operation_type",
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

        if (registration && registration.length > 20) {
            throw new ServiceRequestValidationError(
                "registration_too_long",
            );
        }

        const mileage: number | null = submission.mileage;

        if (
            mileage !== null &&
            (
                !Number.isSafeInteger(mileage) ||
                mileage < 0 ||
                mileage > MAX_UNSIGNED_INT
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_mileage",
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

        await this.repository.submitBudget({
            vehicleType: vehicleType as BudgetRequestSubmission["vehicleType"],
            makeModel,
            registration,
            mileage,
            operationType: operationType as BudgetRequestSubmission["operationType"],
            details,
            name,
            company,
            phone,
            email,
            privacy: true,
        });
    }
}