import {
    NextRequest,
    NextResponse,
} from "next/server";

import {
    proxyAdminMutation,
} from "@/infrastructure/api/next/ApiRouteProxy";

export const dynamic = "force-dynamic";

type Context = {
    params: Promise<{
        curriculumId: string;
    }>;
};

export async function DELETE(
    request: NextRequest,
    context: Context,
) {
    const { curriculumId } = await context.params;

    if (!/^[1-9]\d*$/.test(curriculumId)) {
        return NextResponse.json(
            {
                detail: "Identificador no válido.",
            },
            {
                status: 400,
            },
        );
    }

    return proxyAdminMutation(
        request,
        `/api/admin/curriculums/${curriculumId}`,
        "DELETE",
    );
}