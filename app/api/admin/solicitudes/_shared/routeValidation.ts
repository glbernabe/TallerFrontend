import type {
    ServiceRequestKind,
} from "@/core/service-requests/domain/AdminServiceRequest";

const VALID_KINDS: ServiceRequestKind[] = [
    "cita-previa",
    "presupuestos",
    "flotistas",
];

export function isValidServiceRequestKind(
    value: string,
): value is ServiceRequestKind {
    return VALID_KINDS.includes(
        value as ServiceRequestKind,
    );
}

export function isValidServiceRequestId(
    value: string,
): boolean {
    return /^[1-9]\d{0,19}$/.test(value);
}