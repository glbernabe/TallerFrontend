import {
    NextRequest,
    NextResponse,
} from "next/server";

import {
    proxyAdminFileGet,
} from "@/infrastructure/api/next/ApiRouteProxy";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Context = {
    params: Promise<{
        curriculumId: string;
    }>;
};

async function getId(context: Context) {
    const { curriculumId } = await context.params;

    return /^[1-9]\d*$/.test(curriculumId)
        ? curriculumId
        : null;
}

export async function GET(
    request: NextRequest,
    context: Context,
) {
    const id = await getId(context);

    if (!id) {
        return NextResponse.json(
            {
                detail: "Identificador no válido.",
            },
            {
                status: 400,
                headers: {
                    "Cache-Control": "no-store",
                },
            },
        );
    }

    return proxyAdminFileGet(
        request,
        `/api/admin/curriculums/${id}/preview`,
    );
}