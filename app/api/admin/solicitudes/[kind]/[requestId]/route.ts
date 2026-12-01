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
} from "../../_shared/routeValidation";

export const dynamic = "force-dynamic";

type Context = {
    params: Promise<{
        kind: string;
        requestId: string;
    }>;
};

async function getValidParams(
    context: Context,
) {
    const { kind, requestId } = await context.params;

    if (!isValidServiceRequestKind(kind)) {
        return null;
    }

    if (!isValidServiceRequestId(requestId)) {
        return null;
    }

    return {
        kind,
        requestId,
    };
}

export async function PATCH(
    request: NextRequest,
    context: Context,
) {
    const params = await getValidParams(context);

    if (!params) {
        return NextResponse.json(
            {
                detail: "Identificador o tipo de solicitud no válido.",
            },
            {
                status: 400,
            },
        );
    }

    return proxyAdminMutation(
        request,
        `/api/admin/solicitudes/${params.kind}/${params.requestId}`,
        "PATCH",
    );
}

export async function DELETE(
    request: NextRequest,
    context: Context,
) {
    const params = await getValidParams(context);

    if (!params) {
        return NextResponse.json(
            {
                detail: "Identificador o tipo de solicitud no válido.",
            },
            {
                status: 400,
            },
        );
    }

    return proxyAdminMutation(
        request,
        `/api/admin/solicitudes/${params.kind}/${params.requestId}`,
        "DELETE",
    );
}