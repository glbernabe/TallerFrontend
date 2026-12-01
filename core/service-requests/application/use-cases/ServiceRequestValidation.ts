export type ServiceRequestValidationCode =
    | "name_required"
    | "name_too_long"
    | "company_required"
    | "email_required"
    | "invalid_email"
    | "email_too_long"
    | "phone_required"
    | "phone_too_long"
    | "invalid_vehicle_type"
    | "invalid_customer_type"
    | "invalid_operation_type"
    | "invalid_preferred_date"
    | "invalid_preferred_time"
    | "registration_required"
    | "registration_too_long"
    | "make_model_required"
    | "make_model_too_long"
    | "details_required"
    | "details_too_long"
    | "invalid_mileage"
    | "invalid_fleet_size"
    | "invalid_fleet_vehicle_types"
    | "invalid_fleet_service_type"
    | "tax_id_too_long"
    | "consent_required"
    | "invalid_contact_name"
    | "note_too_long"
    | "invalid_request_id"
    | "invalid_confirmed_datetime"
    | "invalid_status";

export class ServiceRequestValidationError extends Error {
    constructor(
        public readonly code: ServiceRequestValidationCode,
    ) {
        super(code);

        this.name = "ServiceRequestValidationError";
    }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function cleanText(value: unknown): string {
    return typeof value === "string"
        ? value.trim()
        : "";
}

export function cleanOptionalText(
    value: unknown,
): string | null {
    const cleaned = cleanText(value);

    return cleaned.length > 0
        ? cleaned
        : null;
}

export function validateEmail(value: unknown): string {
    const email = cleanText(value).toLowerCase();

    if (!email) {
        throw new ServiceRequestValidationError(
            "email_required",
        );
    }

    if (email.length > 254) {
        throw new ServiceRequestValidationError(
            "email_too_long",
        );
    }

    if (!EMAIL_PATTERN.test(email)) {
        throw new ServiceRequestValidationError(
            "invalid_email",
        );
    }

    return email;
}

export function validateName(
    value: unknown,
    maxLength = 120,
): string {
    const name = cleanText(value);

    if (!name) {
        throw new ServiceRequestValidationError(
            "name_required",
        );
    }

    if (
        name.length > maxLength ||
        /[\u0000-\u001f\u007f]/.test(name)
    ) {
        throw new ServiceRequestValidationError(
            "name_too_long",
        );
    }

    return name;
}

export function validatePhone(value: unknown): string {
    const phone = cleanText(value);

    if (!phone) {
        throw new ServiceRequestValidationError(
            "phone_required",
        );
    }

    if (phone.length > 40) {
        throw new ServiceRequestValidationError(
            "phone_too_long",
        );
    }

    return phone;
}

export function validateConsent(value: unknown): void {
    if (value !== true) {
        throw new ServiceRequestValidationError(
            "consent_required",
        );
    }
}

export function validateRequestId(id: string): void {
    if (!/^[1-9]\d*$/.test(id)) {
        throw new ServiceRequestValidationError(
            "invalid_request_id",
        );
    }
}

export function validateNote(
    value: string | null | undefined,
): string | null {
    const note = cleanOptionalText(value);

    if (note && note.length > 10000) {
        throw new ServiceRequestValidationError(
            "note_too_long",
        );
    }

    return note;
}

export function validateConfirmedDateTime(
    value: string,
): string {
    const dateTime = cleanText(value);

    const validFormat =
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(
            dateTime,
        );

    if (
        !validFormat ||
        Number.isNaN(Date.parse(dateTime))
    ) {
        throw new ServiceRequestValidationError(
            "invalid_confirmed_datetime",
        );
    }

    return dateTime;
}