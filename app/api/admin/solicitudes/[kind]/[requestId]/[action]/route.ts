import {
    NextRequest,
    NextResponse,
} from "next/server";

import {
    proxyAdminMutation,
} from "@/infrastructure/api/next/ApiRouteProxy";

import {
    isValidServiceRequestId,
    isValidServiceRequestKind,
} from "../../../_shared/routeValidation";

export const dynamic = "force-dynamic";

type Context = {
    params: Promise<{
        kind: string;
        requestId: string;
        action: string;
    }>;
};

export async function POST(
    request: NextRequest,
    context: Context,
) {
    const {
        kind,
        requestId,
        action,
    } = await context.params;

    if (!isValidServiceRequestKind(kind)) {
        return NextResponse.json(
            {
                detail: "Tipo de solicitud no válido.",
            },
            {
                status: 400,
            },
        );
    }

    if (!isValidServiceRequestId(requestId)) {
        return NextResponse.json(
            {
                detail: "Identificador no válido.",
            },
            {
                status: 400,
            },
        );
    }

    if (
        action !== "archivar" &&
        action !== "restaurar"
    ) {
        return NextResponse.json(
            {
                detail: "Acción no válida.",
            },
            {
                status: 404,
            },
        );
    }

    return proxyAdminMutation(
        request,
        `/api/admin/solicitudes/${kind}/${requestId}/${action}`,
        "POST",
    );
}