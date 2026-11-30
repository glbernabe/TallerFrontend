
"use client";

import Image from "next/image";
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import type { FormEvent, ReactNode } from "react";
import { useTranslations } from "next-intl";

// ============================================================
// TIPOS
// ============================================================

type ContactDepartment =
    | "Posventa"
    | "Recambios"
    | "Taller"
    | "Administración"
    | "Recepción"
    | "Atención al cliente"
    | "Gerencia"
    | "Ayuda y asistencia";

type Contact = {
    id: number;
    nombre: string;
    apellidos: string;
    departamento: ContactDepartment | null;
    cargo: string | null;
    correo_electronico: string | null;
    telefono: string | null;
    archivo_multimedia_id: number | null;
    activo: boolean;
    orden: number;
    fecha_publicacion: string | null;
    fecha_creacion?: string | null;
    fecha_actualizacion?: string | null;
};

type ContactForm = {
    nombre: string;
    apellidos: string;
    departamento: ContactDepartment | "";
    cargo: string;
    correo_electronico: string;
    telefono: string;
    archivo_multimedia_id: number | null;
    activo: boolean;
    orden: number;
    fecha_publicacion: string;
};

type UploadedMedia = {
    id: number;
    nombre_original: string;
    url_publica: string;
    tipo_mime: string;
};

type FilterStatus = "all" | "active" | "archived";

// ============================================================
// CONSTANTES
// ============================================================

const DEPARTMENTS: ContactDepartment[] = [
    "Posventa",
    "Recambios",
    "Taller",
    "Administración",
    "Recepción",
    "Atención al cliente",
    "Gerencia",
    "Ayuda y asistencia",
];

const EMPTY_FORM: ContactForm = {
    nombre: "",
    apellidos: "",
    departamento: "",
    cargo: "",
    correo_electronico: "",
    telefono: "",
    archivo_multimedia_id: null,
    activo: true,
    orden: 0,
    fecha_publicacion: "",
};

// ============================================================
// FECHAS
// ============================================================

function localDateTimeValue(value = new Date()): string {
    const pad = (part: number) => String(part).padStart(2, "0");

    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

/**
 * La API y MariaDB guardan fecha_publicacion como UTC.
 * MariaDB devuelve DATETIME sin zona horaria, por eso interpretamos
 * cualquier fecha sin sufijo de zona como UTC antes de mostrarla localmente.
 */
function parseApiUtcDateTime(value: string): Date {
    const normalized = value.trim().replace(" ", "T");
    const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);

    return new Date(hasTimezone ? normalized : `${normalized}Z`);
}

/**
 * Convierte el valor local de un input datetime-local a ISO UTC.
 */
function localDateTimeInputToUtcIso(
    value: string,
    invalidMessage: string,
): string | null {
    if (!value) return null;

    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        throw new Error(invalidMessage);
    }

    return parsed.toISOString();
}

/**
 * Convierte una fecha devuelta por la API (UTC)
 * a un valor compatible con datetime-local.
 */
function toLocalDateTimeInput(value: string | null): string {
    if (!value) return "";

    const parsed = parseApiUtcDateTime(value);

    if (Number.isNaN(parsed.getTime())) {
        return value.slice(0, 16);
    }

    return localDateTimeValue(parsed);
}

/**
 * Normaliza la fecha UTC devuelta por la API
 * para reenviarla sin perder la zona horaria.
 */
function apiDateTimeToUtcIso(
    value: string | null,
    invalidMessage: string,
): string | null {
    if (!value) return null;

    const parsed = parseApiUtcDateTime(value);

    if (Number.isNaN(parsed.getTime())) {
        throw new Error(invalidMessage);
    }

    return parsed.toISOString();
}

// ============================================================
// UTILIDADES
// ============================================================

function contactImageUrl(mediaId: number | null): string | null {
    return mediaId
        ? `/api/public/archivos-multimedia/${mediaId}`
        : null;
}

function initials(
    contact: Pick<Contact, "nombre" | "apellidos">,
): string {
    return `${contact.nombre.trim().charAt(0)}${contact.apellidos.trim().charAt(0)}`.toUpperCase();
}

// ============================================================
// ICONOS
// ============================================================

function ContactDirectoryIcon({
    name,
}: {
    name:
        | "plus"
        | "search"
        | "edit"
        | "archive"
        | "restore"
        | "close"
        | "image"
        | "phone"
        | "mail"
        | "refresh";
}) {
    const paths: Record<typeof name, ReactNode> = {
        plus: (
            <>
                <path d="M12 5v14M5 12h14" />
            </>
        ),

        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),

        edit: (
            <>
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </>
        ),

        archive: (
            <>
                <rect x="3" y="4" width="18" height="5" rx="1" />
                <path d="M5 9v11h14V9M10 13h4" />
            </>
        ),

        restore: (
            <>
                <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
                <path d="M3 3v5h5M12 7v5l3 2" />
            </>
        ),

        close: (
            <>
                <path d="m18 6-12 12M6 6l12 12" />
            </>
        ),

        image: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
            </>
        ),

        phone: (
            <>
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.4 2.8a2 2 0 0 1-.6 1.7L7.6 9.5a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.7-.6l2.8.4a2 2 0 0 1 1.6 1.9Z" />
            </>
        ),

        mail: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </>
        ),

        refresh: (
            <>
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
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

// ============================================================
// FORMULARIO
// ============================================================

function makeForm(contact?: Contact): ContactForm {
    if (!contact) {
        return {
            ...EMPTY_FORM,
            fecha_publicacion: localDateTimeValue(),
        };
    }

    return {
        nombre: contact.nombre ?? "",
        apellidos: contact.apellidos ?? "",
        departamento: contact.departamento ?? "",
        cargo: contact.cargo ?? "",
        correo_electronico: contact.correo_electronico ?? "",
        telefono: contact.telefono ?? "",
        archivo_multimedia_id: contact.archivo_multimedia_id,
        activo: Boolean(contact.activo),
        orden: contact.orden ?? 0,
        fecha_publicacion: toLocalDateTimeInput(
            contact.fecha_publicacion,
        ),
    };
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export default function AdminContactDirectory() {
    const t = useTranslations("Admin.dashboard.contacts");

    // --------------------------------------------------------
    // ESTADOS
    // --------------------------------------------------------

    const [contacts, setContacts] = useState<Contact[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");

    const [reloadKey, setReloadKey] = useState(0);
    const [editingContact, setEditingContact] = useState<Contact | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState<ContactForm>(EMPTY_FORM);

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const imagePreviewUrlRef = useRef<string | null>(null);

    const [imageError, setImageError] = useState<string | null>(null);

    // --------------------------------------------------------
    // ESTADÍSTICAS
    // --------------------------------------------------------

    const activeCount = useMemo(
        () => contacts.filter((contact) => contact.activo).length,
        [contacts],
    );

    const archivedCount = contacts.length - activeCount;

    // --------------------------------------------------------
    // TRADUCCIONES DE DEPARTAMENTOS
    // --------------------------------------------------------

    const departmentLabels: Record<ContactDepartment, string> = {
        "Posventa": t("departments.afterSales"),
        "Recambios": t("departments.spareParts"),
        "Taller": t("departments.workshop"),
        "Administración": t("departments.administration"),
        "Recepción": t("departments.reception"),
        "Atención al cliente": t("departments.customerService"),
        "Gerencia": t("departments.management"),
        "Ayuda y asistencia": t("departments.helpAndAssistance"),
    };

    // --------------------------------------------------------
    // ERRORES HTTP
    // --------------------------------------------------------

    const getApiError = useCallback(
        (response: Response, fallback: string): string => {
            switch (response.status) {
                case 401:
                    return t("errors.sessionExpired");

                case 403:
                    return t("errors.forbidden");

                case 409:
                    return t("errors.duplicate");

                case 422:
                    return t("errors.validation");

                case 413:
                    return t("errors.imageTooLarge");

                case 415:
                    return t("errors.imageType");

                default:
                    return fallback;
            }
        },
        [t],
    );

    const getCaughtError = useCallback(
        (cause: unknown, fallback: string): string => {
            if (cause instanceof SyntaxError) {
                return t("errors.invalidResponse");
            }

            if (cause instanceof TypeError) {
                return t("errors.network");
            }

            if (cause instanceof Error) {
                return cause.message;
            }

            return fallback;
        },
        [t],
    );

    // --------------------------------------------------------
    // CARGAR CONTACTOS
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        const timer = window.setTimeout(async () => {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();

            if (search.trim()) {
                params.set("busqueda", search.trim());
            }

            if (departmentFilter) {
                params.set("departamento", departmentFilter);
            }

            if (statusFilter === "active") {
                params.set("activo", "true");
            }

            if (statusFilter === "archived") {
                params.set("activo", "false");
            }

            const query = params.toString();

            const url = `/api/admin/contactos${query ? `?${query}` : ""}`;

            try {
                const response = await fetch(url, {
                    method: "GET",
                    credentials: "same-origin",
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(
                        getApiError(
                            response,
                            t("errors.loadFailed"),
                        ),
                    );
                }

                const data = await response.json() as Contact[];

                if (!Array.isArray(data)) {
                    throw new Error(t("errors.invalidResponse"));
                }

                setContacts(data);
            } catch (cause) {
                if (controller.signal.aborted) return;

                setError(
                    getCaughtError(
                        cause,
                        t("errors.loadFailed"),
                    ),
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [
        search,
        departmentFilter,
        statusFilter,
        reloadKey,
        t,
        getApiError,
        getCaughtError,
    ]);

    // --------------------------------------------------------
    // LIMPIEZA DE URLS TEMPORALES
    // --------------------------------------------------------

    useEffect(() => {
        return () => {
            if (imagePreviewUrlRef.current) {
                URL.revokeObjectURL(imagePreviewUrlRef.current);
                imagePreviewUrlRef.current = null;
            }
        };
    }, []);

    // --------------------------------------------------------
    // GESTIÓN DE IMÁGENES
    // --------------------------------------------------------

    function clearSelectedImage() {
        if (imagePreviewUrlRef.current) {
            URL.revokeObjectURL(imagePreviewUrlRef.current);
            imagePreviewUrlRef.current = null;
        }

        setImagePreview(null);
        setSelectedImage(null);
    }

    function handleImageChange(file: File | undefined) {
        setImageError(null);
        clearSelectedImage();

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setImageError(t("errors.imageType"));
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setImageError(t("errors.imageTooLarge"));
            return;
        }

        const objectUrl = URL.createObjectURL(file);

        imagePreviewUrlRef.current = objectUrl;

        setImagePreview(objectUrl);
        setSelectedImage(file);
    }

    // --------------------------------------------------------
    // ABRIR Y CERRAR FORMULARIOS
    // --------------------------------------------------------

    function openCreateForm() {
        setEditingContact(null);
        setForm(makeForm());

        clearSelectedImage();

        setImageError(null);
        setNotice(null);
        setError(null);

        setFormOpen(true);
    }

    function openEditForm(contact: Contact) {
        setEditingContact(contact);
        setForm(makeForm(contact));

        clearSelectedImage();

        setImageError(null);
        setNotice(null);
        setError(null);

        setFormOpen(true);
    }

    function closeForm() {
        if (submitting) return;

        setFormOpen(false);
        setEditingContact(null);

        clearSelectedImage();

        setImageError(null);
    }

    function updateForm<K extends keyof ContactForm>(
        key: K,
        value: ContactForm[K],
    ) {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));
    }

    // --------------------------------------------------------
    // SUBIR IMAGEN
    // --------------------------------------------------------

    async function uploadContactImage(): Promise<number | null> {
        if (!selectedImage) {
            return form.archivo_multimedia_id;
        }

        const body = new FormData();

        body.append("archivo", selectedImage);

        body.append(
            "texto_alternativo",
            `${form.nombre} ${form.apellidos}`.trim(),
        );

        if (form.cargo.trim()) {
            body.append("leyenda", form.cargo.trim());
        }

        const response = await fetch(
            "/api/admin/archivos-multimedia",
            {
                method: "POST",
                credentials: "same-origin",
                body,
            },
        );

        if (!response.ok) {
            throw new Error(
                getApiError(
                    response,
                    t("errors.imageUploadFailed"),
                ),
            );
        }

        const uploaded = await response.json() as UploadedMedia;

        if (!uploaded.id) {
            throw new Error(t("errors.imageResponseInvalid"));
        }

        return uploaded.id;
    }

    // --------------------------------------------------------
    // CREAR / MODIFICAR CONTACTO
    // --------------------------------------------------------

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (submitting) return;

        setSubmitting(true);
        setError(null);
        setNotice(null);

        try {
            const mediaId = await uploadContactImage();

            const payload = {
                nombre: form.nombre.trim(),
                apellidos: form.apellidos.trim(),
                departamento: form.departamento || null,
                cargo: form.cargo.trim() || null,
                correo_electronico:
                    form.correo_electronico.trim() || null,
                telefono: form.telefono.trim() || null,
                archivo_multimedia_id: mediaId,
                activo: form.activo,
                orden: Number.isFinite(form.orden)
                    ? form.orden
                    : 0,

                fecha_publicacion: localDateTimeInputToUtcIso(
                    form.fecha_publicacion,
                    t("errors.invalidPublicationDate"),
                ),
            };

            const isEditing = Boolean(editingContact);

            const url = isEditing
                ? `/api/admin/contactos/${editingContact!.id}`
                : "/api/admin/contactos";

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                // Conservamos el ID de la imagen subida para permitir
                // reintentar el guardado sin volver a subirla.
                if (selectedImage && mediaId) {
                    setForm((current) => ({
                        ...current,
                        archivo_multimedia_id: mediaId,
                    }));

                    clearSelectedImage();
                }

                throw new Error(
                    getApiError(
                        response,
                        t("errors.saveFailed"),
                    ),
                );
            }

            setFormOpen(false);
            setEditingContact(null);

            clearSelectedImage();

            setNotice(
                isEditing
                    ? t("messages.updated")
                    : t("messages.created"),
            );

            setReloadKey((value) => value + 1);
        } catch (cause) {
            setError(
                getCaughtError(
                    cause,
                    t("errors.saveFailed"),
                ),
            );
        } finally {
            setSubmitting(false);
        }
    }

    // --------------------------------------------------------
    // ARCHIVAR CONTACTO
    // --------------------------------------------------------

    async function archiveContact(contact: Contact) {
        const name = `${contact.nombre} ${contact.apellidos}`.trim();

        const confirmed = window.confirm(
            t("confirmArchive", { name }),
        );

        if (!confirmed) return;

        setError(null);
        setNotice(null);

        try {
            const response = await fetch(
                `/api/admin/contactos/${contact.id}`,
                {
                    method: "DELETE",
                    credentials: "same-origin",
                },
            );

            if (!response.ok) {
                throw new Error(
                    getApiError(
                        response,
                        t("errors.archiveFailed"),
                    ),
                );
            }

            setNotice(
                t("messages.archived", { name }),
            );

            setReloadKey((value) => value + 1);
        } catch (cause) {
            setError(
                getCaughtError(
                    cause,
                    t("errors.archiveFailed"),
                ),
            );
        }
    }

    // --------------------------------------------------------
    // REACTIVAR CONTACTO
    // --------------------------------------------------------

    async function restoreContact(contact: Contact) {
        setError(null);
        setNotice(null);

        try {
            const payload = {
                nombre: contact.nombre,
                apellidos: contact.apellidos,
                departamento: contact.departamento,
                cargo: contact.cargo,
                correo_electronico: contact.correo_electronico,
                telefono: contact.telefono,
                archivo_multimedia_id: contact.archivo_multimedia_id,
                activo: true,
                orden: contact.orden,

                fecha_publicacion:
                    apiDateTimeToUtcIso(
                        contact.fecha_publicacion,
                        t("errors.invalidApiPublicationDate"),
                    ) ?? new Date().toISOString(),
            };

            const response = await fetch(
                `/api/admin/contactos/${contact.id}`,
                {
                    method: "PUT",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                },
            );

            if (!response.ok) {
                throw new Error(
                    getApiError(
                        response,
                        t("errors.restoreFailed"),
                    ),
                );
            }

            setNotice(t("messages.restored"));

            setReloadKey((value) => value + 1);
        } catch (cause) {
            setError(
                getCaughtError(
                    cause,
                    t("errors.restoreFailed"),
                ),
            );
        }
    }

    // ========================================================
    // RENDERIZADO
    // ========================================================

    return (
        <section className="space-y-5">

            {/* ------------------------------------------------ */}
            {/* CABECERA                                         */}
            {/* ------------------------------------------------ */}

            <div className="flex flex-col gap-4 border border-[#e2e5e9] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-semibold text-[#202328]">
                        {t("heading")}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#737b85]">
                        {t("description")}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateForm}
                    className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#17191d] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0078d6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0078d6]"
                >
                    <ContactDirectoryIcon name="plus" />
                    {t("addContact")}
                </button>
            </div>

            {/* ------------------------------------------------ */}
            {/* ESTADÍSTICAS                                    */}
            {/* ------------------------------------------------ */}

            <div className="grid gap-3 sm:grid-cols-3">

                <div className="border border-[#e2e5e9] bg-white p-4">
                    <p className="text-xs text-[#737b85]">
                        {t("summary.total")}
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#17191d]">
                        {contacts.length}
                    </p>
                </div>

                <div className="border border-[#e2e5e9] bg-white p-4">
                    <p className="text-xs text-[#737b85]">
                        {t("summary.active")}
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#17191d]">
                        {activeCount}
                    </p>
                </div>

                <div className="border border-[#e2e5e9] bg-white p-4">
                    <p className="text-xs text-[#737b85]">
                        {t("summary.archived")}
                    </p>

                    <p className="mt-2 text-2xl font-semibold text-[#17191d]">
                        {archivedCount}
                    </p>
                </div>

            </div>

            {/* ------------------------------------------------ */}
            {/* FILTROS                                         */}
            {/* ------------------------------------------------ */}

            <div className="flex flex-col gap-3 border border-[#e2e5e9] bg-white p-4 lg:flex-row">

                <label className="relative min-w-0 flex-1">
                    <span className="sr-only">
                        {t("filters.search")}
                    </span>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t("filters.searchPlaceholder")}
                        className="min-h-10 w-full border border-[#dfe3e7] bg-white py-2 pl-10 pr-3 text-sm text-[#202328] outline-none placeholder:text-[#9aa1a9] focus:border-[#0078d6]"
                    />

                    <span className="pointer-events-none absolute left-3 top-3 text-[#8a929b]">
                        <ContactDirectoryIcon name="search" />
                    </span>
                </label>

                <select
                    value={departmentFilter}
                    onChange={(event) =>
                        setDepartmentFilter(event.target.value)
                    }
                    aria-label={t("filters.department")}
                    className="min-h-10 border border-[#dfe3e7] bg-white px-3 text-sm text-[#454d56] outline-none focus:border-[#0078d6]"
                >
                    <option value="">
                        {t("filters.allDepartments")}
                    </option>

                    {DEPARTMENTS.map((department) => (
                        <option
                            key={department}
                            value={department}
                        >
                            {departmentLabels[department]}
                        </option>
                    ))}
                </select>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(
                            event.target.value as FilterStatus,
                        )
                    }
                    aria-label={t("filters.status")}
                    className="min-h-10 border border-[#dfe3e7] bg-white px-3 text-sm text-[#454d56] outline-none focus:border-[#0078d6]"
                >
                    <option value="all">
                        {t("filters.allStatuses")}
                    </option>

                    <option value="active">
                        {t("statuses.active")}
                    </option>

                    <option value="archived">
                        {t("statuses.archived")}
                    </option>
                </select>

                <button
                    type="button"
                    onClick={() => setReloadKey((value) => value + 1)}
                    title={t("filters.refresh")}
                    aria-label={t("filters.refresh")}
                    className="inline-flex min-h-10 items-center justify-center border border-[#dfe3e7] px-3 text-[#59636e] transition-colors hover:border-[#0078d6] hover:text-[#0078d6]"
                >
                    <ContactDirectoryIcon name="refresh" />
                </button>

            </div>

            {/* ------------------------------------------------ */}
            {/* MENSAJES                                         */}
            {/* ------------------------------------------------ */}

            {error && !formOpen && contacts.length > 0 && (
                <div
                    role="alert"
                    className="border border-[#f0c7c7] bg-[#fff7f7] px-4 py-3 text-sm text-[#9b2929]"
                >
                    {error}
                </div>
            )}

            {notice && !formOpen && (
                <div
                    role="status"
                    className="border border-[#cfe4d6] bg-[#f5fbf6] px-4 py-3 text-sm text-[#28653a]"
                >
                    {notice}
                </div>
            )}

            {/* ------------------------------------------------ */}
            {/* CARGA Y ESTADOS                                  */}
            {/* ------------------------------------------------ */}

            {loading ? (
                <div className="border border-[#e2e5e9] bg-white px-5 py-14 text-center text-sm text-[#737b85]">
                    {t("loading")}
                </div>
            ) : error && contacts.length === 0 ? (
                <div className="border border-[#e2e5e9] bg-white px-5 py-12 text-center">

                    <p className="text-sm font-semibold text-[#202328]">
                        {t("errors.loadFailed")}
                    </p>

                    <p className="mt-2 text-sm text-[#737b85]">
                        {t("errors.loadDescription")}
                    </p>

                    <button
                        type="button"
                        onClick={() => setReloadKey((value) => value + 1)}
                        className="mt-5 min-h-10 bg-[#17191d] px-4 text-xs font-semibold text-white hover:bg-[#0078d6]"
                    >
                        {t("retry")}
                    </button>

                </div>
            ) : contacts.length === 0 ? (
                <div className="border border-[#e2e5e9] bg-white px-5 py-14 text-center">

                    <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#f0f3f6] text-[#737b85]">
                        <ContactDirectoryIcon name="image" />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-[#202328]">
                        {t("empty.title")}
                    </h3>

                    <p className="mt-2 text-xs text-[#737b85]">
                        {t("empty.description")}
                    </p>

                    <button
                        type="button"
                        onClick={openCreateForm}
                        className="mt-5 min-h-10 bg-[#17191d] px-4 text-xs font-semibold text-white hover:bg-[#0078d6]"
                    >
                        {t("addContact")}
                    </button>

                </div>
            ) : (

                /* ------------------------------------------------ */
                /* TARJETAS DE CONTACTOS                            */
                /* ------------------------------------------------ */

                <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">

                    {contacts.map((contact) => {
                        const imageUrl = contactImageUrl(
                            contact.archivo_multimedia_id,
                        );

                        const fullName =
                            `${contact.nombre} ${contact.apellidos}`.trim();

                        const department = contact.departamento
                            ? departmentLabels[contact.departamento]
                            : null;

                        return (
                            <article
                                key={contact.id}
                                className="flex min-w-0 flex-col border border-[#e2e5e9] bg-white"
                            >

                                <div className="flex gap-4 p-5">

                                    <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden border border-[#e6e9ed] bg-[#f0f3f6] text-lg font-semibold text-[#737b85]">

                                        {imageUrl ? (
                                            <Image
                                                src={imageUrl}
                                                alt={fullName}
                                                fill
                                                unoptimized
                                                sizes="76px"
                                                className="object-cover"
                                            />
                                        ) : (
                                            initials(contact)
                                        )}

                                    </div>

                                    <div className="min-w-0 flex-1">

                                        <div className="flex flex-wrap items-center gap-2">

                                            <h3 className="truncate text-sm font-semibold text-[#202328]">
                                                {fullName}
                                            </h3>

                                            <span
                                                className={`border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
                                                    contact.activo
                                                        ? "border-[#cfe4d6] bg-[#f5fbf6] text-[#28653a]"
                                                        : "border-[#e4e7ea] bg-[#f7f8f9] text-[#737b85]"
                                                }`}
                                            >
                                                {contact.activo
                                                    ? t("statuses.active")
                                                    : t("statuses.archived")}
                                            </span>

                                        </div>

                                        <p className="mt-1 text-xs font-medium text-[#0078d6]">
                                            {contact.cargo || department || t("labels.noPosition")}
                                        </p>

                                        {department && (
                                            <p className="mt-1 text-[11px] text-[#858d96]">
                                                {department}
                                            </p>
                                        )}

                                    </div>

                                </div>

                                {/* DATOS DE CONTACTO */}

                                <div className="space-y-2 border-t border-[#edf0f2] px-5 py-4">

                                    {contact.correo_electronico ? (
                                        <a
                                            href={`mailto:${contact.correo_electronico}`}
                                            className="flex min-w-0 items-center gap-2 text-xs text-[#626a73] hover:text-[#0078d6]"
                                        >
                                            <ContactDirectoryIcon name="mail" />

                                            <span className="truncate">
                                                {contact.correo_electronico}
                                            </span>
                                        </a>
                                    ) : (
                                        <p className="flex items-center gap-2 text-xs text-[#a0a6ae]">
                                            <ContactDirectoryIcon name="mail" />
                                            {t("labels.noEmail")}
                                        </p>
                                    )}

                                    {contact.telefono ? (
                                        <a
                                            href={`tel:${contact.telefono}`}
                                            className="flex min-w-0 items-center gap-2 text-xs text-[#626a73] hover:text-[#0078d6]"
                                        >
                                            <ContactDirectoryIcon name="phone" />

                                            <span>
                                                {contact.telefono}
                                            </span>
                                        </a>
                                    ) : (
                                        <p className="flex items-center gap-2 text-xs text-[#a0a6ae]">
                                            <ContactDirectoryIcon name="phone" />
                                            {t("labels.noPhone")}
                                        </p>
                                    )}

                                </div>

                                {/* ACCIONES */}

                                <div className="mt-auto flex items-center justify-between border-t border-[#edf0f2] bg-[#fbfcfd] px-5 py-3">

                                    <span className="text-[10px] text-[#858d96]">
                                        {t("labels.order", {
                                            order: contact.orden,
                                        })}
                                    </span>

                                    <div className="flex items-center gap-2">

                                        <button
                                            type="button"
                                            onClick={() => openEditForm(contact)}
                                            aria-label={t("actions.editContact", {
                                                name: fullName,
                                            })}
                                            className="inline-flex min-h-8 items-center gap-1.5 border border-[#dfe3e7] bg-white px-3 text-[10px] font-semibold text-[#4f5964] hover:border-[#0078d6] hover:text-[#0078d6]"
                                        >
                                            <ContactDirectoryIcon name="edit" />
                                            {t("actions.edit")}
                                        </button>

                                        {contact.activo ? (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void archiveContact(contact)
                                                }
                                                aria-label={t("actions.archiveContact", {
                                                    name: fullName,
                                                })}
                                                className="inline-flex min-h-8 items-center gap-1.5 border border-[#ead6d6] bg-white px-3 text-[10px] font-semibold text-[#9b4545] hover:bg-[#fff7f7]"
                                            >
                                                <ContactDirectoryIcon name="archive" />
                                                {t("actions.archive")}
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void restoreContact(contact)
                                                }
                                                aria-label={t("actions.restoreContact", {
                                                    name: fullName,
                                                })}
                                                className="inline-flex min-h-8 items-center gap-1.5 border border-[#cfe4d6] bg-white px-3 text-[10px] font-semibold text-[#28653a] hover:bg-[#f5fbf6]"
                                            >
                                                <ContactDirectoryIcon name="restore" />
                                                {t("actions.restore")}
                                            </button>
                                        )}

                                    </div>

                                </div>

                            </article>
                        );
                    })}

                </div>
            )}

            {/* ------------------------------------------------ */}
            {/* FORMULARIO MODAL                                 */}
            {/* ------------------------------------------------ */}

            {formOpen && (
                <div
                    className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#090b0e]/55 p-3 py-6 sm:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeForm();
                        }
                    }}
                >

                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="contact-form-title"
                        className="my-auto w-full max-w-3xl border border-[#e2e5e9] bg-white shadow-2xl"
                    >

                        {/* CABECERA DEL MODAL */}

                        <div className="flex items-center justify-between gap-4 border-b border-[#e9ecef] px-5 py-4 sm:px-7">

                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0078d6]">
                                    {t("heading")}
                                </p>

                                <h2
                                    id="contact-form-title"
                                    className="mt-1 text-lg font-semibold text-[#202328]"
                                >
                                    {editingContact
                                        ? t("form.editTitle")
                                        : t("form.createTitle")}
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={submitting}
                                aria-label={t("form.close")}
                                className="flex h-9 w-9 items-center justify-center text-[#737b85] hover:bg-[#f0f3f6] hover:text-[#202328] disabled:opacity-50"
                            >
                                <ContactDirectoryIcon name="close" />
                            </button>

                        </div>

                        {/* CUERPO DEL FORMULARIO */}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 p-5 sm:p-7"
                        >

                            {error && (
                                <div
                                    role="alert"
                                    className="border border-[#f0c7c7] bg-[#fff7f7] px-4 py-3 text-sm text-[#9b2929]"
                                >
                                    {error}
                                </div>
                            )}

                            {/* FOTOGRAFÍA Y DATOS */}

                            <div className="grid gap-5 md:grid-cols-[180px_1fr]">

                                {/* FOTOGRAFÍA */}

                                <div>

                                    <label className="mb-2 block text-xs font-semibold text-[#454d56]">
                                        {t("form.photo")}
                                    </label>

                                    <div className="relative flex aspect-square w-full max-w-[180px] items-center justify-center overflow-hidden border border-dashed border-[#cbd2da] bg-[#f7f8f9]">

                                        {imagePreview ? (
                                            <Image
                                                src={imagePreview}
                                                alt={t("form.photoPreviewAlt")}
                                                fill
                                                unoptimized
                                                sizes="180px"
                                                className="object-cover"
                                            />
                                        ) : form.archivo_multimedia_id ? (
                                            <Image
                                                src={contactImageUrl(
                                                    form.archivo_multimedia_id,
                                                )!}
                                                alt={t("form.currentPhotoAlt")}
                                                fill
                                                unoptimized
                                                sizes="180px"
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 text-[#9299a1]">
                                                <ContactDirectoryIcon name="image" />

                                                <span className="text-[10px]">
                                                    {t("form.noPhoto")}
                                                </span>
                                            </div>
                                        )}

                                    </div>

                                    <label className="mt-3 inline-flex min-h-9 w-full cursor-pointer items-center justify-center border border-[#dfe3e7] bg-white px-3 text-xs font-semibold text-[#4f5964] hover:border-[#0078d6] hover:text-[#0078d6]">

                                        {t("form.selectImage")}

                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="sr-only"
                                            onChange={(event) =>
                                                handleImageChange(
                                                    event.target.files?.[0],
                                                )
                                            }
                                        />

                                    </label>

                                    {(form.archivo_multimedia_id || selectedImage) && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                clearSelectedImage();

                                                updateForm(
                                                    "archivo_multimedia_id",
                                                    null,
                                                );
                                            }}
                                            className="mt-2 w-full text-center text-[11px] text-[#9b4545] hover:underline"
                                        >
                                            {t("form.removePhoto")}
                                        </button>
                                    )}

                                    <p className="mt-2 text-[10px] leading-4 text-[#9299a1]">
                                        {t("form.imageRequirements")}
                                    </p>

                                    {imageError && (
                                        <p className="mt-2 text-[11px] text-[#b42318]">
                                            {imageError}
                                        </p>
                                    )}

                                </div>

                                {/* DATOS DEL CONTACTO */}

                                <div className="grid content-start gap-4 sm:grid-cols-2">

                                    {/* NOMBRE */}

                                    <label>
                                        <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                            {t("form.firstName")}
                                            <span className="text-[#b42318]"> *</span>
                                        </span>

                                        <input
                                            required
                                            maxLength={255}
                                            value={form.nombre}
                                            onChange={(event) =>
                                                updateForm(
                                                    "nombre",
                                                    event.target.value,
                                                )
                                            }
                                            className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                        />
                                    </label>

                                    {/* APELLIDOS */}

                                    <label>
                                        <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                            {t("form.lastName")}
                                            <span className="text-[#b42318]"> *</span>
                                        </span>

                                        <input
                                            required
                                            maxLength={255}
                                            value={form.apellidos}
                                            onChange={(event) =>
                                                updateForm(
                                                    "apellidos",
                                                    event.target.value,
                                                )
                                            }
                                            className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                        />
                                    </label>

                                    {/* DEPARTAMENTO */}

                                    <label>
                                        <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                            {t("form.department")}
                                        </span>

                                        <select
                                            value={form.departamento}
                                            onChange={(event) =>
                                                updateForm(
                                                    "departamento",
                                                    event.target.value as ContactForm["departamento"],
                                                )
                                            }
                                            className="min-h-10 w-full border border-[#dfe3e7] bg-white px-3 text-sm outline-none focus:border-[#0078d6]"
                                        >
                                            <option value="">
                                                {t("form.noDepartment")}
                                            </option>

                                            {DEPARTMENTS.map((department) => (
                                                <option
                                                    key={department}
                                                    value={department}
                                                >
                                                    {departmentLabels[department]}
                                                </option>
                                            ))}

                                        </select>
                                    </label>

                                    {/* CARGO */}

                                    <label>
                                        <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                            {t("form.jobTitle")}
                                        </span>

                                        <input
                                            maxLength={120}
                                            value={form.cargo}
                                            onChange={(event) =>
                                                updateForm(
                                                    "cargo",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t("form.jobTitlePlaceholder")}
                                            className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                        />
                                    </label>

                                    {/* CORREO */}

                                    <label>
                                        <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                            {t("form.email")}
                                        </span>

                                        <input
                                            type="email"
                                            maxLength={255}
                                            value={form.correo_electronico}
                                            onChange={(event) =>
                                                updateForm(
                                                    "correo_electronico",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t("form.emailPlaceholder")}
                                            className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                        />
                                    </label>

                                    {/* TELÉFONO */}

                                    <label>
                                        <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                            {t("form.phone")}
                                        </span>

                                        <input
                                            type="tel"
                                            maxLength={50}
                                            value={form.telefono}
                                            onChange={(event) =>
                                                updateForm(
                                                    "telefono",
                                                    event.target.value,
                                                )
                                            }
                                            placeholder={t("form.phonePlaceholder")}
                                            className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                        />
                                    </label>

                                </div>

                            </div>

                            {/* ORDEN Y PUBLICACIÓN */}

                            <div className="grid gap-4 border-t border-[#edf0f2] pt-5 sm:grid-cols-2">

                                <label>
                                    <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                        {t("form.sortOrder")}
                                    </span>

                                    <input
                                        type="number"
                                        min={0}
                                        step={1}
                                        value={form.orden}
                                        onChange={(event) =>
                                            updateForm(
                                                "orden",
                                                Number(event.target.value),
                                            )
                                        }
                                        className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                    />

                                    <span className="mt-1 block text-[10px] text-[#9299a1]">
                                        {t("form.sortOrderHelp")}
                                    </span>
                                </label>

                                <label>
                                    <span className="mb-1.5 block text-xs font-semibold text-[#454d56]">
                                        {t("form.publishAt")}
                                    </span>

                                    <input
                                        type="datetime-local"
                                        required={form.activo}
                                        value={form.fecha_publicacion}
                                        onChange={(event) =>
                                            updateForm(
                                                "fecha_publicacion",
                                                event.target.value,
                                            )
                                        }
                                        className="min-h-10 w-full border border-[#dfe3e7] px-3 text-sm outline-none focus:border-[#0078d6]"
                                    />

                                    <span className="mt-1 block text-[10px] text-[#9299a1]">
                                        {t("form.publishAtHelp")}
                                    </span>
                                </label>

                            </div>

                            {/* ESTADO ACTIVO */}

                            <label className="flex cursor-pointer items-start gap-3 border border-[#e2e5e9] bg-[#fafbfc] p-4">

                                <input
                                    type="checkbox"
                                    checked={form.activo}
                                    onChange={(event) =>
                                        updateForm(
                                            "activo",
                                            event.target.checked,
                                        )
                                    }
                                    className="mt-0.5 h-4 w-4 accent-[#0078d6]"
                                />

                                <span>

                                    <span className="block text-xs font-semibold text-[#343a40]">
                                        {t("form.active")}
                                    </span>

                                    <span className="mt-1 block text-[11px] leading-4 text-[#737b85]">
                                        {t("form.activeHelp")}
                                    </span>

                                </span>

                            </label>

                            {/* BOTONES */}

                            <div className="flex flex-col-reverse gap-2 border-t border-[#edf0f2] pt-5 sm:flex-row sm:justify-end">

                                <button
                                    type="button"
                                    onClick={closeForm}
                                    disabled={submitting}
                                    className="min-h-10 border border-[#dfe3e7] bg-white px-5 text-xs font-semibold text-[#59636e] hover:bg-[#f7f8f9] disabled:opacity-50"
                                >
                                    {t("form.cancel")}
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting || Boolean(imageError)}
                                    className="inline-flex min-h-10 items-center justify-center gap-2 bg-[#17191d] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0078d6] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting
                                        ? t("form.saving")
                                        : editingContact
                                            ? t("form.saveChanges")
                                            : t("form.create")}
                                </button>

                            </div>

                        </form>

                    </section>

                </div>
            )}

        </section>
    );
}
