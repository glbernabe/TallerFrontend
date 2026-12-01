import { NextResponse } from "next/server";

import type {
    ServiceRequestKind,
} from "@/core/service-requests/domain/AdminServiceRequest";

import {
    ServiceRequestValidationError,
} from "@/core/service-requests/application/use-cases/ServiceRequestValidation";

import {
    ServiceRequestsRepositoryError,
} from "@/core/service-requests/application/ports/ServiceRequestsRepository";

import {
    serviceRequestsDependencies,
} from "@/lib/service-requests/serviceRequestsDependencies";

const MAX_REQUEST_SIZE = 32 * 1024;

function errorResponse(
    error: string,
    status: number,
) {
    return NextResponse.json(
        {
            ok: false,
            error,
        },
        {
            status,
            headers: {
                "Cache-Control": "no-store",
            },
        },
    );
}

function isObject(
    value: unknown,
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

export async function handlePublicServiceRequest(
    request: Request,
    kind: ServiceRequestKind,
): Promise<NextResponse> {
    const contentType =
        request.headers.get("content-type") ?? "";

    if (
        !contentType.toLowerCase().includes("application/json")
    ) {
        return errorResponse(
            "invalid_form",
            400,
        );
    }

    const contentLength = Number(
        request.headers.get("content-length") ?? 0,
    );

    if (
        Number.isFinite(contentLength) &&
        contentLength > MAX_REQUEST_SIZE
    ) {
        return errorResponse(
            "request_too_large",
            413,
        );
    }

    let payload: unknown;

    try {
        const rawBody = await request.text();

        const actualSize = new TextEncoder().encode(
            rawBody,
        ).byteLength;

        if (actualSize > MAX_REQUEST_SIZE) {
            return errorResponse(
                "request_too_large",
                413,
            );
        }

        payload = JSON.parse(rawBody);
    } catch {
        return errorResponse(
            "invalid_form",
            400,
        );
    }

    if (!isObject(payload)) {
        return errorResponse(
            "invalid_form",
            400,
        );
    }

    try {
        switch (kind) {
            case "cita-previa":
                await serviceRequestsDependencies
                    .submitAppointment
                    .execute(payload as never);
                break;

            case "presupuestos":
                await serviceRequestsDependencies
                    .submitBudget
                    .execute(payload as never);
                break;

            case "flotistas":
                await serviceRequestsDependencies
                    .submitFleet
                    .execute(payload as never);
                break;
        }

        return NextResponse.json(
            {
                ok: true,
            },
            {
                status: 201,
                headers: {
                    "Cache-Control": "no-store",
                },
            },
        );
    } catch (error) {
        if (error instanceof ServiceRequestValidationError) {
            return errorResponse(
                error.code,
                400,
            );
        }

        if (error instanceof ServiceRequestsRepositoryError) {
            if (error.code === "not_configured") {
                return errorResponse(
                    "backend_not_configured",
                    503,
                );
            }

            if (error.code === "unavailable") {
                return errorResponse(
                    "backend_unavailable",
                    502,
                );
            }

            if (error.code === "invalid_response") {
                return errorResponse(
                    "invalid_backend_response",
                    502,
                );
            }

            const status =
                error.status &&
                error.status >= 400 &&
                error.status <= 599
                    ? error.status
                    : 502;

            return errorResponse(
                "submission_rejected",
                status,
            );
        }

        return errorResponse(
            "submission_failed",
            500,
        );
    }
}