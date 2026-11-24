"use client";

import { useState } from "react";

import {
    formatCurriculumDate,
    getCurriculumStatusLabel,
} from "./types";

import type {
    AdminCurriculum,
    CurriculumEstado,
} from "./types";

type CurriculumCardProps = {
    curriculum: AdminCurriculum;
    canManage: boolean;
    busy: boolean;
    onOpen: () => void;
    onToggleFavorite: () => void;
    onChangeStatus: (estado: CurriculumEstado) => void;
    onTrash: () => void;
    onRestore: () => void;
};

function CardIcon({
    name,
    className = "h-4 w-4",
}: {
    name: "more" | "star" | "eye" | "file" | "restore";
    className?: string;
}) {
    const paths = {
        more: (
            <>
                <circle cx="5" cy="12" r="1" />
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
            </>
        ),

        star: (
            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3z" />
        ),

        eye: (
            <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                <circle cx="12" cy="12" r="3" />
            </>
        ),

        file: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h5" />
            </>
        ),

        restore: (
            <>
                <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
                <path d="M3 3v5h5M12 7v5l3 2" />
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
            className={className}
        >
            {paths[name]}
        </svg>
    );
}

function PdfDocumentIcon() {
    return (
        <svg
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="h-12 w-12"
        >
            <path
                d="M18 6h19l13 13v36a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z"
                stroke="white"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />

            <path
                d="M37 6v13h13"
                stroke="white"
                strokeWidth="2.5"
                strokeLinejoin="round"
            />

            <path
                d="M22 33h20M22 41h20M22 49h13"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
        </svg>
    );
}

export default function CurriculumCard({
    curriculum,
    canManage,
    busy,
    onOpen,
    onToggleFavorite,
    onChangeStatus,
    onTrash,
    onRestore,
}: CurriculumCardProps) {
    const [menuOpen, setMenuOpen] = useState(false);

    const inTrash = Boolean(curriculum.eliminado_en);

    const statusClasses = {
        pendiente:
            "border-[#eadfbe] bg-[#fffaf0] text-[#8b6820]",

        preseleccionado:
            "border-[#cfe4d6] bg-[#f5fbf6] text-[#28653a]",

        descartado:
            "border-[#ead6d6] bg-[#fff7f7] text-[#9b4545]",
    };

    function runAction(action: () => void) {
        setMenuOpen(false);
        action();
    }

    return (
        <article className="group/card flex min-w-0 flex-col border border-[#e2e5e9] bg-white transition-colors hover:border-[#c5ccd4]">

            {/* DOCUMENTO PDF */}

            <div className="relative border-b border-[#e9ecef] bg-[#f7f8fa]">

                <button
                    type="button"
                    onClick={() => {
                        console.log(
                            "[CV] Click en documento:",
                            curriculum.id,
                            curriculum.nombre
                        );

                        onOpen();
                    }}
                    disabled={busy}
                    aria-label={`Abrir currículum de ${curriculum.nombre}`}
                    className="
                        flex
                        h-[190px]
                        w-full
                        flex-col
                        items-center
                        justify-center
                        gap-3
                        transition-colors
                        hover:bg-[#f0f3f6]
                        focus-visible:outline-2
                        focus-visible:outline-inset
                        focus-visible:outline-[#0078d6]
                        disabled:cursor-not-allowed
                    "
                >
                    <div className="
                        flex
                        h-[76px]
                        w-[76px]
                        items-center
                        justify-center
                        bg-[#0078d6]
                        text-white
                        shadow-sm
                        transition-transform
                        group-hover/card:-translate-y-1
                    ">
                        <PdfDocumentIcon />
                    </div>

                    <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0078d6]">
                            Documento PDF
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#454d56] transition-colors group-hover/card:text-[#0078d6]">
                            <CardIcon
                                name="eye"
                                className="h-3.5 w-3.5"
                            />
                            Abrir currículum
                        </span>
                    </div>
                </button>

                {/* ESTADO */}

                <div className="absolute left-3 top-3 flex items-center gap-2">
                    {inTrash ? (
                        <span className="border border-[#e4e7ea] bg-white px-2 py-1 text-[9px] font-semibold uppercase text-[#737b85]">
                            Papelera
                        </span>
                    ) : (
                        <span
                            className={`border px-2 py-1 text-[9px] font-semibold uppercase ${statusClasses[curriculum.estado]}`}
                        >
                            {getCurriculumStatusLabel(curriculum.estado)}
                        </span>
                    )}
                </div>

                {/* FAVORITOS */}

                {canManage && !inTrash && (
                    <button
                        type="button"
                        onClick={onToggleFavorite}
                        disabled={busy}
                        aria-label={
                            curriculum.favorito
                                ? "Quitar de favoritos"
                                : "Añadir a favoritos"
                        }
                        aria-pressed={curriculum.favorito}
                        title={
                            curriculum.favorito
                                ? "Quitar de favoritos"
                                : "Añadir a favoritos"
                        }
                        className={`
                            absolute
                            right-3
                            top-3
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            border
                            bg-white
                            transition-colors
                            disabled:opacity-50
                            ${curriculum.favorito
                                ? "border-[#0078d6] text-[#0078d6]"
                                : "border-[#e2e5e9] text-[#737b85] hover:border-[#0078d6] hover:text-[#0078d6]"
                            }
                        `}
                    >
                        <CardIcon
                            name="star"
                            className="h-[17px] w-[17px]"
                        />
                    </button>
                )}
            </div>

            {/* DATOS DEL CANDIDATO */}

            <div className="flex flex-1 flex-col p-4">

                <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0 flex-1">

                        <button
                            type="button"
                            onClick={onOpen}
                            className="
                                block
                                max-w-full
                                truncate
                                text-left
                                text-sm
                                font-semibold
                                text-[#202328]
                                transition-colors
                                hover:text-[#0078d6]
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-[#0078d6]
                            "
                        >
                            {curriculum.nombre}
                        </button>

                        <p className="mt-1 truncate text-xs text-[#737b85]">
                            {curriculum.email}
                        </p>

                        {curriculum.telefono && (
                            <p className="mt-1 text-xs text-[#737b85]">
                                {curriculum.telefono}
                            </p>
                        )}
                    </div>

                    {/* MENÚ DE ACCIONES */}

                    {canManage && (
                        <div className="relative shrink-0">

                            <button
                                type="button"
                                onClick={() =>
                                    setMenuOpen((open) => !open)
                                }
                                aria-label="Acciones del currículum"
                                aria-expanded={menuOpen}
                                disabled={busy}
                                className="
                                    flex
                                    h-8
                                    w-8
                                    items-center
                                    justify-center
                                    border
                                    border-[#e2e5e9]
                                    text-[#737b85]
                                    transition-colors
                                    hover:border-[#0078d6]
                                    hover:text-[#0078d6]
                                    disabled:opacity-50
                                "
                            >
                                <CardIcon name="more" />
                            </button>

                            {menuOpen && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Cerrar menú de acciones"
                                        onClick={() => setMenuOpen(false)}
                                        className="fixed inset-0 z-30 cursor-default"
                                    />

                                    <div
                                        role="menu"
                                        className="
                                            absolute
                                            right-0
                                            top-10
                                            z-40
                                            w-52
                                            border
                                            border-[#e2e5e9]
                                            bg-white
                                            py-1
                                            shadow-xl
                                        "
                                    >
                                        {inTrash ? (
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() =>
                                                    runAction(onRestore)
                                                }
                                                className="
                                                    w-full
                                                    px-3
                                                    py-2.5
                                                    text-left
                                                    text-xs
                                                    font-medium
                                                    text-[#28653a]
                                                    hover:bg-[#f5fbf6]
                                                "
                                            >
                                                <span className="flex items-center gap-2">
                                                    <CardIcon name="restore" />
                                                    Restaurar candidatura
                                                </span>
                                            </button>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() =>
                                                        runAction(onToggleFavorite)
                                                    }
                                                    className="
                                                        w-full
                                                        px-3
                                                        py-2.5
                                                        text-left
                                                        text-xs
                                                        text-[#454d56]
                                                        hover:bg-[#f7f8f9]
                                                    "
                                                >
                                                    {curriculum.favorito
                                                        ? "Quitar de favoritos"
                                                        : "Añadir a favoritos"}
                                                </button>

                                                <div className="my-1 border-t border-[#edf0f2]" />

                                                {(
                                                    [
                                                        "pendiente",
                                                        "preseleccionado",
                                                        "descartado",
                                                    ] as CurriculumEstado[]
                                                ).map((estado) => (
                                                    <button
                                                        key={estado}
                                                        type="button"
                                                        role="menuitem"
                                                        disabled={
                                                            curriculum.estado === estado
                                                        }
                                                        onClick={() =>
                                                            runAction(() =>
                                                                onChangeStatus(estado),
                                                            )
                                                        }
                                                        className="
                                                            w-full
                                                            px-3
                                                            py-2.5
                                                            text-left
                                                            text-xs
                                                            text-[#454d56]
                                                            hover:bg-[#f7f8f9]
                                                            disabled:cursor-default
                                                            disabled:font-semibold
                                                            disabled:text-[#a0a6ae]
                                                        "
                                                    >
                                                        {estado === "pendiente"
                                                            ? "Marcar como pendiente"
                                                            : estado === "preseleccionado"
                                                                ? "Preseleccionar"
                                                                : "Descartar"}
                                                    </button>
                                                ))}

                                                <div className="my-1 border-t border-[#edf0f2]" />

                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() =>
                                                        runAction(onTrash)
                                                    }
                                                    className="
                                                        w-full
                                                        px-3
                                                        py-2.5
                                                        text-left
                                                        text-xs
                                                        text-[#9b4545]
                                                        hover:bg-[#fff7f7]
                                                    "
                                                >
                                                    Enviar a papelera
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* ARCHIVO Y FECHA */}

                <div className="mt-4 flex flex-col gap-3 border-t border-[#edf0f2] pt-3">

                    <div className="flex min-w-0 items-center gap-2">
                        <div className="
                            flex
                            h-7
                            w-7
                            shrink-0
                            items-center
                            justify-center
                            bg-[#eef6fd]
                            text-[#0078d6]
                        ">
                            <CardIcon
                                name="file"
                                className="h-3.5 w-3.5"
                            />
                        </div>

                        <div className="min-w-0">
                            <p
                                className="truncate text-[11px] font-medium text-[#454d56]"
                                title={curriculum.archivo_nombre}
                            >
                                {curriculum.archivo_nombre}
                            </p>

                            <p className="text-[9px] uppercase tracking-wide text-[#a0a6ae]">
                                Archivo adjunto
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[#9299a1]">
                            Recibido
                        </span>

                        <span className="text-[10px] font-medium text-[#737b85]">
                            {formatCurriculumDate(curriculum.fecha)}
                        </span>
                    </div>
                </div>
            </div>

            {busy && (
                <div className="border-t border-[#e9ecef] bg-[#f7f8f9] px-4 py-2 text-[10px] text-[#737b85]">
                    Actualizando…
                </div>
            )}
        </article>
    );
}