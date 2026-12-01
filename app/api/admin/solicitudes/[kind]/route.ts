import {
    NextRequest,
    NextResponse,
} from "next/server";

import {
    proxyAdminGet,
} from "@/infrastructure/api/next/ApiRouteProxy";

import {
    isValidServiceRequestKind,
} from "../_shared/routeValidation";

export const dynamic = "force-dynamic";

type Context = {
    params: Promise<{
        kind: string;
    }>;
};

export async function GET(
    request: NextRequest,
    context: Context,
) {
    const { kind } = await context.params;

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

    return proxyAdminGet(
        request,
        `/api/admin/solicitudes/${kind}`,
    );
}