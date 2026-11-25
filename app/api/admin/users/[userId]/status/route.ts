import { NextRequest, NextResponse } from "next/server";

import {
  proxyAdminMutation,
} from "@/infrastructure/api/next/ApiRouteProxy";

interface RouteContext {
  params: Promise<{
    userId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const { userId } = await context.params;

  if (!/^[1-9]\d*$/.test(userId)) {
    return NextResponse.json(
      { detail: "Invalid user ID" },
      { status: 400 },
    );
  }

  return proxyAdminMutation(
    request,
    `/api/admin/users/${userId}/status`,
    "PATCH",
  );
}