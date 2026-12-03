import type { NextRequest } from "next/server";

import {
    proxyAdminGet,
} from "@/infrastructure/api/next/ApiRouteProxy";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export function GET(request: NextRequest) {
    return proxyAdminGet(
        request,
        "/api/admin/dashboard/summary",
    );
}
