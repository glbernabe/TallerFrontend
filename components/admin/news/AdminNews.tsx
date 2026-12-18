"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useTranslations } from "next-intl";

type NewsMedia = {
    id: number;
    url_publica: string | null;
    texto_alternativo: string | null;
};

type AdminNewsItem = {
    id: number;
    titulo: string;
    identificador_url: string | null;
    resumen: string | null;
    url_externa: string | null;
    fecha_publicacion: string | null;
    archivo_multimedia: NewsMedia | null;
};

type UploadedMedia = { id: number };

type NewsForm = {
    titulo: string;
    identificador_url: string;
    resumen: string;
    url_externa: string;
    fecha_publicacion: string;
    archivo_multimedia_id: number | null;
    imageAlt: string;
};

const EMPTY_FORM: NewsForm = {
    titulo: "",
    identificador_url: "",
    resumen: "",
    url_externa: "",
    fecha_publicacion: "",
    archivo_multimedia_id: null,
    imageAlt: "",
};

function toLocalDateTime(value: string | null): string {
    if (!value) return "";
    const date = new Date(value.endsWith("Z") ? value : `${value}Z`);
    if (Number.isNaN(date.getTime())) return "";
    const pad = (part: number) => String(part).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function localDateTimeToIso(value: string): string | null {
    if (!value) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) throw new Error("invalid-date");
    return parsed.toISOString();
}

function errorMessage(payload: unknown, fallback: string): string {
    if (payload && typeof payload === "object" && "detail" in payload && typeof payload.detail === "string") {
        return payload.detail;
    }
    return fallback;
}

function makeSlug(value: string): string {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export default function AdminNews() {
    const t = useTranslations("Admin.news");
    const [items, setItems] = useState<AdminNewsItem[]>([]);
    const [form, setForm] = useState<NewsForm>(EMPTY_FORM);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const fieldClass = "mt-2 w-full border border-[#d8dde3] bg-white px-3 py-2.5 text-sm text-[#17191d] outline-none focus:border-[#0078d6] focus:ring-2 focus:ring-[#0078d6]/15";
    const labelClass = "block text-xs font-semibold text-[#46505b]";

    const loadNews = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch("/api/admin/noticias", { credentials: "same-origin", cache: "no-store" });
            const payload = await response.json().catch(() => null);
            if (!response.ok) throw new Error(errorMessage(payload, t("loadError")));
            setItems(Array.isArray(payload) ? payload as AdminNewsItem[] : []);
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : t("loadError"));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => { void loadNews(); }, [loadNews]);

    const publishedCount = useMemo(
        () => items.filter((item) => item.fecha_publicacion && new Date(item.fecha_publicacion.endsWith("Z") ? item.fecha_publicacion : `${item.fecha_publicacion}Z`).getTime() <= Date.now()).length,
        [items],
    );
    const scheduledCount = useMemo(
        () => items.filter((item) => item.fecha_publicacion && new Date(item.fecha_publicacion.endsWith("Z") ? item.fecha_publicacion : `${item.fecha_publicacion}Z`).getTime() > Date.now()).length,
        [items],
    );

    function openCreate() {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setSelectedImage(null);
        setError(null);
        setNotice(null);
        setFormOpen(true);
    }

    function openEdit(item: AdminNewsItem) {
        setEditingId(item.id);
        setForm({
            titulo: item.titulo,
            identificador_url: item.identificador_url ?? "",
            resumen: item.resumen ?? "",
            url_externa: item.url_externa ?? "",
            fecha_publicacion: toLocalDateTime(item.fecha_publicacion),
            archivo_multimedia_id: item.archivo_multimedia?.id ?? null,
            imageAlt: item.archivo_multimedia?.texto_alternativo ?? item.titulo,
        });
        setSelectedImage(null);
        setError(null);
        setNotice(null);
        setFormOpen(true);
    }

    async function uploadImage(): Promise<number | null> {
        if (!selectedImage) return form.archivo_multimedia_id;
        const body = new FormData();
        body.append("archivo", selectedImage);
        body.append("texto_alternativo", form.imageAlt.trim() || form.titulo.trim());
        body.append("leyenda", form.titulo.trim());
        const response = await fetch("/api/admin/archivos-multimedia", {
            method: "POST",
            credentials: "same-origin",
            body,
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok) throw new Error(errorMessage(payload, t("uploadError")));
        const uploaded = payload as UploadedMedia;
        if (!uploaded.id) throw new Error(t("uploadError"));
        return uploaded.id;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitting) return;
        setSubmitting(true);
        setError(null);
        setNotice(null);
        try {
            let normalizedUrl: URL;
            try {
                normalizedUrl = new URL(form.url_externa.trim());
            } catch {
                throw new Error("invalid-url");
            }
            if (!["http:", "https:"].includes(normalizedUrl.protocol) || normalizedUrl.username || normalizedUrl.password) {
                throw new Error("invalid-url");
            }
            if (!form.titulo.trim() || !form.identificador_url.trim() || (!selectedImage && !form.archivo_multimedia_id)) {
                throw new Error("required");
            }
            const mediaId = await uploadImage();
            if (!mediaId) throw new Error("required");
            const payload = {
                titulo: form.titulo.trim(),
                identificador_url: form.identificador_url.trim(),
                resumen: form.resumen.trim() || null,
                url_externa: normalizedUrl.toString(),
                archivo_multimedia_id: mediaId,
                fecha_publicacion: localDateTimeToIso(form.fecha_publicacion),
            };
            const response = await fetch(editingId ? `/api/admin/noticias/${editingId}` : "/api/admin/noticias", {
                method: editingId ? "PUT" : "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const result = await response.json().catch(() => null);
            if (!response.ok) throw new Error(errorMessage(result, t("saveError")));
            setFormOpen(false);
            setEditingId(null);
            setSelectedImage(null);
            setNotice(t("saved"));
            await loadNews();
        } catch (caught) {
            const message = caught instanceof Error ? caught.message : t("saveError");
            if (message === "invalid-url") setError(t("invalidUrl"));
            else if (message === "required") setError(t("requiredFields"));
            else setError(message || t("saveError"));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="mx-auto w-full max-w-[1500px]">
            <header className="mb-7 flex flex-col justify-between gap-4 border-b border-[#dfe3e7] pb-6 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0078d6]">{t("eyebrow")}</p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#17191d] sm:text-3xl">{t("title")}</h1>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#737b85]">{t("description")}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => void loadNews()} className="min-h-10 border border-[#d8dde3] px-4 text-xs font-semibold text-[#343b43] hover:bg-[#f5f7f9]">{t("refresh")}</button>
                    <button type="button" onClick={openCreate} className="min-h-10 bg-[#17191d] px-4 text-xs font-semibold text-white hover:bg-[#0078d6]">+ {t("new")}</button>
                </div>
            </header>

            <div className="mb-5 flex gap-5 text-xs text-[#66717d]">
                <span>{items.length} · {t("total")}</span>
                <span>{publishedCount} · {t("published")}</span>
                <span>{scheduledCount} · {t("scheduled")}</span>
                <span>{items.length - publishedCount - scheduledCount} · {t("draft")}</span>
            </div>

            {notice && <p role="status" className="mb-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}
            {error && !formOpen && <p role="alert" className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

            {formOpen && (
                <form onSubmit={handleSubmit} className="mb-8 border border-[#e2e5e9] bg-white p-5 sm:p-7">
                    <div className="mb-6 flex items-center justify-between gap-3 border-b border-[#edf0f2] pb-4">
                        <h2 className="text-lg font-semibold text-[#202328]">{editingId ? t("editTitle") : t("createTitle")}</h2>
                        <button type="button" onClick={() => setFormOpen(false)} className="text-xs font-semibold text-[#6d7680] hover:text-black">{t("cancel")}</button>
                    </div>
                    <div className="grid gap-5 md:grid-cols-2">
                        <label className={labelClass}>{t("titleLabel")}<input className={fieldClass} required maxLength={255} value={form.titulo} onChange={(event) => { const titulo = event.target.value; setForm((current) => ({ ...current, titulo, identificador_url: editingId ? current.identificador_url : makeSlug(titulo) })); }} /></label>
                        <label className={labelClass}>{t("slugLabel")}<input className={fieldClass} required maxLength={255} value={form.identificador_url} onChange={(event) => setForm((current) => ({ ...current, identificador_url: makeSlug(event.target.value) }))} /></label>
                        <label className={`${labelClass} md:col-span-2`}>{t("externalUrlLabel")}<input className={fieldClass} type="url" required placeholder={t("externalUrlPlaceholder")} value={form.url_externa} onChange={(event) => setForm((current) => ({ ...current, url_externa: event.target.value }))} /><span className="mt-1 block font-normal text-[#7b838c]">{t("externalLinkHelp")}</span></label>
                        <label className={`${labelClass} md:col-span-2`}>{t("summaryLabel")}<textarea className={fieldClass} rows={3} maxLength={255} value={form.resumen} onChange={(event) => setForm((current) => ({ ...current, resumen: event.target.value }))} /></label>
                        <label className={labelClass}>{t("imageLabel")}<input className={fieldClass} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setSelectedImage(event.target.files?.[0] ?? null)} required={!form.archivo_multimedia_id} /><span className="mt-1 block font-normal text-[#7b838c]">{t("imageHelp")}</span></label>
                        <label className={labelClass}>{t("imageAltLabel")}<input className={fieldClass} maxLength={255} value={form.imageAlt} onChange={(event) => setForm((current) => ({ ...current, imageAlt: event.target.value }))} /></label>
                        <label className={`${labelClass} md:col-span-2`}>{t("publicationDateLabel")}<input className={fieldClass} type="datetime-local" value={form.fecha_publicacion} onChange={(event) => setForm((current) => ({ ...current, fecha_publicacion: event.target.value }))} /><span className="mt-1 block font-normal text-[#7b838c]">{t("draftHint")}</span></label>
                    </div>
                    {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
                    <div className="mt-6 flex justify-end gap-3">
                        <button type="button" disabled={submitting} onClick={() => setFormOpen(false)} className="min-h-10 border border-[#d8dde3] px-5 text-xs font-semibold text-[#343b43] disabled:opacity-50">{t("cancel")}</button>
                        <button type="submit" disabled={submitting} className="min-h-10 bg-[#17191d] px-5 text-xs font-semibold text-white hover:bg-[#0078d6] disabled:cursor-not-allowed disabled:opacity-50">{submitting ? t("saving") : t("save")}</button>
                    </div>
                </form>
            )}

            {loading ? (
                <p className="py-12 text-center text-sm text-[#7b838c]">{t("refresh")}…</p>
            ) : items.length === 0 ? (
                <div className="border border-dashed border-[#d8dde3] bg-white px-6 py-14 text-center text-sm text-[#737b85]">{t("noItems")}</div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => (
                        <article key={item.id} className="overflow-hidden border border-[#e2e5e9] bg-white">
                            {item.archivo_multimedia?.id ? (
                                <div className="relative aspect-[16/9] bg-[#f0f3f6]">
                                    <Image src={`/api/public/archivos-multimedia/${item.archivo_multimedia.id}`} alt={item.archivo_multimedia.texto_alternativo ?? item.titulo} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                                </div>
                            ) : null}
                            <div className="p-5">
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${item.fecha_publicacion && new Date(item.fecha_publicacion.endsWith("Z") ? item.fecha_publicacion : `${item.fecha_publicacion}Z`).getTime() <= Date.now() ? "text-green-700" : "text-[#7b838c]"}`}>
                                        {!item.fecha_publicacion ? t("draft") : new Date(item.fecha_publicacion.endsWith("Z") ? item.fecha_publicacion : `${item.fecha_publicacion}Z`).getTime() > Date.now() ? t("scheduled") : t("published")}
                                    </span>
                                    <span className="text-[10px] text-[#8b929b]">#{item.id}</span>
                                </div>
                                <h2 className="text-lg font-semibold text-[#202328]">{item.titulo}</h2>
                                {item.resumen && <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#737b85]">{item.resumen}</p>}
                                {item.url_externa && <p className="mt-3 break-all text-xs text-[#0078d6]">{item.url_externa}</p>}
                                <button type="button" onClick={() => openEdit(item)} className="mt-5 min-h-9 border border-[#d8dde3] px-4 text-xs font-semibold text-[#343b43] hover:border-[#0078d6] hover:text-[#0078d6]">{t("edit")}</button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
