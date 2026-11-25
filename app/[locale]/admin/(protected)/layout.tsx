import type { ReactNode } from "react";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";

import AdminDashboard from "@/components/admin/dashboard/AdminDashboard";

import type {
    AdminRole,
    AdminUser,
} from "@/components/admin/dashboard/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ProtectedLayoutProps = {
    children: ReactNode;
};

type BackendAdminUser = {
    username?: unknown;
    nombre?: unknown;
    apellido?: unknown;
    rol?: unknown;
};

function isAdminRole(role: unknown): role is AdminRole {
    return (
        role === "admin_principal" ||
        role === "admin"
    );
}

function getDisplayName(
    nombre: unknown,
    apellido: unknown,
    username: string
): string {
    const parts = [nombre, apellido].filter(
        (value): value is string =>
            typeof value === "string" &&
            value.trim().length > 0
    );

    const displayName = parts
        .map((part) => part.trim())
        .join(" ");

    return displayName || username;
}

export default async function ProtectedAdminLayout({
    children,
}: ProtectedLayoutProps) {
    const locale = await getLocale();

    const loginPath = `/${locale}/admin/login`;
    const refreshPath = `/${locale}/admin/refresh`;

    const cookieStore = await cookies();
    const accessToken = cookieStore.get(
        "web_access_token"
    )?.value;

    if (!accessToken) {
        redirect(refreshPath);
    }

    const apiInternalUrl = process.env.API_INTERNAL_URL;

    if (!apiInternalUrl) {
        throw new Error(
            "La variable API_INTERNAL_URL no está configurada."
        );
    }

    const apiUrl = apiInternalUrl.replace(/\/+$/, "");

    const response = await fetch(
        `${apiUrl}/api/admin/me`,
        {
            method: "GET",
            headers: {
                Cookie: `web_access_token=${accessToken}`,
            },
            cache: "no-store",
        }
    );

    if (response.status === 401) {
        redirect(refreshPath);
    }

    if (response.status === 403) {
        redirect(`${loginPath}?reason=access-denied`);
    }

    if (!response.ok) {
        throw new Error(
            `No se pudo validar la sesión administrativa. Código HTTP: ${response.status}`
        );
    }

    const backendUser =
        (await response.json()) as BackendAdminUser;

    const username =
        typeof backendUser.username === "string"
            ? backendUser.username
            : "";

    if (!username || !isAdminRole(backendUser.rol)) {
        redirect(`${loginPath}?reason=access-denied`);
    }

    const user: AdminUser = {
        username,
        displayName: getDisplayName(
            backendUser.nombre,
            backendUser.apellido,
            username
        ),
        role: backendUser.rol,
    };

    return (
        <AdminDashboard
            locale={locale}
            user={user}
        >
            {children}
        </AdminDashboard>
    );
}