import { NextRequest } from "next/server";

import {
  proxyAdminGet,
  proxyAdminMutation,
} from "@/infrastructure/api/next/ApiRouteProxy";

export async function GET(request: NextRequest) {
  return proxyAdminGet(
    request,
    "/api/admin/users",
  );
}

export async function POST(request: NextRequest) {
  return proxyAdminMutation(
    request,
    "/api/admin/users",
    "POST",
  );
}