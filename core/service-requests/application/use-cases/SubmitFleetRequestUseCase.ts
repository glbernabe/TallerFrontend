import type {
    FleetRequestSubmission,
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
    "vans",
    "trucks",
    "buses",
    "fuso",
    "other",
] as const;

const SERVICE_TYPES = [
    "maintenance",
    "diagnosisRepair",
    "spareParts",
    "fleetSupport",
    "other",
] as const;

export class SubmitFleetRequestUseCase {
    constructor(
        private readonly repository: ServiceRequestsRepository,
    ) {}

    async execute(
        submission: FleetRequestSubmission,
    ): Promise<void> {
        const company = cleanText(
            submission.company,
        );

        const taxId = cleanOptionalText(
            submission.taxId,
        );

        const vehicleTypes = Array.isArray(
            submission.vehicleTypes,
        )
            ? [...new Set(submission.vehicleTypes)]
            : [];

        const serviceType = cleanText(
            submission.serviceType,
        );

        const details = cleanOptionalText(
            submission.details,
        );

        if (!company) {
            throw new ServiceRequestValidationError(
                "company_required",
            );
        }

        if (company.length > 160) {
            throw new ServiceRequestValidationError(
                "name_too_long",
            );
        }

        if (taxId && taxId.length > 20) {
            throw new ServiceRequestValidationError(
                "tax_id_too_long",
            );
        }

        if (
            !Number.isInteger(submission.fleetSize) ||
            submission.fleetSize < 1 ||
            submission.fleetSize > 100000
        ) {
            throw new ServiceRequestValidationError(
                "invalid_fleet_size",
            );
        }

        if (
            vehicleTypes.length === 0 ||
            vehicleTypes.some(
                (type) => !VEHICLE_TYPES.includes(
                    type as typeof VEHICLE_TYPES[number],
                ),
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_fleet_vehicle_types",
            );
        }

        if (
            !SERVICE_TYPES.includes(
                serviceType as typeof SERVICE_TYPES[number],
            )
        ) {
            throw new ServiceRequestValidationError(
                "invalid_fleet_service_type",
            );
        }

        if (details && details.length > 4000) {
            throw new ServiceRequestValidationError(
                "details_too_long",
            );
        }

        const contactName = validateName(
            submission.contactName,
        );

        const phone = validatePhone(submission.phone);
        const email = validateEmail(submission.email);

        validateConsent(submission.privacy);

        await this.repository.submitFleet({
            company,
            taxId,
            fleetSize: submission.fleetSize,
            vehicleTypes: vehicleTypes as FleetRequestSubmission["vehicleTypes"],
            serviceType: serviceType as FleetRequestSubmission["serviceType"],
            details,
            contactName,
            email,
            phone,
            privacy: true,
        });
    }
}