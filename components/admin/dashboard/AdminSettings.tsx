"use client";

import { useRouter } from "next/navigation";

import {
    useEffect,
    useState,
} from "react";

import type { FormEvent, ReactNode } from "react";

import {
    useLocale,
    useTranslations,
} from "next-intl";

import {
    getAdminProfile,
    updateAdminProfile,
    getAdminPreferences,
    updateAdminPreferences,
    changeAdminPassword,
} from "@/lib/admin/preferences/adminSettingsDependencies";

import type {
    AdminProfile,
    AdminTheme,
    AdminLanguage,
} from "@/core/admin/preferences/domain/AdminSettings";


/* ============================================================
   TIPOS LOCALES
   ============================================================ */

type ProfileForm = {
    email: string;
    nombre: string;
    apellido: string;
    telefono: string;
};

type PasswordForm = {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
};

type SettingsFeedbackState = {
    type: "success" | "error";
    message: string;
};

type ApiErrorInfo = {
    status: number | null;
    detail: string | null;
};


const EMPTY_PROFILE: ProfileForm = {
    email: "",
    nombre: "",
    apellido: "",
    telefono: "",
};

const EMPTY_PASSWORD: PasswordForm = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
};


/* ============================================================
   UTILIDADES
   ============================================================ */

function getCaughtError(
    cause: unknown,
    fallback: string,
): string {
    if (cause instanceof Error) {
        return cause.message;
    }

    return fallback;
}


function asRecord(
    value: unknown,
): Record<string, unknown> | null {
    if (typeof value === "object" && value !== null) {
        return value as Record<string, unknown>;
    }

    return null;
}


function readErrorDetail(
    value: unknown,
    depth = 0,
): string | null {
    if (depth > 5 || value == null) {
        return null;
    }

    if (typeof value === "string") {
        const trimmed = value.trim();

        if (!trimmed) {
            return null;
        }

        try {
            const parsed: unknown = JSON.parse(trimmed);

            if (typeof parsed === "object" && parsed !== null) {
                return readErrorDetail(parsed, depth + 1);
            }
        } catch {
            // El mensaje no es JSON: se conserva como texto.
        }

        return trimmed;
    }

    if (Array.isArray(value)) {
        const messages = value
            .map((item) => {
                const record = asRecord(item);

                if (!record) {
                    return readErrorDetail(item, depth + 1);
                }

                const message = readErrorDetail(
                    record.msg ?? record.message ?? record.detail,
                    depth + 1,
                );

                const location = Array.isArray(record.loc)
                    ? record.loc
                          .filter(
                              (part) =>
                                  typeof part === "string" ||
                                  typeof part === "number",
                          )
                          .join(".")
                    : "";

                if (!message) {
                    return null;
                }

                return location
                    ? `${location}: ${message}`
                    : message;
            })
            .filter((item): item is string => Boolean(item));

        return messages.length > 0
            ? messages.join(" · ")
            : null;
    }

    const record = asRecord(value);

    if (!record) {
        return null;
    }

    for (const key of [
        "detail",
        "msg",
        "message",
        "error",
    ]) {
        const result = readErrorDetail(
            record[key],
            depth + 1,
        );

        if (result) {
            return result;
        }
    }

    return null;
}


function getApiErrorInfo(
    cause: unknown,
): ApiErrorInfo {
    const root = asRecord(cause);
    const response = asRecord(root?.response);
    const data = asRecord(root?.data);
    const responseData = asRecord(response?.data);
    const body = asRecord(root?.body);

    const statusCandidates = [
        root?.status,
        root?.statusCode,
        root?.httpStatus,
        response?.status,
        data?.status,
        responseData?.status,
    ];

    let status: number | null = null;

    for (const candidate of statusCandidates) {
        const parsed = Number(candidate);

        if (
            candidate !== undefined &&
            candidate !== null &&
            Number.isFinite(parsed) &&
            parsed >= 100 &&
            parsed <= 599
        ) {
            status = parsed;
            break;
        }
    }

    const detailCandidates = [
        root?.detail,
        data?.detail,
        responseData?.detail,
        body?.detail,
        response?.detail,
        root?.message,
        cause instanceof Error
            ? cause.message
            : null,
    ];

    let detail: string | null = null;

    for (const candidate of detailCandidates) {
        detail = readErrorDetail(candidate);

        if (detail) {
            break;
        }
    }

    // Algunos repositorios solo incluyen el estado HTTP en message.

    if (status === null && detail) {
        const match = detail.match(
            /\b(?:HTTP\s*)?(4\d\d|5\d\d)\b/i,
        );

        if (match) {
            status = Number(match[1]);
        }
    }

    return {
        status,
        detail,
    };
}


function normalizeErrorDetail(
    detail: string | null,
): string {
    return (detail ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}


function writePersistentCookie(
    name: string,
    value: string,
): void {
    const maxAge = 60 * 60 * 24 * 365;

    const secure =
        window.location.protocol === "https:"
            ? "; Secure"
            : "";

    document.cookie = [
        `${name}=${encodeURIComponent(value)}`,
        `Max-Age=${maxAge}`,
        "Path=/",
        "SameSite=Lax",
    ].join("; ") + secure;
}


/* ============================================================
   APLICAR TEMA ADMINISTRATIVO
   ============================================================ */

function applyAdminTheme(
    theme: AdminTheme,
): void {
    const adminArea = document.querySelector<HTMLElement>(
        "[data-admin-area]",
    );

    if (adminArea) {
        adminArea.dataset.adminTheme = theme;
    }
}


/* ============================================================
   CAMBIAR IDIOMA
   ============================================================ */

function switchLocale(
    language: AdminLanguage,
    navigate: (href: string) => void,
): void {
    writePersistentCookie(
        "NEXT_LOCALE",
        language,
    );

    const currentPath = window.location.pathname;

    const nextPath = currentPath.replace(
        /^\/(es|en)(?=\/|$)/,
        `/${language}`,
    );

    navigate(
        `${nextPath}${window.location.search}${window.location.hash}`,
    );
}


/* ============================================================
   ICONOS
   ============================================================ */

function SettingsIcon({
    name,
}: {
    name:
        | "user"
        | "sun"
        | "moon"
        | "monitor"
        | "globe"
        | "shield"
        | "save"
        | "refresh"
        | "lock";
}) {
    const paths = {
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21a7 7 0 0 1 14 0" />
            </>
        ),

        sun: (
            <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
            </>
        ),

        moon: (
            <>
                <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
            </>
        ),

        monitor: (
            <>
                <rect x="3" y="3" width="18" height="13" rx="2" />
                <path d="M8 21h8M12 16v5" />
            </>
        ),

        globe: (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20" />
            </>
        ),

        shield: (
            <>
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),

        save: (
            <>
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
                <path d="M17 21v-8H7v8M7 3v5h8" />
            </>
        ),

        refresh: (
            <>
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
            </>
        ),

        lock: (
            <>
                <rect x="3" y="10" width="18" height="11" rx="2" />
                <path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3" />
            </>
        ),
    };

    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4"
        >
            {paths[name]}
        </svg>
    );
}


/* ============================================================
   COMPONENTES VISUALES AUXILIARES
   ============================================================ */

function SettingsSectionHeader({
    icon,
    title,
    description,
}: {
    icon: "user" | "sun" | "shield";
    title: string;
    description: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#f0f3f6] text-[#4c5662]">
                <SettingsIcon name={icon} />
            </div>

            <div>
                <h2 className="text-sm font-semibold text-[#202328]">
                    {title}
                </h2>

                <p className="mt-1 text-xs leading-5 text-[#737b85]">
                    {description}
                </p>
            </div>
        </div>
    );
}


function FormField({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
    maxLength,
    required = false,
    autoComplete,
    disabled = false,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    maxLength?: number;
    required?: boolean;
    autoComplete?: string;
    disabled?: boolean;
}) {
    return (
        <label className="block min-w-0">
            <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                {label}

                {required && (
                    <span className="ml-1 text-[#b42318]">
                        *
                    </span>
                )}
            </span>

            <input
                type={type}
                value={value}
                onChange={(event) =>
                    onChange(event.target.value)
                }
                placeholder={placeholder}
                maxLength={maxLength}
                required={required}
                autoComplete={autoComplete}
                disabled={disabled}
                className="
                    min-h-10
                    w-full
                    border
                    border-[#dfe3e7]
                    bg-white
                    px-3
                    text-sm
                    text-[#202328]
                    outline-none
                    placeholder:text-[#a0a6ae]
                    focus:border-[#0078d6]
                    disabled:cursor-not-allowed
                    disabled:bg-[#f5f6f7]
                    disabled:text-[#9299a1]
                "
            />
        </label>
    );
}


function SaveButton({
    children,
    disabled,
    loading = false,
}: {
    children: ReactNode;
    disabled?: boolean;
    loading?: boolean;
}) {
    return (
        <button
            type="submit"
            disabled={disabled || loading}
            className="
                inline-flex
                min-h-10
                items-center
                justify-center
                gap-2
                bg-[#17191d]
                px-4
                text-xs
                font-semibold
                text-white
                transition-colors
                hover:bg-[#0078d6]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#0078d6]
                disabled:cursor-not-allowed
                disabled:opacity-50
            "
        >
            <SettingsIcon name="save" />

            {children}
        </button>
    );
}


/* ============================================================
   MENSAJES DE ÉXITO Y ERROR
   ============================================================ */

function SettingsFeedback({
    feedback,
    placement,
}: {
    feedback: SettingsFeedbackState | null;
    placement: "preferences" | "profile" | "password";
}) {
    if (!feedback) {
        return null;
    }

    const success = feedback.type === "success";

    return (
        <div
            role={success ? "status" : "alert"}
            aria-live="polite"
            className={`admin-toast admin-toast--settings-${placement} ${
                success
                    ? "admin-toast--success"
                    : "admin-toast--error"
            }`}
        >
            <div className="flex items-start gap-2">
                <span
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                >
                    {success ? "✓" : "!"}
                </span>

                <p className="leading-5">
                    {feedback.message}
                </p>
            </div>
        </div>
    );
}


/* ============================================================
   COMPONENTE PRINCIPAL
   ============================================================ */

export default function AdminSettings() {
    const t = useTranslations(
        "Admin.dashboard.settingsPanel",
    );

    const locale = useLocale();
    const router = useRouter();

    /* --------------------------------------------------------
       ESTADOS GENERALES
       -------------------------------------------------------- */

    const [loading, setLoading] = useState(true);
    const [reloadKey, setReloadKey] = useState(0);

    const [error, setError] = useState<string | null>(null);

    const [profileFeedback, setProfileFeedback] =
        useState<SettingsFeedbackState | null>(null);

    const [preferencesFeedback, setPreferencesFeedback] =
        useState<SettingsFeedbackState | null>(null);

    const [passwordFeedback, setPasswordFeedback] =
        useState<SettingsFeedbackState | null>(null);

    const [profile, setProfile] =
        useState<AdminProfile | null>(null);

    const [profileForm, setProfileForm] =
        useState<ProfileForm>(EMPTY_PROFILE);

    const [savingProfile, setSavingProfile] = useState(false);

    const [theme, setTheme] =
        useState<AdminTheme>("system");

    const [language, setLanguage] =
        useState<AdminLanguage>(
            locale === "en" ? "en" : "es",
        );

    const [savedTheme, setSavedTheme] =
        useState<AdminTheme>("system");

    const [savedLanguage, setSavedLanguage] =
        useState<AdminLanguage>(
            locale === "en" ? "en" : "es",
        );

    const [preferencesReady, setPreferencesReady] =
        useState(false);

    const [savingPreferences, setSavingPreferences] =
        useState(false);

    const [passwordForm, setPasswordForm] =
        useState<PasswordForm>(EMPTY_PASSWORD);

    const [savingPassword, setSavingPassword] =
        useState(false);

    const [passwordChanged, setPasswordChanged] =
        useState(false);


    /* --------------------------------------------------------
       TRADUCIR ERRORES DEL PERFIL
       -------------------------------------------------------- */

    function getProfileErrorMessage(
        cause: unknown,
    ): string {
        const { status, detail } = getApiErrorInfo(cause);

        const text = normalizeErrorDetail(detail);

        if (status === 401) {
            return t("errors.sessionExpired");
        }

        if (status === 403) {
            return t("errors.forbidden");
        }

        if (
            /failed to fetch|fetch failed|network|connection/.test(text)
        ) {
            return t("errors.network");
        }

        if (
            status === 409 ||
            text.includes("ya esta registrado") ||
            text.includes("ya esta siendo utilizado") ||
            text.includes("ya esta en uso")
        ) {
            return t("errors.emailAlreadyUsed");
        }

        if (
            text.includes("correo") &&
            (
                text.includes("formato") ||
                text.includes("valid")
            )
        ) {
            return t("errors.emailInvalid");
        }

        if (
            text.includes("correo") &&
            (
                text.includes("vacio") ||
                text.includes("no puede estar vacio")
            )
        ) {
            return t("errors.emailRequired");
        }

        if (
            text.includes("nombre") &&
            text.includes("100 caracteres")
        ) {
            return t("errors.firstNameTooLong");
        }

        if (
            text.includes("apellido") &&
            text.includes("100 caracteres")
        ) {
            return t("errors.lastNameTooLong");
        }

        if (
            text.includes("telefono") &&
            text.includes("30 caracteres")
        ) {
            return t("errors.phoneTooLong");
        }

        if (status === 404) {
            return t("errors.profileNotFound");
        }

        if (status === 422) {
            return t("errors.profileValidation");
        }

        if (status !== null && status >= 500) {
            return t("errors.server");
        }

        // El backend actual devuelve sus detalles personalizados en español.
        if (detail && locale === "es") {
            return detail;
        }

        return t("errors.profileSave");
    }


    /* --------------------------------------------------------
       TRADUCIR ERRORES DE PREFERENCIAS
       -------------------------------------------------------- */

    function getPreferencesErrorMessage(
        cause: unknown,
    ): string {
        const { status, detail } = getApiErrorInfo(cause);

        const text = normalizeErrorDetail(detail);

        if (status === 401) {
            return t("errors.sessionExpired");
        }

        if (status === 403) {
            return t("errors.forbidden");
        }

        if (
            /failed to fetch|fetch failed|network|connection/.test(text)
        ) {
            return t("errors.network");
        }

        if (status === 422) {
            return t("errors.preferencesValidation");
        }

        if (status === 404) {
            return t("errors.preferencesNotFound");
        }

        if (status !== null && status >= 500) {
            return t("errors.server");
        }

        if (detail && locale === "es") {
            return detail;
        }

        return t("errors.preferencesSave");
    }


    /* --------------------------------------------------------
       TRADUCIR ERRORES DE CONTRASEÑA
       -------------------------------------------------------- */

    function getPasswordErrorMessage(
        cause: unknown,
    ): string {
        const { status, detail } = getApiErrorInfo(cause);

        const text = normalizeErrorDetail(detail);

        if (status === 401) {
            return t("errors.sessionExpired");
        }

        if (status === 403) {
            return t("errors.forbidden");
        }

        if (status === 404) {
            return t("errors.accountNotFound");
        }

        if (
            /failed to fetch|fetch failed|network|connection/.test(text)
        ) {
            return t("errors.network");
        }

        if (
            status === 400 ||
            (
                text.includes("contrasena actual") &&
                (
                    text.includes("no es correcta") ||
                    text.includes("incorrecta")
                )
            )
        ) {
            return t("errors.currentPasswordIncorrect");
        }

        if (
            text.includes("nueva contrasena") &&
            text.includes("8 caracteres")
        ) {
            return t("errors.passwordShort");
        }

        if (text.includes("72 bytes")) {
            return t("errors.passwordTooLong");
        }

        if (text.includes("diferente de la actual")) {
            return t("errors.passwordSameAsCurrent");
        }

        if (
            text.includes("contrasena_actual") &&
            (
                text.includes("required") ||
                text.includes("field required")
            )
        ) {
            return t("errors.currentPasswordRequired");
        }

        if (
            text.includes("nueva_contrasena") &&
            (
                text.includes("required") ||
                text.includes("field required")
            )
        ) {
            return t("errors.passwordRequired");
        }

        if (status === 422) {
            return t("errors.passwordValidation");
        }

        if (status !== null && status >= 500) {
            return t("errors.server");
        }

        if (detail && locale === "es") {
            return detail;
        }

        return t("errors.passwordSave");
    }


    /* --------------------------------------------------------
       CARGA INICIAL
       -------------------------------------------------------- */

    useEffect(() => {
        const controller = new AbortController();

        async function loadSettings() {
            setLoading(true);
            setError(null);

            try {
                const [
                    profileResult,
                    preferencesResult,
                ] = await Promise.all([
                    getAdminProfile.execute(
                        controller.signal,
                    ),

                    getAdminPreferences.execute(
                        controller.signal,
                    ),
                ]);

                if (controller.signal.aborted) {
                    return;
                }

                /*
                 * El idioma guardado en la base de datos
                 * tiene prioridad sobre la ruta actual.
                 *
                 * Si el usuario tiene guardado inglés y entra
                 * mediante /es/admin/settings, se redirige
                 * a /en/admin/settings.
                 */

                if (
                    preferencesResult.language !== locale
                ) {
                    writePersistentCookie(
                        "NEXT_LOCALE",
                        preferencesResult.language,
                    );

                    const nextPath =
                        window.location.pathname.replace(
                            /^\/(es|en)(?=\/|$)/,
                            `/${preferencesResult.language}`,
                        );

                    if (
                        nextPath !== window.location.pathname
                    ) {
                        window.location.replace(
                            `${nextPath}${window.location.search}${window.location.hash}`,
                        );

                        return;
                    }
                }

                setProfile(profileResult);

                setProfileForm({
                    email: profileResult.email,
                    nombre: profileResult.nombre ?? "",
                    apellido: profileResult.apellido ?? "",
                    telefono: profileResult.telefono ?? "",
                });

                setTheme(preferencesResult.theme);
                setLanguage(preferencesResult.language);

                setSavedTheme(preferencesResult.theme);
                setSavedLanguage(preferencesResult.language);

                /*
                 * La cookie permite aplicar la preferencia
                 * también antes de volver a consultar la API.
                 */

                writePersistentCookie(
                    "admin_theme",
                    preferencesResult.theme,
                );

                writePersistentCookie(
                    "NEXT_LOCALE",
                    preferencesResult.language,
                );

                setPreferencesReady(true);

            } catch (cause) {
                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    getCaughtError(
                        cause,
                        t("errors.load"),
                    ),
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadSettings();

        return () => {
            controller.abort();
        };
    }, [reloadKey, locale, t]);


    /* --------------------------------------------------------
       APLICAR TEMA
       -------------------------------------------------------- */

    useEffect(() => {
        if (!preferencesReady) {
            return;
        }

        applyAdminTheme(theme);

        writePersistentCookie(
            "admin_theme",
            theme,
        );

        const mediaQuery = window.matchMedia(
            "(prefers-color-scheme: dark)",
        );

        const handleSystemThemeChange = () => {
            if (theme === "system") {
                applyAdminTheme("system");
            }
        };

        mediaQuery.addEventListener(
            "change",
            handleSystemThemeChange,
        );

        return () => {
            mediaQuery.removeEventListener(
                "change",
                handleSystemThemeChange,
            );
        };
    }, [theme, preferencesReady]);


    /* --------------------------------------------------------
       CAMBIAR CAMPOS DEL PERFIL
       -------------------------------------------------------- */

    function updateProfileForm<K extends keyof ProfileForm>(
        key: K,
        value: ProfileForm[K],
    ) {
        setProfileFeedback(null);

        setProfileForm((current) => ({
            ...current,
            [key]: value,
        }));
    }


    /* --------------------------------------------------------
       GUARDAR PERFIL
       -------------------------------------------------------- */

    async function handleProfileSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (savingProfile) {
            return;
        }

        setSavingProfile(true);
        setError(null);
        setProfileFeedback(null);

        const emailChanged =
            profileForm.email.trim().toLowerCase() !==
            (profile?.email ?? "").trim().toLowerCase();

        try {
            const updated = await updateAdminProfile.execute({
                email: profileForm.email.trim(),
                nombre: profileForm.nombre.trim() || null,
                apellido: profileForm.apellido.trim() || null,
                telefono: profileForm.telefono.trim() || null,
            });

            setProfile(updated);

            setProfileForm({
                email: updated.email,
                nombre: updated.nombre ?? "",
                apellido: updated.apellido ?? "",
                telefono: updated.telefono ?? "",
            });

            setProfileFeedback({
                type: "success",
                message: emailChanged
                    ? t("profile.emailUpdated")
                    : t("profile.saved"),
            });

        } catch (cause) {
            setProfileFeedback({
                type: "error",
                message: getProfileErrorMessage(cause),
            });

        } finally {
            setSavingProfile(false);
        }
    }


    /* --------------------------------------------------------
       GUARDAR PREFERENCIAS
       -------------------------------------------------------- */

    async function handlePreferencesSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (savingPreferences) {
            return;
        }

        setSavingPreferences(true);
        setError(null);
        setPreferencesFeedback(null);

        try {
            const updated =
                await updateAdminPreferences.execute({
                    theme,
                    language,
                });

            setTheme(updated.theme);
            setLanguage(updated.language);

            setSavedTheme(updated.theme);
            setSavedLanguage(updated.language);

            setPreferencesFeedback({
                type: "success",
                message: t("preferences.saved"),
            });

            writePersistentCookie(
                "admin_theme",
                updated.theme,
            );

            if (updated.language !== locale) {
                switchLocale(
                    updated.language,
                    (href) => router.replace(href),
                );
            }

        } catch (cause) {
            setPreferencesFeedback({
                type: "error",
                message: getPreferencesErrorMessage(cause),
            });

        } finally {
            setSavingPreferences(false);
        }
    }


    /* --------------------------------------------------------
       CAMBIAR CAMPOS DE CONTRASEÑA
       -------------------------------------------------------- */

    function updatePasswordForm<K extends keyof PasswordForm>(
        key: K,
        value: PasswordForm[K],
    ) {
        setPasswordFeedback(null);

        setPasswordForm((current) => ({
            ...current,
            [key]: value,
        }));
    }


    /* --------------------------------------------------------
       CAMBIAR CONTRASEÑA
       -------------------------------------------------------- */

    async function handlePasswordSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (savingPassword) {
            return;
        }

        setPasswordFeedback(null);
        setError(null);

        if (!passwordForm.currentPassword) {
            setPasswordFeedback({
                type: "error",
                message: t("errors.currentPasswordRequired"),
            });

            return;
        }

        if (!passwordForm.newPassword) {
            setPasswordFeedback({
                type: "error",
                message: t("errors.passwordRequired"),
            });

            return;
        }

        if (
            passwordForm.newPassword !==
            passwordForm.confirmPassword
        ) {
            setPasswordFeedback({
                type: "error",
                message: t("errors.passwordMismatch"),
            });

            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordFeedback({
                type: "error",
                message: t("errors.passwordShort"),
            });

            return;
        }

        if (
            new TextEncoder().encode(
                passwordForm.newPassword,
            ).length > 72
        ) {
            setPasswordFeedback({
                type: "error",
                message: t("errors.passwordTooLong"),
            });

            return;
        }

        setSavingPassword(true);

        try {
            /*
             * Si execute() se resuelve, la respuesta HTTP fue satisfactoria.
             * El endpoint invalida la sesión después de cambiar la contraseña.
             */

            await changeAdminPassword.execute({
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });

            setPasswordForm(EMPTY_PASSWORD);

            setPasswordChanged(true);

        } catch (cause) {
            setPasswordFeedback({
                type: "error",
                message: getPasswordErrorMessage(cause),
            });

        } finally {
            setSavingPassword(false);
        }
    }


    /* --------------------------------------------------------
       ESTADOS DE CARGA
       -------------------------------------------------------- */

    if (loading) {
        return (
            <section className="space-y-5">

                <div className="border border-[#e2e5e9] bg-white p-5">
                    <p className="text-sm font-semibold text-[#202328]">
                        {t("heading")}
                    </p>

                    <p className="mt-1 text-xs text-[#737b85]">
                        {t("loading")}
                    </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">

                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-48 animate-pulse border border-[#e2e5e9] bg-white"
                        />
                    ))}

                </div>

            </section>
        );
    }


    if (error && !profile) {
        return (
            <section className="space-y-5">

                <div className="border border-[#e2e5e9] bg-white p-8 text-center">

                    <p className="text-sm font-semibold text-[#202328]">
                        {t("errors.load")}
                    </p>

                    <p
                        role="alert"
                        className="mt-2 text-xs text-[#9b2929]"
                    >
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setReloadKey((value) => value + 1)
                        }
                        className="mt-5 inline-flex min-h-10 items-center gap-2 bg-[#17191d] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0078d6]"
                    >
                        <SettingsIcon name="refresh" />
                        {t("retry")}
                    </button>

                </div>

            </section>
        );
    }


    /* --------------------------------------------------------
       RENDERIZADO
       -------------------------------------------------------- */

    const profileChanged =
        JSON.stringify(profileForm) !==
        JSON.stringify({
            email: profile?.email ?? "",
            nombre: profile?.nombre ?? "",
            apellido: profile?.apellido ?? "",
            telefono: profile?.telefono ?? "",
        });

    const preferencesChanged =
        theme !== savedTheme ||
        language !== savedLanguage;


    return (
        <section className="space-y-5">

            {/* ==================================================
                CABECERA
                ================================================== */}

            <div className="flex flex-col gap-3 border border-[#e2e5e9] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <p className="text-sm font-semibold text-[#202328]">
                        {t("heading")}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#737b85]">
                        {t("description")}
                    </p>
                </div>

                {profile && (
                    <div className="flex items-center gap-3 border border-[#e8ebee] bg-[#fafbfc] px-3 py-2">

                        <div className="flex h-8 w-8 items-center justify-center bg-[#edf1f5] text-xs font-semibold text-[#59636e]">
                            {(
                                `${profile.nombre ?? ""} ${profile.apellido ?? ""}`
                                    .trim()
                                    .split(/\s+/)
                                    .map((part) => part.charAt(0))
                                    .join("")
                                    .slice(0, 2) ||
                                profile.username.slice(0, 2)
                            ).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#202328]">
                                {(
                                    `${profile.nombre ?? ""} ${profile.apellido ?? ""}`
                                        .trim() ||
                                    profile.username
                                )}
                            </p>

                            <p className="text-[10px] text-[#858d96]">
                                {profile.rol === "admin_principal"
                                    ? t("profile.adminPrincipal")
                                    : t("profile.admin")}
                            </p>
                        </div>

                    </div>
                )}

            </div>


            {/* ==================================================
                ERROR GENERAL DE CARGA
                ================================================== */}

            {error && (
                <div
                    role="alert"
                    className="border border-[#f0c7c7] bg-[#fff7f7] px-4 py-3 text-sm text-[#9b2929]"
                >
                    {error}
                </div>
            )}


            {/* ==================================================
                PREFERENCIAS VISUALES
                ================================================== */}

            <form
                onSubmit={handlePreferencesSubmit}
                className="border border-[#e2e5e9] bg-white"
            >

                <div className="border-b border-[#edf0f2] p-5">

                    <SettingsSectionHeader
                        icon="sun"
                        title={t("preferences.title")}
                        description={t("preferences.description")}
                    />

                    {preferencesFeedback && (
                        <div className="mt-4">
                            <SettingsFeedback
                                feedback={preferencesFeedback}
                                placement="preferences"
                            />
                        </div>
                    )}

                </div>

                <div className="grid gap-7 p-5 lg:grid-cols-2">

                    {/* TEMA */}

                    <div>

                        <p className="text-xs font-semibold text-[#454d56]">
                            {t("preferences.theme")}
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-[#858d96]">
                            {t("preferences.themeDescription")}
                        </p>

                        <div
                            role="radiogroup"
                            aria-label={t("preferences.theme")}
                            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"
                        >
                            {([
                                {
                                    value: "light",
                                    label: t("preferences.light"),
                                    icon: "sun",
                                },
                                {
                                    value: "dark",
                                    label: t("preferences.dark"),
                                    icon: "moon",
                                },
                                {
                                    value: "system",
                                    label: t("preferences.system"),
                                    icon: "monitor",
                                },
                            ] as const).map((option) => {
                                const active = theme === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        onClick={() => {
                                            setPreferencesFeedback(null);
                                            setTheme(option.value);
                                        }}
                                        className={`
                                            group
                                            flex
                                            min-h-14
                                            items-center
                                            justify-between
                                            gap-2
                                            rounded-lg
                                            border
                                            px-3
                                            py-2
                                            text-left
                                            transition-all
                                            duration-200
                                            hover:-translate-y-px
                                            active:translate-y-0
                                            ${
                                                active
                                                    ? "border-[#0078d6] bg-[#f1f8fe] text-[#0078d6] shadow-[inset_0_0_0_1px_rgba(0,120,214,0.08)]"
                                                    : "border-[#dfe3e7] bg-white text-[#59636e] hover:border-[#0078d6] hover:text-[#0078d6]"
                                            }
                                        `}
                                    >
                                        <span className="flex min-w-0 items-center gap-2.5">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#f0f3f6]">
                                                <SettingsIcon name={option.icon} />
                                            </span>

                                            <span className="truncate text-[11px] font-semibold">
                                                {option.label}
                                            </span>
                                        </span>

                                        {active ? (
                                            <span
                                                aria-hidden="true"
                                                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0078d6] text-[11px] font-bold text-white"
                                            >
                                                ✓
                                            </span>
                                        ) : (
                                            <span
                                                aria-hidden="true"
                                                className="h-5 w-5 shrink-0 rounded-full border border-current opacity-25"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                    </div>


                    {/* IDIOMA */}

                    <div>

                        <p className="text-xs font-semibold text-[#454d56]">
                            {t("preferences.language")}
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-[#858d96]">
                            {t("preferences.languageDescription")}
                        </p>

                        <div
                            role="radiogroup"
                            aria-label={t("preferences.language")}
                            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        >
                            {([
                                {
                                    value: "es",
                                    label: t("preferences.spanish"),
                                    symbol: "ES",
                                },
                                {
                                    value: "en",
                                    label: t("preferences.english"),
                                    symbol: "EN",
                                },
                            ] as const).map((option) => {
                                const active = language === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        onClick={() => {
                                            setPreferencesFeedback(null);
                                            setLanguage(option.value);
                                        }}
                                        className={`
                                            flex
                                            min-h-14
                                            items-center
                                            justify-between
                                            gap-3
                                            rounded-lg
                                            border
                                            px-3
                                            py-2
                                            text-left
                                            transition-all
                                            duration-200
                                            hover:-translate-y-px
                                            active:translate-y-0
                                            ${
                                                active
                                                    ? "border-[#0078d6] bg-[#f1f8fe] text-[#0078d6] shadow-[inset_0_0_0_1px_rgba(0,120,214,0.08)]"
                                                    : "border-[#dfe3e7] bg-white text-[#59636e] hover:border-[#0078d6] hover:text-[#0078d6]"
                                            }
                                        `}
                                    >
                                        <span className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#f0f3f6] text-[10px] font-bold">
                                                {option.symbol}
                                            </span>

                                            <span className="truncate text-[11px] font-semibold">
                                                {option.label}
                                            </span>
                                        </span>

                                        {active ? (
                                            <span
                                                aria-hidden="true"
                                                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0078d6] text-[11px] font-bold text-white"
                                            >
                                                ✓
                                            </span>
                                        ) : (
                                            <span
                                                aria-hidden="true"
                                                className="h-5 w-5 shrink-0 rounded-full border border-current opacity-25"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                    </div>

                </div>

                <div className="flex flex-col gap-3 border-t border-[#edf0f2] bg-[#fbfcfd] p-4 sm:flex-row sm:items-center sm:justify-between">

                    <p className="text-[10px] leading-4 text-[#858d96]">
                        {t("preferences.persistence")}
                    </p>

                    <SaveButton
                        loading={savingPreferences}
                        disabled={
                            !preferencesChanged ||
                            savingPassword
                        }
                    >
                        {savingPreferences
                            ? t("preferences.saving")
                            : t("preferences.save")}
                    </SaveButton>

                </div>

            </form>


            {/* ==================================================
                PERFIL PERSONAL
                ================================================== */}

            <form
                onSubmit={handleProfileSubmit}
                className="border border-[#e2e5e9] bg-white"
            >

                <div className="border-b border-[#edf0f2] p-5">

                    <SettingsSectionHeader
                        icon="user"
                        title={t("profile.title")}
                        description={t("profile.description")}
                    />

                    {profileFeedback && (
                        <div className="mt-4">
                            <SettingsFeedback
                                feedback={profileFeedback}
                                placement="profile"
                            />
                        </div>
                    )}

                </div>


                <div className="space-y-6 p-5">

                    {/* INFORMACIÓN DE CUENTA */}

                    <div className="grid gap-4 sm:grid-cols-2">

                        <FormField
                            label={t("profile.username")}
                            value={profile?.username ?? ""}
                            onChange={() => undefined}
                            disabled
                        />

                        <div>
                            <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                {t("profile.role")}
                            </span>

                            <div className="flex min-h-10 items-center border border-[#e2e5e9] bg-[#f7f8f9] px-3">
                                <span className="text-xs font-semibold text-[#59636e]">
                                    {profile?.rol === "admin_principal"
                                        ? t("profile.adminPrincipal")
                                        : t("profile.admin")}
                                </span>
                            </div>
                        </div>

                    </div>


                    {/* DATOS PERSONALES */}

                    <div className="grid gap-4 border-t border-[#edf0f2] pt-5 sm:grid-cols-2">

                        <FormField
                            label={t("profile.firstName")}
                            value={profileForm.nombre}
                            onChange={(value) =>
                                updateProfileForm(
                                    "nombre",
                                    value,
                                )
                            }
                            placeholder={t("profile.firstNamePlaceholder")}
                            maxLength={100}
                        />

                        <FormField
                            label={t("profile.lastName")}
                            value={profileForm.apellido}
                            onChange={(value) =>
                                updateProfileForm(
                                    "apellido",
                                    value,
                                )
                            }
                            placeholder={t("profile.lastNamePlaceholder")}
                            maxLength={100}
                        />

                        <FormField
                            label={t("profile.email")}
                            type="email"
                            value={profileForm.email}
                            onChange={(value) =>
                                updateProfileForm(
                                    "email",
                                    value,
                                )
                            }
                            placeholder={t("profile.emailPlaceholder")}
                            maxLength={150}
                            required
                        />

                        <FormField
                            label={t("profile.phone")}
                            type="tel"
                            value={profileForm.telefono}
                            onChange={(value) =>
                                updateProfileForm(
                                    "telefono",
                                    value,
                                )
                            }
                            placeholder={t("profile.phonePlaceholder")}
                            maxLength={30}
                        />

                    </div>

                </div>


                <div className="flex flex-col gap-3 border-t border-[#edf0f2] bg-[#fbfcfd] p-4 sm:flex-row sm:items-center sm:justify-end">

                    <SaveButton
                        loading={savingProfile}
                        disabled={
                            !profileChanged ||
                            savingPassword
                        }
                    >
                        {savingProfile
                            ? t("profile.saving")
                            : t("profile.save")}
                    </SaveButton>

                </div>

            </form>


            {/* ==================================================
                SEGURIDAD
                ================================================== */}

            <form
                onSubmit={handlePasswordSubmit}
                className="border border-[#e2e5e9] bg-white"
            >

                <div className="border-b border-[#edf0f2] p-5">

                    <SettingsSectionHeader
                        icon="shield"
                        title={t("security.title")}
                        description={t("security.description")}
                    />

                    {!passwordChanged && passwordFeedback && (
                        <div className="mt-4">
                            <SettingsFeedback
                                feedback={passwordFeedback}
                                placement="password"
                            />
                        </div>
                    )}

                </div>


                <div className="space-y-5 p-5">

                    {passwordChanged ? (

                        <div className="border border-[#cfe4d6] bg-[#f5fbf6] p-5">

                            <div className="flex items-start gap-3">

                                <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#e5f3e9] text-[#28653a]">
                                    <SettingsIcon name="lock" />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-[#28653a]">
                                        {t("security.passwordChanged")}
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-[#52735b]">
                                        {t("security.requiresLogin")}
                                    </p>
                                </div>

                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    router.push(`/${locale}/admin/login`)
                                }
                                className="mt-5 inline-flex min-h-10 items-center justify-center bg-[#17191d] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0078d6]"
                            >
                                {t("security.loginAgain")}
                            </button>

                        </div>

                    ) : (

                        <>

                            <div className="grid gap-4 sm:grid-cols-2">

                                <FormField
                                    label={t("security.currentPassword")}
                                    type="password"
                                    value={passwordForm.currentPassword}
                                    onChange={(value) =>
                                        updatePasswordForm(
                                            "currentPassword",
                                            value,
                                        )
                                    }
                                    autoComplete="current-password"
                                    required
                                />

                                <div className="hidden sm:block" />

                                <FormField
                                    label={t("security.newPassword")}
                                    type="password"
                                    value={passwordForm.newPassword}
                                    onChange={(value) =>
                                        updatePasswordForm(
                                            "newPassword",
                                            value,
                                        )
                                    }
                                    autoComplete="new-password"
                                    required
                                />

                                <FormField
                                    label={t("security.confirmPassword")}
                                    type="password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(value) =>
                                        updatePasswordForm(
                                            "confirmPassword",
                                            value,
                                        )
                                    }
                                    autoComplete="new-password"
                                    required
                                />

                            </div>

                            <div className="flex items-start gap-2 border border-[#e2e5e9] bg-[#fafbfc] p-3">

                                <div className="mt-0.5 text-[#737b85]">
                                    <SettingsIcon name="lock" />
                                </div>

                                <p className="text-[11px] leading-5 text-[#737b85]">
                                    {t("security.passwordHelp")}
                                </p>

                            </div>

                            <div className="flex justify-end border-t border-[#edf0f2] pt-5">

                                <SaveButton
                                    loading={savingPassword}
                                    disabled={
                                        savingProfile ||
                                        savingPreferences
                                    }
                                >
                                    {savingPassword
                                        ? t("security.saving")
                                        : t("security.changePassword")}
                                </SaveButton>

                            </div>

                        </>
                    )}

                </div>

            </form>

        </section>
    );
}