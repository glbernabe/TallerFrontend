import {
    NextResponse,
} from "next/server";

import {
    handlePublicServiceRequest,
} from "../_shared/handlePublicServiceRequest";

import type {
    ServiceRequestKind,
} from "@/core/service-requests/domain/AdminServiceRequest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = {
    params: Promise<{
        kind: string;
    }>;
};

const VALID_KINDS: ServiceRequestKind[] = [
    "cita-previa",
    "presupuestos",
    "flotistas",
];

export async function POST(
    request: Request,
    context: Context,
) {
    const { kind } = await context.params;

    if (
        !VALID_KINDS.includes(
            kind as ServiceRequestKind,
        )
    ) {
        return NextResponse.json(
            {
                ok: false,
                error: "invalid_request_type",
            },
            {
                status: 404,
            },
        );
    }

    return handlePublicServiceRequest(
        request,
        kind as ServiceRequestKind,
    );
}