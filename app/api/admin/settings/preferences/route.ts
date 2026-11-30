
import {
    proxyAdminSettingsRequest,
} from "@/lib/admin/server/adminSettingsProxy";


export const runtime = "nodejs";


export async function GET(
    request: Request
) {
    return proxyAdminSettingsRequest(
        request,
        "/me/preferences",
        "GET"
    );
}


export async function PATCH(
    request: Request
) {
    return proxyAdminSettingsRequest(
        request,
        "/me/preferences",
        "PATCH"
    );
}
