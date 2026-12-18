import { NextRequest, NextResponse } from "next/server";
import { proxyAdminGet, proxyAdminMutation } from "@/infrastructure/api/next/ApiRouteProxy";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ newsId: string }> };

async function getId(context: Context) {
    const { newsId } = await context.params;
    return /^[1-9]\d*$/.test(newsId) ? newsId : null;
}

export async function GET(request: NextRequest, context: Context) {
    const id = await getId(context);
    if (!id) return NextResponse.json({ detail: "Identificador no válido." }, { status: 400 });
    return proxyAdminGet(request, `/api/admin/noticias/${id}`);
}

export async function PUT(request: NextRequest, context: Context) {
    const id = await getId(context);
    if (!id) return NextResponse.json({ detail: "Identificador no válido." }, { status: 400 });
    return proxyAdminMutation(request, `/api/admin/noticias/${id}`, "PUT");
}

