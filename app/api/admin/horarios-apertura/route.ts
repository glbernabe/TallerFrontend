import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.API_INTERNAL_URL;

const BACKEND_ENDPOINT =
    "/api/admin/horarios-apertura";

async function forwardRequest(
    request: NextRequest,
    method: "GET" | "PUT"
): Promise<NextResponse> {
    if (!BACKEND_URL) {
        return NextResponse.json(
            {
                detail: "La variable API_INTERNAL_URL no está configurada.",
            },
            { status: 500 }
        );
    }

    const accessToken =
        request.cookies.get("web_access_token")?.value;

    if (!accessToken) {
        return NextResponse.json(
            {
                detail: "Debes iniciar sesión en el panel.",
            },
            { status: 401 }
        );
    }

    const headers = new Headers({
        Accept: "application/json",
        Cookie: `web_access_token=${accessToken}`,
    });

    let body: string | undefined;

    if (method === "PUT") {
        headers.set("Content-Type", "application/json");
        body = await request.text();
    }

    try {
        const backendBaseUrl = BACKEND_URL.replace(/\/+$/, "");

        const backendResponse = await fetch(
            `${backendBaseUrl}${BACKEND_ENDPOINT}`,
            {
                method,
                headers,
                body,
                cache: "no-store",
                redirect: "manual",
            }
        );

        const responseBody = await backendResponse.text();

        return new NextResponse(
            responseBody || null,
            {
                status: backendResponse.status,
                headers: {
                    "Content-Type":
                        backendResponse.headers.get("content-type")
                        ?? "application/json",
                },
            }
        );
    } catch {
        return NextResponse.json(
            {
                detail: "No se pudo conectar con el servidor de administración.",
            },
            { status: 502 }
        );
    }
}

export async function GET(
    request: NextRequest
): Promise<NextResponse> {
    return forwardRequest(request, "GET");
}

export async function PUT(
    request: NextRequest
): Promise<NextResponse> {
    return forwardRequest(request, "PUT");
}