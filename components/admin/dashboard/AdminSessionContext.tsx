"use client";

import {
    createContext,
    useContext,
    type ReactNode,
} from "react";

import type { AdminUser } from "./types";

type AdminSessionContextValue = AdminUser;

const AdminSessionContext =
    createContext<AdminSessionContextValue | null>(null);

type AdminSessionProviderProps = {
    user: AdminUser;
    children: ReactNode;
};

export function AdminSessionProvider({
    user,
    children,
}: AdminSessionProviderProps) {
    return (
        <AdminSessionContext.Provider value={user}>
            {children}
        </AdminSessionContext.Provider>
    );
}

export function useAdminSession(): AdminSessionContextValue {
    const context = useContext(AdminSessionContext);

    if (!context) {
        throw new Error(
            "useAdminSession debe utilizarse dentro de AdminSessionProvider."
        );
    }

    return context;
}