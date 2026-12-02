import type { NextRequest } from "next/server";

import {
    proxyPublicMutation,
} from "@/infrastructure/api/next/ApiRouteProxy";

export const dynamic = "force-dynamic";

export function POST(request: NextRequest) {
    return proxyPublicMutation(
        request,
        "/api/public/solicitudes/presupuestos",
        "POST",
    );
}
