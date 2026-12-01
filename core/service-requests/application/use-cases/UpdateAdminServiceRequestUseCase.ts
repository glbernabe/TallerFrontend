import type {
    UpdateAdminServiceRequestInput,
} from "../../domain/AdminServiceRequest";

import type {
    AdminServiceRequestsRepository,
} from "../ports/AdminServiceRequestsRepository";

import {
    ServiceRequestValidationError,
    validateConfirmedDateTime,
    validateNote,
    validateRequestId,
} from "./ServiceRequestValidation";

const BUDGET_STATES = [
    "pendiente",
    "en_gestion",
    "respondida",
] as const;

const FLEET_STATES = [
    "pendiente",
    "en_gestion",
    "contactado",
] as const;

export class UpdateAdminServiceRequestUseCase {
    constructor(
        private readonly repository: AdminServiceRequestsRepository,
    ) {}

    async execute(
        id: string,
        input: UpdateAdminServiceRequestInput,
    ): Promise<void> {
        validateRequestId(id);

        if (!input || typeof input !== "object") {
            throw new ServiceRequestValidationError(
                "invalid_status",
            );
        }

        if (input.kind === "cita-previa") {
            const { data } = input;

            if (
                data.estado !== "aceptada" &&
                data.estado !== "reprogramada"
            ) {
                throw new ServiceRequestValidationError(
                    "invalid_status",
                );
            }

            const fechaHoraConfirmada =
                validateConfirmedDateTime(
                    data.fechaHoraConfirmada,
                );

            const notaAdmin = validateNote(
                data.notaAdmin,
            );

            return this.repository.update(id, {
                kind: "cita-previa",
                data: {
                    estado: data.estado,
                    fechaHoraConfirmada,
                    notaAdmin,
                },
            });
        }

        if (input.kind === "presupuestos") {
            const { data } = input;

            if (
                !BUDGET_STATES.includes(
                    data.estado as typeof BUDGET_STATES[number],
                )
            ) {
                throw new ServiceRequestValidationError(
                    "invalid_status",
                );
            }

            const notaAdmin = validateNote(
                data.notaAdmin,
            );

            return this.repository.update(id, {
                kind: "presupuestos",
                data: {
                    estado: data.estado,
                    notaAdmin,
                },
            });
        }

        if (input.kind === "flotistas") {
            const { data } = input;

            if (
                !FLEET_STATES.includes(
                    data.estado as typeof FLEET_STATES[number],
                )
            ) {
                throw new ServiceRequestValidationError(
                    "invalid_status",
                );
            }

            const notaAdmin = validateNote(
                data.notaAdmin,
            );

            return this.repository.update(id, {
                kind: "flotistas",
                data: {
                    estado: data.estado,
                    notaAdmin,
                },
            });
        }

        throw new ServiceRequestValidationError(
            "invalid_status",
        );
    }
}