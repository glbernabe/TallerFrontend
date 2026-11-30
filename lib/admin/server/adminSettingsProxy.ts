
import { cookies } from "next/headers";
import { NextResponse } from "next/server";


const ACCESS_COOKIE_NAME = "web_access_token";


type AdminSettingsMethod =
    | "GET"
    | "PATCH"
    | "POST";


type HeadersWithGetSetCookie = Headers & {
    getSetCookie?: () => string[];
};


/**
 * Reenvía una petición administrativa desde Next.js hacia FastAPI.
 *
 * - Recupera la cookie HttpOnly web_access_token.
 * - Envía el token mediante Authorization: Bearer.
 * - No expone API_INTERNAL_URL al navegador.
 * - No almacena respuestas en caché.
 * - Propaga las instrucciones Set-Cookie del backend.
 */
export async function proxyAdminSettingsRequest(
    request: Request,
    backendPath: string,
    method: AdminSettingsMethod
): Promise<NextResponse> {

    const apiBaseUrl = process.env.API_INTERNAL_URL
        ?.trim()
        .replace(/\/+$/, "");

    if (!apiBaseUrl) {
        return NextResponse.json(
            {
                detail: "La API interna no está configurada.",
            },
            {
                status: 503,
            }
        );
    }

    const cookieStore = await cookies();

    const accessToken = cookieStore.get(
        ACCESS_COOKIE_NAME
    )?.value;

    if (!accessToken) {
        return NextResponse.json(
            {
                detail: "Debes iniciar sesión en el panel.",
            },
            {
                status: 401,
            }
        );
    }

    const headers = new Headers({
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
    });

    let body: string | undefined;

    if (method !== "GET") {
        body = await request.text();

        if (body) {
            headers.set(
                "Content-Type",
                request.headers.get("Content-Type")
                    ?? "application/json"
            );
        }
    }

    const url = `${apiBaseUrl}/api/admin${backendPath}`;

    try {
        const upstreamResponse = await fetch(
            url,
            {
                method,
                headers,

                ...(body
                    ? {
                        body,
                    }
                    : {}),

                cache: "no-store",
                redirect: "manual",
                signal: request.signal,
            }
        );

        const responseBody = await upstreamResponse.text();

        const responseHeaders = new Headers();

        const contentType = upstreamResponse.headers.get(
            "Content-Type"
        );

        if (contentType) {
            responseHeaders.set(
                "Content-Type",
                contentType
            );
        }

        responseHeaders.set(
            "Cache-Control",
            "no-store"
        );

        const response = new NextResponse(
            responseBody || null,
            {
                status: upstreamResponse.status,
                headers: responseHeaders,
            }
        );

        // Propagar todas las cookies que FastAPI haya
        // añadido o eliminado en la respuesta.
        const upstreamHeaders =
            upstreamResponse.headers as HeadersWithGetSetCookie;

        const setCookieHeaders =
            typeof upstreamHeaders.getSetCookie === "function"
                ? upstreamHeaders.getSetCookie()
                : upstreamResponse.headers.get("Set-Cookie")
                    ? [
                        upstreamResponse.headers.get("Set-Cookie")!,
                    ]
                    : [];

        for (const cookie of setCookieHeaders) {
            response.headers.append(
                "Set-Cookie",
                cookie
            );
        }

        return response;

    } catch (error) {
        if (
            error instanceof Error &&
            error.name === "AbortError"
        ) {
            return NextResponse.json(
                {
                    detail: "La petición ha sido cancelada.",
                },
                {
                    status: 408,
                }
            );
        }

        console.error(
            "Error al conectar con la API de configuración administrativa."
        );

        return NextResponse.json(
            {
                detail: "No se ha podido conectar con el servidor.",
            },
            {
                status: 502,
            }
        );
    }
}
