
import {
    proxyAdminSettingsRequest,
} from "@/lib/admin/server/adminSettingsProxy";


export const runtime = "nodejs";


export async function POST(
    request: Request
) {
    return proxyAdminSettingsRequest(
        request,
        "/me/change-password",
        "POST"
    );
}
