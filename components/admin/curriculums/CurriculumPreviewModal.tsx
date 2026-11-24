"use client";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    adminCurriculumDependencies,
} from "@/lib/curriculums/adminCurriculumDependencies";

import {
    formatCurriculumDate,
    getCurriculumStatusLabel,
} from "./types";

import type {
    AdminCurriculum,
} from "./types";

type CurriculumPreviewModalProps = {
    curriculum: AdminCurriculum;
    onClose: () => void;
};

// ============================================================
// ICONOS
// ============================================================

function ModalIcon({
    name,
}: {
    name: "close" | "minus" | "plus" | "file" | "refresh";
}) {
    const paths = {
        close: <path d="m18 6-12 12M6 6l12 12" />,

        minus: <path d="M5 12h14" />,

        plus: <path d="M12 5v14M5 12h14" />,

        file: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h5" />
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
            strokeWidth="1.8"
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
// MODAL
// ============================================================

export default function CurriculumPreviewModal({
    curriculum,
    onClose,
}: CurriculumPreviewModalProps) {
    const [zoom, setZoom] = useState(100);

    const [pdfLoading, setPdfLoading] = useState(true);
    const [pdfError, setPdfError] = useState<string | null>(null);

    const [pdfObjectUrl, setPdfObjectUrl] =
        useState<string | null>(null);

    const [retryKey, setRetryKey] = useState(0);

    const iframeRef = useRef<HTMLIFrameElement | null>(null);

    // --------------------------------------------------------
    // CARGAR PDF
    // --------------------------------------------------------

    useEffect(() => {
        const controller = new AbortController();

        let objectUrl: string | null = null;
        let cancelled = false;

        async function loadPdf() {
            setPdfLoading(true);
            setPdfError(null);
            setPdfObjectUrl(null);
            setZoom(100);

            try {
                console.info(
                    "[CV] Solicitando previsualización mediante el caso de uso:",
                    curriculum.id,
                );

                const preview =
                    await adminCurriculumDependencies.preview.execute(
                        curriculum.id,
                        controller.signal,
                    );

                if (
                    controller.signal.aborted ||
                    cancelled
                ) {
                    return;
                }

                const blob = new Blob(
                    [preview.content],
                    {
                        type: preview.contentType,
                    },
                );

                objectUrl = URL.createObjectURL(blob);

                console.info("[CV] PDF preparado para el visor:", {
                    curriculumId: curriculum.id,
                    filename: preview.filename,
                    sizeBytes: blob.size,
                    contentType: preview.contentType,
                });

                setPdfObjectUrl(objectUrl);
            } catch (cause) {
                if (
                    controller.signal.aborted ||
                    cancelled
                ) {
                    return;
                }

                const message =
                    cause instanceof Error
                        ? cause.message
                        : "No se pudo recuperar el documento PDF.";

                console.error(
                    "[CV] Error en el caso de uso de previsualización:",
                    cause,
                );

                setPdfError(message);
                setPdfLoading(false);
            }
        }

        void loadPdf();

        return () => {
            cancelled = true;
            controller.abort();

            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);

                console.info(
                    "[CV] URL temporal liberada:",
                    curriculum.id,
                );
            }
        };
    }, [curriculum.id, retryKey]);

    // --------------------------------------------------------
    // COMPROBAR IFRAME
    // --------------------------------------------------------

    useEffect(() => {
        if (!pdfObjectUrl) {
            return;
        }

        const iframe = iframeRef.current;

        console.info("[CV] Visor PDF preparado:", {
            curriculumId: curriculum.id,
            exists: Boolean(iframe),
            connectedToDOM: iframe?.isConnected,
            source: iframe?.src,
        });
    }, [pdfObjectUrl, curriculum.id]);

    // --------------------------------------------------------
    // BLOQUEAR SCROLL Y CERRAR CON ESCAPE
    // --------------------------------------------------------

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;

            window.removeEventListener(
                "keydown",
                handleKeyDown,
            );
        };
    }, [onClose]);

    // --------------------------------------------------------
    // REINTENTAR
    // --------------------------------------------------------

    function retryPreview() {
        setPdfObjectUrl(null);
        setPdfError(null);
        setPdfLoading(true);

        setRetryKey((value) => value + 1);
    }

    // --------------------------------------------------------
    // RENDERIZADO
    // --------------------------------------------------------

    return (
        <div
            className="
                fixed
                inset-0
                z-[100]
                flex
                items-center
                justify-center
                bg-[#090b0e]/75
                p-2
                sm:p-4
            "
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="curriculum-preview-title"
                className="
                    flex
                    h-[calc(100dvh-1rem)]
                    w-full
                    max-w-[1500px]
                    flex-col
                    overflow-hidden
                    border
                    border-[#dfe3e7]
                    bg-white
                    shadow-2xl
                    sm:h-[calc(100dvh-2rem)]
                "
            >

                {/* CABECERA */}

                <header className="
                    flex
                    min-h-[64px]
                    shrink-0
                    items-center
                    justify-between
                    gap-3
                    border-b
                    border-[#e5e8eb]
                    px-4
                    sm:px-6
                ">
                    <div className="flex min-w-0 items-center gap-3">

                        <div className="
                            flex
                            h-10
                            w-10
                            shrink-0
                            items-center
                            justify-center
                            bg-[#0078d6]
                            text-white
                        ">
                            <ModalIcon name="file" />
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="curriculum-preview-title"
                                className="truncate text-sm font-semibold text-[#202328]"
                            >
                                {curriculum.nombre}
                            </h2>

                            <p className="truncate text-[10px] text-[#9299a1]">
                                {curriculum.archivo_nombre}
                            </p>
                        </div>
                    </div>

                    {/* CONTROLES DE ZOOM */}

                    <div className="flex shrink-0 items-center gap-2">

                        <div className="flex items-center gap-1 border border-[#e2e5e9] px-1">

                            <button
                                type="button"
                                onClick={() =>
                                    setZoom((value) =>
                                        Math.max(50, value - 10),
                                    )
                                }
                                disabled={zoom <= 50 || pdfLoading || Boolean(pdfError)}
                                aria-label="Reducir zoom"
                                className="
                                    flex
                                    h-8
                                    w-8
                                    items-center
                                    justify-center
                                    text-[#0078d6]
                                    hover:bg-[#eef6fd]
                                    disabled:opacity-30
                                "
                            >
                                <ModalIcon name="minus" />
                            </button>

                            <span className="
                                w-12
                                text-center
                                text-[10px]
                                font-semibold
                                tabular-nums
                                text-[#59636e]
                            ">
                                {zoom}%
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setZoom((value) =>
                                        Math.min(200, value + 10),
                                    )
                                }
                                disabled={zoom >= 200 || pdfLoading || Boolean(pdfError)}
                                aria-label="Aumentar zoom"
                                className="
                                    flex
                                    h-8
                                    w-8
                                    items-center
                                    justify-center
                                    text-[#0078d6]
                                    hover:bg-[#eef6fd]
                                    disabled:opacity-30
                                "
                            >
                                <ModalIcon name="plus" />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => setZoom(100)}
                            disabled={pdfLoading || Boolean(pdfError)}
                            className="
                                hidden
                                min-h-8
                                border
                                border-[#e2e5e9]
                                px-3
                                text-[10px]
                                font-semibold
                                text-[#59636e]
                                hover:border-[#0078d6]
                                hover:text-[#0078d6]
                                disabled:opacity-40
                                sm:block
                            "
                        >
                            Restablecer
                        </button>

                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Cerrar previsualización"
                            className="
                                flex
                                h-9
                                w-9
                                items-center
                                justify-center
                                text-[#737b85]
                                transition-colors
                                hover:bg-[#f0f3f6]
                                hover:text-[#202328]
                            "
                        >
                            <ModalIcon name="close" />
                        </button>
                    </div>
                </header>

                {/* CONTENIDO */}

                <div className="
                    flex
                    min-h-0
                    flex-1
                    flex-col
                    lg:flex-row
                ">

                    {/* VISOR PDF */}

                    <div className="
                        relative
                        min-h-0
                        flex-1
                        overflow-auto
                        bg-[#34383e]
                    ">

                        {pdfLoading && (
                            <div className="
                                absolute
                                inset-0
                                z-10
                                flex
                                flex-col
                                items-center
                                justify-center
                                bg-[#34383e]
                            ">
                                <div className="
                                    h-9
                                    w-9
                                    animate-spin
                                    rounded-full
                                    border-2
                                    border-white/20
                                    border-t-[#0078d6]
                                " />

                                <p className="mt-4 text-xs text-white/80">
                                    Recuperando documento PDF…
                                </p>
                            </div>
                        )}

                        {/* DOCUMENTO */}

                        {pdfObjectUrl && !pdfError && (
                            <iframe
                                ref={iframeRef}
                                title={`Currículum PDF de ${curriculum.nombre}`}
                                src={`${pdfObjectUrl}#toolbar=1&navpanes=0&page=1`}
                                onLoad={() => {
                                    console.info(
                                        "[CV] Visor PDF cargado:",
                                        curriculum.id,
                                    );

                                    setPdfLoading(false);
                                }}
                                onError={() => {
                                    console.error(
                                        "[CV] Error al mostrar el PDF:",
                                        curriculum.id,
                                    );

                                    setPdfLoading(false);

                                    setPdfError(
                                        "El navegador no ha podido mostrar el documento PDF.",
                                    );
                                }}
                                className="
                                    h-full
                                    min-h-[65vh]
                                    w-full
                                    border-0
                                    bg-white
                                    lg:min-h-0
                                "
                                style={{
                                    transform: `scale(${zoom / 100})`,
                                    transformOrigin: "top center",
                                }}
                            />
                        )}

                        {/* ERROR */}

                        {pdfError && (
                            <div className="
                                flex
                                h-full
                                min-h-[65vh]
                                flex-col
                                items-center
                                justify-center
                                px-6
                                text-center
                                lg:min-h-0
                            ">
                                <div className="
                                    flex
                                    h-14
                                    w-14
                                    items-center
                                    justify-center
                                    bg-[#0078d6]
                                    text-white
                                ">
                                    <ModalIcon name="file" />
                                </div>

                                <h3 className="mt-5 text-sm font-semibold text-white">
                                    No se ha podido mostrar el documento
                                </h3>

                                <p className="
                                    mt-2
                                    max-w-sm
                                    break-words
                                    text-xs
                                    leading-5
                                    text-white/65
                                ">
                                    {pdfError}
                                </p>

                                <button
                                    type="button"
                                    onClick={retryPreview}
                                    className="
                                        mt-5
                                        inline-flex
                                        min-h-10
                                        items-center
                                        gap-2
                                        bg-[#0078d6]
                                        px-4
                                        text-xs
                                        font-semibold
                                        text-white
                                        hover:bg-[#0068bb]
                                    "
                                >
                                    <ModalIcon name="refresh" />
                                    Reintentar
                                </button>
                            </div>
                        )}
                    </div>

                    {/* INFORMACIÓN DEL CANDIDATO */}

                    <aside className="
                        max-h-[40vh]
                        w-full
                        shrink-0
                        overflow-y-auto
                        border-t
                        border-[#e5e8eb]
                        bg-white
                        lg:max-h-none
                        lg:w-[330px]
                        lg:border-l
                        lg:border-t-0
                    ">

                        <div className="border-b border-[#edf0f2] px-5 py-5">
                            <p className="
                                text-[10px]
                                font-semibold
                                uppercase
                                tracking-[0.16em]
                                text-[#0078d6]
                            ">
                                Información del candidato
                            </p>

                            <h3 className="mt-2 text-lg font-semibold text-[#202328]">
                                {curriculum.nombre}
                            </h3>

                            <p className="mt-1 text-xs text-[#858d96]">
                                Recibido el{" "}
                                {formatCurriculumDate(curriculum.fecha)}
                            </p>
                        </div>

                        <div className="space-y-5 p-5">

                            {/* EMAIL */}

                            <div>
                                <p className="
                                    text-[10px]
                                    font-semibold
                                    uppercase
                                    tracking-wide
                                    text-[#9299a1]
                                ">
                                    Correo electrónico
                                </p>

                                <a
                                    href={`mailto:${curriculum.email}`}
                                    className="
                                        mt-1
                                        block
                                        break-all
                                        text-sm
                                        text-[#0078d6]
                                        hover:underline
                                    "
                                >
                                    {curriculum.email}
                                </a>
                            </div>

                            {/* TELÉFONO */}

                            <div>
                                <p className="
                                    text-[10px]
                                    font-semibold
                                    uppercase
                                    tracking-wide
                                    text-[#9299a1]
                                ">
                                    Teléfono
                                </p>

                                {curriculum.telefono ? (
                                    <a
                                        href={`tel:${curriculum.telefono}`}
                                        className="
                                            mt-1
                                            block
                                            text-sm
                                            text-[#343a40]
                                            hover:text-[#0078d6]
                                        "
                                    >
                                        {curriculum.telefono}
                                    </a>
                                ) : (
                                    <p className="mt-1 text-sm text-[#a0a6ae]">
                                        No facilitado
                                    </p>
                                )}
                            </div>

                            {/* ESTADO */}

                            <div>
                                <p className="
                                    text-[10px]
                                    font-semibold
                                    uppercase
                                    tracking-wide
                                    text-[#9299a1]
                                ">
                                    Estado de clasificación
                                </p>

                                <p className="mt-1 text-sm font-medium text-[#343a40]">
                                    {curriculum.eliminado_en
                                        ? "En papelera"
                                        : getCurriculumStatusLabel(
                                              curriculum.estado,
                                          )}
                                </p>
                            </div>

                            {/* FAVORITO */}

                            <div>
                                <p className="
                                    text-[10px]
                                    font-semibold
                                    uppercase
                                    tracking-wide
                                    text-[#9299a1]
                                ">
                                    Favorito
                                </p>

                                <p className="mt-1 text-sm text-[#343a40]">
                                    {curriculum.favorito ? "Sí" : "No"}
                                </p>
                            </div>

                            {/* MENSAJE */}

                            <div className="border-t border-[#edf0f2] pt-4">
                                <p className="
                                    text-[10px]
                                    font-semibold
                                    uppercase
                                    tracking-wide
                                    text-[#9299a1]
                                ">
                                    Mensaje del candidato
                                </p>

                                <p className="
                                    mt-2
                                    whitespace-pre-wrap
                                    break-words
                                    text-sm
                                    leading-6
                                    text-[#626a73]
                                ">
                                    {curriculum.mensaje?.trim() ||
                                        "El candidato no ha añadido ningún mensaje."}
                                </p>
                            </div>

                            {/* CONSENTIMIENTO */}

                            {curriculum.fecha_consentimiento && (
                                <div className="border-t border-[#edf0f2] pt-4">
                                    <p className="
                                        text-[10px]
                                        font-semibold
                                        uppercase
                                        tracking-wide
                                        text-[#9299a1]
                                    ">
                                        Consentimiento
                                    </p>

                                    <p className="mt-1 text-xs text-[#737b85]">
                                        {formatCurriculumDate(
                                            curriculum.fecha_consentimiento,
                                        )}
                                    </p>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </section>
        </div>
    );
}