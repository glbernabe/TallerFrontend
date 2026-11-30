
import type {
    AdminSettingsRepository,
} from "@/core/admin/preferences/application/ports/AdminSettingsRepository";

import type {
    AdminProfile,
    UpdateAdminProfileInput,
    AdminPreferences,
    UpdateAdminPreferencesInput,
    ChangeAdminPasswordInput,
    ChangeAdminPasswordResult,
} from "@/core/admin/preferences/domain/AdminSettings";

import type {
    AdminProfileApiResponse,
    AdminPreferencesApiResponse,
    ChangeAdminPasswordApiResponse,
} from "./AdminSettingsApiTypes";

import {
    mapAdminProfileFromApi,
    mapAdminProfileUpdateToApi,
    mapAdminPreferencesFromApi,
    mapAdminPreferencesUpdateToApi,
    mapChangePasswordToApi,
    mapChangePasswordFromApi,
} from "./AdminSettingsApiMapper";


const ENDPOINTS = {
    profile: "/api/admin/settings/profile",
    preferences: "/api/admin/settings/preferences",
    changePassword: "/api/admin/settings/change-password",
} as const;


export class AdminSettingsApiRepository
    implements AdminSettingsRepository {

    /* ========================================================
       PETICIÓN HTTP COMÚN
       ======================================================== */

    private async request<T>(
        url: string,
        method: "GET" | "PATCH" | "POST",
        body?: unknown,
        signal?: AbortSignal
    ): Promise<T> {

        const response = await fetch(url, {
            method,

            credentials: "same-origin",
            cache: "no-store",

            headers: {
                Accept: "application/json",

                ...(body !== undefined
                    ? {
                        "Content-Type": "application/json",
                    }
                    : {}),
            },

            ...(body !== undefined
                ? {
                    body: JSON.stringify(body),
                }
                : {}),

            ...(signal
                ? {
                    signal,
                }
                : {}),
        });

        const responseText = await response.text();

        let responseData: unknown = null;

        if (responseText) {
            try {
                responseData = JSON.parse(responseText);
            } catch {
                responseData = responseText;
            }
        }

        if (!response.ok) {
            throw new Error(
                this.extractErrorMessage(
                    responseData,
                    response.status
                )
            );
        }

        return responseData as T;
    }


    /* ========================================================
       EXTRAER MENSAJES DE ERROR
       ======================================================== */

    private extractErrorMessage(
        data: unknown,
        statusCode: number
    ): string {

        if (
            data &&
            typeof data === "object"
        ) {
            const payload = data as {
                detail?: unknown;
                message?: unknown;
                error?: unknown;
            };

            if (typeof payload.detail === "string") {
                return payload.detail;
            }

            if (typeof payload.message === "string") {
                return payload.message;
            }

            if (typeof payload.error === "string") {
                return payload.error;
            }

            if (Array.isArray(payload.detail)) {
                const messages = payload.detail
                    .map((item) => {
                        if (
                            item &&
                            typeof item === "object" &&
                            "msg" in item &&
                            typeof item.msg === "string"
                        ) {
                            return item.msg;
                        }

                        return null;
                    })
                    .filter(
                        (message): message is string =>
                            message !== null
                    );

                if (messages.length > 0) {
                    return messages.join(" ");
                }
            }
        }

        if (typeof data === "string" && data.trim()) {
            return data;
        }

        return `No se pudo completar la petición (HTTP ${statusCode}).`;
    }


    /* ========================================================
       PERFIL
       ======================================================== */

    async getProfile(
        signal?: AbortSignal
    ): Promise<AdminProfile> {

        const response =
            await this.request<AdminProfileApiResponse>(
                ENDPOINTS.profile,
                "GET",
                undefined,
                signal
            );

        return mapAdminProfileFromApi(response);
    }


    async updateProfile(
        input: UpdateAdminProfileInput,
        signal?: AbortSignal
    ): Promise<AdminProfile> {

        const requestBody =
            mapAdminProfileUpdateToApi(input);

        const response =
            await this.request<AdminProfileApiResponse>(
                ENDPOINTS.profile,
                "PATCH",
                requestBody,
                signal
            );

        return mapAdminProfileFromApi(response);
    }


    /* ========================================================
       PREFERENCIAS
       ======================================================== */

    async getPreferences(
        signal?: AbortSignal
    ): Promise<AdminPreferences> {

        const response =
            await this.request<AdminPreferencesApiResponse>(
                ENDPOINTS.preferences,
                "GET",
                undefined,
                signal
            );

        return mapAdminPreferencesFromApi(response);
    }


    async updatePreferences(
        input: UpdateAdminPreferencesInput,
        signal?: AbortSignal
    ): Promise<AdminPreferences> {

        const requestBody =
            mapAdminPreferencesUpdateToApi(input);

        const response =
            await this.request<AdminPreferencesApiResponse>(
                ENDPOINTS.preferences,
                "PATCH",
                requestBody,
                signal
            );

        return mapAdminPreferencesFromApi(response);
    }


    /* ========================================================
       CAMBIO DE CONTRASEÑA
       ======================================================== */

    async changePassword(
        input: ChangeAdminPasswordInput,
        signal?: AbortSignal
    ): Promise<ChangeAdminPasswordResult> {

        const requestBody =
            mapChangePasswordToApi(input);

        const response =
            await this.request<ChangeAdminPasswordApiResponse>(
                ENDPOINTS.changePassword,
                "POST",
                requestBody,
                signal
            );

        return mapChangePasswordFromApi(response);
    }
}
